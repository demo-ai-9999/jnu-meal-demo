"""07. 자연어를 검색 조건으로 바꾼다. 빠진 필수값은 다시 묻는다."""
from datetime import date
from typing import Literal

from pydantic import BaseModel, Field
from runtime import chat, now, with_fallback


class Conditions(BaseModel):
    campus: str | None = Field(description="캠퍼스명만 기재. 미지정은 null")
    day: date | None = Field(description="한국 기준 날짜. 미지정은 null")
    meal: Literal["조식", "중식", "석식"] | None
    budget: int | None = Field(ge=0, description="원 단위 상한. 제한이 없으면 null")
    restaurant: str = ""
    prefer: list[str] = Field(default_factory=list, description="선호 음식 키워드")
    avoid: list[str] = Field(default_factory=list, description="피하고 싶은 음식 키워드")


def extract(question):
    today = now().date()
    system = (
        f"한국 날짜는 {today.isoformat()}이다. 학식 질문에서 조건만 뽑는다. "
        "오늘과 내일은 절대 날짜로 바꾼다. 아침은 조식, 점심은 중식, 저녁은 석식이다. "
        "6천 원 이하는 6000, 6천 원 미만은 5999다. 식당은 미지정 시 빈 문자열, "
        "취향은 미지정 시 빈 목록이다. 사용자가 말하지 않은 날짜·캠퍼스·끼니는 null로 둔다."
    )

    def ask(name, key):
        model = chat(name, key)
        # STEP 07-1 | Pydantic 모델을 구조화 출력의 스키마로 지정한다.
        parser = model.with_structured_output(Conditions, method="json_schema")
        # STEP 07-2 | 시스템 지시와 질문을 분리해 동기 호출한다.
        return parser.invoke([("system", system), ("human", question)])

    return with_fallback(ask)


def find_candidates(data, cond):
    from search import search
    from prices import budget_report
    missing = [label for key, label in (("campus", "캠퍼스"), ("day", "날짜"), ("meal", "끼니"))
               if not str(getattr(cond, key) or "").strip()]
    result = {"conditions": cond.model_dump(mode="json")}
    if missing:
        return dict(result, status="clarify", message=", ".join(missing) + " 정보를 알려 주세요.")

    # STEP 07-3 | 날짜를 식단 행과 같은 ISO 형식으로 변환한다.
    day = cond.day.isoformat()
    rows = search(data["rows"], day, cond.campus, cond.meal, cond.restaurant)
    report = {"items": rows, "unknown": [], "over_budget": 0}
    if cond.budget is not None:
        report = budget_report(rows, cond.budget)
    items = [dict(row, id=f"M{i}") for i, row in enumerate(report.pop("items"), 1)]
    result.update(source=data["source"], fetched_at=data["fetched_at"],
                  candidates=items, **report)
    if not rows:
        return dict(result, status="no_data", message="게시된 식단에서 해당 조건을 찾지 못했습니다.")
    if not items:
        return dict(result, status="no_match", message="예산 이내로 확인된 메뉴가 없습니다.")
    return dict(result, status="ready")
