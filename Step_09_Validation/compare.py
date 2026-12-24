"""동일한 예시 질문으로 질문만 전달, 자료 동봉, 에이전트 조회를 비교한다. 실제 키 필요."""
import json
from menu import load_menu
from runtime import chat, with_fallback, ModelError, check_work
from service import EXAMPLE
from conditions import extract, find_candidates
from recommend import choose
from validate import verify, Rejected


def ask(prompt):
    return with_fallback(lambda name, key: chat(name, key).invoke(prompt).text)


def main():
    check_work()
    data = load_menu(True)
    print("[가상 식단 비교 실험] 실제 학교의 식단이 아닙니다.", EXAMPLE)
    print("1. 질문만 제공", ask(EXAMPLE))
    source = json.dumps(data["rows"], ensure_ascii=False)
    print("2. 식단 동봉", ask(EXAMPLE + "\n아래 가상 식단 내에서만 선택하세요.\n" + source))
    cond = extract(EXAMPLE)
    result = find_candidates(data, cond)
    if result["status"] != "ready":
        print(result)
        return
    choice = choose(cond, result["candidates"])
    print("3. 도구 조회와 검증", verify(choice, result["candidates"], data["rows"], cond))


if __name__ == "__main__":
    try:
        main()
    except (ModelError, Rejected) as exc:
        raise SystemExit(str(exc)) from None
