"""식단을 새로 수집하지 않고 이번 요청의 데이터에서만 검색한다."""


def search(rows, day, campus="", meal="", restaurant=""):
    campus = campus.removesuffix("캠퍼스").strip()
    meal = {"아침": "조식", "점심": "중식", "저녁": "석식"}.get(meal, meal)
    return [
        row for row in rows
        if row["date"] == day
        and (not campus or row["campus"] == campus)
        and (not meal or row["meal"] == meal)
        and (not restaurant or restaurant in row["restaurant"])
    ]
