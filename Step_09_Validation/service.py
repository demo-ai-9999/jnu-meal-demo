"""질문 하나를 처리한다. demo는 고정 입력과 고정 모델 출력을 사용한다."""
from conditions import Conditions, extract, find_candidates
from menu import load_menu
from runtime import check_work, ModelError
from recommend import choose, Choice, explain
from validate import verify, Rejected
from feedback import save, StorageError

EXAMPLE = "2027-01-07 용봉캠퍼스 점심을 6천 원 이하로 찾아 줘. 두부를 좋아하고 우동은 피하고 싶어."


def process(question, mode):
    check_work()
    demo = mode == "demo"
    if demo:
        cond = Conditions(campus="용봉", day="2027-01-07", meal="중식", budget=6000,
                          prefer=["두부"], avoid=["우동"])
    else:
        cond = extract(question)
    if not (cond.campus and cond.campus.strip() and cond.day and cond.meal):
        return find_candidates({}, cond)

    data = load_menu(sample=mode in ("demo", "sample"))
    result = find_candidates(data, cond)
    if demo:
        result["demo_question"] = EXAMPLE
    if result["status"] != "ready":
        return result

    candidates = result["candidates"]
    try:
        if demo:
            choice = Choice(menu_id="M1", basis="preference", keyword="두부")
        else:
            choice = choose(cond, candidates)
    except ModelError as exc:
        return dict(result, status="search_only", message=str(exc))
    try:
        item = verify(choice, candidates, data["rows"], cond)
    except Rejected as exc:
        return dict(result, status="rejected", message=str(exc))
    result.update(status="verified", selected=item, reason=explain(choice, item, candidates, cond))
    if cond.budget is not None:
        result["remaining"] = cond.budget - item["price"]
    try:
        result["receipt"] = save(result)
    except StorageError as exc:
        result["storage_warning"] = str(exc)
    return result
