"""09. 모델이 고른 ID를 같은 요청의 원본 식단과 대조한다."""


class Rejected(ValueError):
    pass


def verify(choice, candidates, original, cond):
    # STEP 09-1 | 후보 ID가 정확히 일치하는 행만 선택한다.
    matches = [row for row in candidates if row["id"] == choice.menu_id]
    if len(matches) != 1:
        raise Rejected("이번 요청의 후보에 없는 메뉴입니다.")
    row = matches[0].copy()
    row.pop("id")
    # STEP 09-2 | 메뉴명과 가격을 포함한 원본 행 전체를 대조한다.
    if row not in original:
        raise Rejected("공식 또는 실습 원본과 다른 메뉴입니다.")
    if (row["date"] != cond.day.isoformat() or row["meal"] != cond.meal
            or row["campus"] != cond.campus.removesuffix("캠퍼스").strip()
            or cond.restaurant not in row["restaurant"]):
        raise Rejected("날짜·캠퍼스·끼니·식당 조건을 위반했습니다.")
    price = row["price"]
    # STEP 09-3 | 가격 미확인과 예산 초과를 모두 차단한다.
    if cond.budget is not None and (price is None or price > cond.budget):
        raise Rejected("예산 이내임을 확인할 수 없습니다.")
    return dict(row, id=choice.menu_id)
