from typing import Literal
from pydantic import BaseModel, Field
from runtime import ModelError
from service import process
from fastapi import Header
from feedback import store, StorageError
from prices import budget_report

from datetime import date
from fastapi import FastAPI, HTTPException
from menu import load_menu, MenuError
from search import search

app = FastAPI(title="전남대 식단 검색")


@app.get("/api/menus")
def menus(day: date, campus: str = "", meal: str = "", restaurant: str = "",
          sample: bool = False, budget: int | None = None):
    try:
        data = load_menu(sample)
    except MenuError as exc:
        raise HTTPException(502, str(exc)) from exc
    rows = search(data.pop("rows"), day.isoformat(), campus, meal, restaurant)
    if budget is not None:
        if budget < 0:
            raise HTTPException(422, "예산은 0 이상이어야 합니다.")
        return {**data, **budget_report(rows, budget)}
    return {**data, "count": len(rows), "rows": rows}


class RequestBody(BaseModel):
    mode: Literal["demo", "sample", "official"] = "official"
    question: str = Field(default="", max_length=600)


@app.post("/api/recommend")
def handle(body: RequestBody):
    if body.mode == "demo" and body.question.strip():
        raise HTTPException(422, "demo는 고정 질문을 사용합니다. question을 비우세요.")
    if body.mode != "demo" and not body.question.strip():
        raise HTTPException(422, "질문을 입력하세요.")
    try:
        return process(body.question, body.mode)
    except (MenuError, ModelError) as exc:
        raise HTTPException(503, str(exc)) from exc


class Rating(BaseModel):
    rating: int = Field(ge=1, le=5, strict=True)


def record(token, value=None):
    try:
        item = store(token, rating=value)
    except StorageError as exc:
        raise HTTPException(503, str(exc)) from exc
    if not item:
        raise HTTPException(404, "추천 기록이 없습니다.")
    return item


@app.post("/api/feedback")
def feedback(body: Rating, receipt: str = Header(pattern="^[A-Za-z0-9_-]{43}$")):
    return record(receipt, body.rating)


@app.get("/api/feedback")
def read_feedback(receipt: str = Header(pattern="^[A-Za-z0-9_-]{43}$")):
    return record(receipt)
