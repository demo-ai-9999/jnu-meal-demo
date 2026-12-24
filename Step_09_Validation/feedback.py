"""검증된 추천과 평가를 저장한다. 무작위 영수증을 가진 사람만 해당 건에 접근한다."""
import json
import os
import secrets
import sqlite3
from contextlib import closing

import httpx
from runtime import HERE, now


class StorageError(Exception):
    pass


def store(receipt, payload=None, rating=None):
    """새 기록은 insert, 평가는 update, 인자 없는 호출은 단건 조회다."""
    mode = os.getenv("MEAL_STORE", "sqlite")
    try:
        if mode == "supabase":
            return remote(receipt, payload, rating)
        if mode != "sqlite":
            raise StorageError("MEAL_STORE 설정을 확인하세요.")
        with closing(sqlite3.connect(HERE / "practice.sqlite3")) as db, db:
            db.execute("CREATE TABLE IF NOT EXISTS receipts "
                       "(receipt TEXT PRIMARY KEY, payload TEXT NOT NULL, rating INTEGER)")
            if payload is not None:
                db.execute("INSERT INTO receipts VALUES (?, ?, NULL)",
                           (receipt, json.dumps(payload, ensure_ascii=False)))
            if rating is not None:
                db.execute("UPDATE receipts SET rating=? WHERE receipt=?", (rating, receipt))
            row = db.execute("SELECT payload,rating FROM receipts WHERE receipt=?", (receipt,)).fetchone()
            return {"payload": json.loads(row[0]), "rating": row[1]} if row else None
    except (sqlite3.Error, httpx.HTTPError, ValueError, KeyError) as exc:
        raise StorageError("기록 저장소 연결과 테이블 설정을 확인하세요.") from exc


def save(result):
    token = secrets.token_urlsafe(32)
    payload = {k: result[k] for k in ("selected", "reason", "source", "fetched_at")}
    payload["saved_at"] = now().isoformat(timespec="seconds")
    if not store(token, payload=payload):
        raise StorageError("저장 결과를 확인하지 못했습니다.")
    return token


def remote(receipt, payload, rating):
    url = os.environ["SUPABASE_URL"].rstrip("/") + "/rest/v1/jnu_lab09"
    key = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    headers = {"apikey": key, "Prefer": "return=representation"}
    if not key.startswith("sb_secret_"):
        headers["Authorization"] = "Bearer " + key
    params = {"receipt": "eq." + receipt, "select": "payload,rating"}
    with httpx.Client(headers=headers, timeout=10) as client:
        if payload is not None:
            resp = client.post(url, json={"receipt": receipt, "payload": payload})
        elif rating is not None:
            resp = client.patch(url, params=params, json={"rating": rating})
        else:
            resp = client.get(url, params=params)
        resp.raise_for_status()
        records = resp.json()
        return records[0] if records else None
