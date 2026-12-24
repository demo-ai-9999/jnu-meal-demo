import sys
from pathlib import Path

STEP_DIR = Path(__file__).resolve().parent.parent / "Step_09_Validation"
if str(STEP_DIR) not in sys.path:
    sys.path.insert(0, str(STEP_DIR))

from api import app  # noqa: E402, F401
