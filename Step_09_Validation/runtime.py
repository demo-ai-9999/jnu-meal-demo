"""세 실습에 공통으로 사용하는 실행 설정. 각 폴더에서 독립 실행한다."""
import os
import re
import sys
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

from dotenv import load_dotenv

HERE = Path(__file__).resolve().parent
for folder in (HERE, HERE.parent):
    load_dotenv(folder / ".env")  # 시스템 환경변수 > 실습 폴더 > 공통 폴더

DEFAULT_MODELS = (
    "gemini-helium",
    "gemini-3.5-flash-lite",
    "gemini-3.8-flash",
    "gemini-3.6-flash",
)
PRIMARY = os.getenv("GEMINI_MODEL") or DEFAULT_MODELS[0]
_fallback_env = os.getenv("GEMINI_FALLBACK_MODELS")
if _fallback_env is not None:
    _fallbacks = [m.strip() for m in _fallback_env.split(",") if m.strip()]
elif os.getenv("GEMINI_FALLBACK_MODEL"):
    _fallbacks = [os.getenv("GEMINI_FALLBACK_MODEL").strip()]
else:
    _fallbacks = list(DEFAULT_MODELS[1:])
MODELS = list(dict.fromkeys([PRIMARY, *_fallbacks]))
BACKUP = MODELS[1] if len(MODELS) > 1 else PRIMARY


def now():
    return datetime.now(ZoneInfo("Asia/Seoul"))


RETRYABLE_CODES = (429, 500, 502, 503, 504)
TIMEOUT_NAMES = ("TimeoutError", "TimeoutException", "ReadTimeout", "ConnectTimeout", "WriteTimeout", "PoolTimeout")


def limited(error):
    """SDK 오류와 LangChain이 감싼 원인 예외 양쪽에서 전환 대상 오류(429, 5xx, 타임아웃)를 찾는다."""
    seen = set()
    while error is not None and id(error) not in seen:
        seen.add(id(error))
        code = getattr(error, "code", None)
        status = getattr(error, "status_code", None)
        if (
            code in RETRYABLE_CODES
            or status in RETRYABLE_CODES
            or isinstance(error, TimeoutError)
            or type(error).__name__ in TIMEOUT_NAMES
            or re.search(
                r"\b(429|500|502|503|504)\b|RESOURCE_EXHAUSTED|UNAVAILABLE|DEADLINE_EXCEEDED|rate.limit.exceeded|quota.exceeded|overloaded|timed?\s*out",
                str(error), re.I
            )
        ):
            return True
        error = error.__cause__ or error.__context__
    return False


class ModelError(Exception):
    pass


def with_fallback(task):
    """읽기 전용 실습이므로 한도 초과 시 같은 질문을 예비 모델로 한 번 다시 실행한다."""
    key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if not key:
        raise ModelError("GEMINI_API_KEY를 설정하거나 --demo로 실행하세요.")
    for attempt, name in enumerate(MODELS):
        print(f"[모델] {name}", file=sys.stderr)
        try:
            return task(name, key)
        except Exception as exc:
            if not limited(exc):
                # 원문에는 키나 요청 주소가 포함될 수 있어 콘솔에 출력하지 않는다.
                raise ModelError(f"{type(exc).__name__} / {getattr(exc, 'code', '-')}"
                                 " · 키, 모델 접근 권한, 네트워크와 도구 입력을 확인하세요.") from None
            if attempt == len(MODELS) - 1:
                raise ModelError("모든 모델에서 사용량 제한 또는 일시 장애(5xx)가 계속됩니다. 잠시 후 다시 시도하거나 --demo를 쓰세요.") from None
            code = getattr(exc, "code", None) or getattr(exc, "status_code", None)
            is_limit = code == 429 or re.search(r"\b429\b|RESOURCE_EXHAUSTED|rate.limit.exceeded|quota.exceeded", str(exc), re.I)
            is_timeout = isinstance(exc, TimeoutError) or type(exc).__name__ in TIMEOUT_NAMES
            if is_limit:
                label = "한도 초과"
            elif is_timeout:
                label = f"응답 시간 초과({type(exc).__name__})"
            else:
                label = f"일시 장애({code or '5xx'})"
            print(f"[{label}] 다음 예비 모델({MODELS[attempt + 1]})로 전환합니다.", file=sys.stderr)


def check_work():
    for path in HERE.glob("*.py"):
        if "_" * 6 in path.read_text(encoding="utf-8"):
            raise ModelError(f"{path.name}의 TODO 빈칸을 채워 주세요.")


def chat(name, key):
    from langchain_google_genai import ChatGoogleGenerativeAI
    return ChatGoogleGenerativeAI(model=name, api_key=key, vertexai=False,
                                   timeout=45, max_retries=1)
