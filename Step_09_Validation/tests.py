"""각 단계의 고정 실습을 검증한다. 키와 외부 서버가 필요 없다."""
import os
os.environ["MEAL_STORE"] = "sqlite"
from fastapi.testclient import TestClient
from api import app
from service import process, EXAMPLE
from conditions import Conditions, find_candidates
from menu import load_menu
from runtime import check_work

check_work()
client = TestClient(app)
data = load_menu(True)
cond = Conditions(campus="용봉", day="2027-01-07", meal="중식", budget=6000)
def check(**changes):
    return find_candidates(data, cond.model_copy(update=changes))

result = check()
items = result["candidates"]
assert [r["price"] for r in items] == [5500, 6000]
assert result["unknown"] == ["라식당"] and result["over_budget"] == 1
assert check(day=None)["status"] == "clarify"
assert check(budget=100)["status"] == "no_match"
assert check(campus="다른 곳")["status"] == "no_data"
if "/api/conditions" in app.openapi()["paths"]:
    assert client.post("/api/conditions", json={"mode": "demo"}).json()["status"] == "ready"
# NEXT8
from recommend import Choice, explain
from unittest.mock import patch
import service

if "/api/feedback" not in app.openapi()["paths"]:
    assert client.post("/api/recommend", json={"mode":"demo"}).json()["status"] == "draft"
with patch.object(service, "extract", return_value=cond), patch.object(
        service, "choose", side_effect=service.ModelError("모델 오류")):
    assert process(EXAMPLE, "sample")["status"] == "search_only"
# NEXT9
from validate import verify, Rejected
import tempfile
from pathlib import Path
import feedback

def must_reject(identifier, candidates, conditions):
    try:
        verify(Choice(menu_id=identifier, basis="available", keyword=""), candidates,
               data["rows"], conditions)
    except Rejected:
        return
    raise AssertionError("잘못된 추천이 통과했습니다.")

must_reject("M99", items, cond)
must_reject("M1", [dict(items[0], price=1)], cond)
must_reject("M2", items, cond.model_copy(update={"budget":5999}))
must_reject("M1", items, cond.model_copy(update={"campus":"학동"}))
must_reject("M4", check(budget=None)["candidates"], cond)
with tempfile.TemporaryDirectory() as tmp, patch.object(feedback, "HERE", Path(tmp)):
    answer = client.post("/api/recommend", json={"mode":"demo"}).json()
    assert answer["status"] == "verified" and answer["remaining"] == 500
    headers = {"receipt": answer["receipt"]}
    assert client.post("/api/feedback", headers=headers, json={"rating":5}).status_code == 200
    assert client.get("/api/feedback", headers=headers).json()["rating"] == 5
    assert client.post("/api/feedback", headers=headers, json={"rating":6}).status_code == 422
    assert client.get("/api/feedback", headers={"receipt":"a"*43}).status_code == 404

print("검증 통과")
