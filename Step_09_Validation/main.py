"""한 번에 한 질문을 처리한다. --demo는 고정 입력으로만 실행한다."""
import argparse
import json

from menu import MenuError, load_menu
from runtime import ModelError, check_work
from service import EXAMPLE, process


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("question", nargs="?", help="따옴표로 묶은 질문")
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--demo", action="store_true", help="고정 질문과 모의 모델 응답")
    group.add_argument("--sample", action="store_true", help="가상 식단 + 실제 모델")
    group.add_argument("--live", action="store_true", help="공식 식단만 조회")
    args = parser.parse_args()
    check_work()
    if args.live:
        result = load_menu()
    elif args.demo:
        if args.question:
            parser.error("--demo는 고정 입력입니다. 질문을 바꾸려면 --sample을 쓰세요.")
        result = process(EXAMPLE, "demo")
    else:
        default = EXAMPLE if args.sample else "오늘 용봉캠퍼스에서 6천 원 이하 점심을 찾아 줘. 밥을 좋아해."
        result = process(args.question or default, "sample" if args.sample else "official")
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    try:
        main()
    except (MenuError, ModelError) as exc:
        raise SystemExit(str(exc)) from None
