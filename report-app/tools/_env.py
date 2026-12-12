"""tools/ 共用：讀 Laravel 的 .env（report-app/.env），讓 Python 工具和 Laravel 用同一份設定。

用法：from _env import ENV, OUTPUT_DIR
"""
import os

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.dirname(TOOLS_DIR)
ENV_PATH = os.path.join(APP_DIR, ".env")
# 產出的檔案放 Laravel storage（已在 .gitignore），不會散落在專案裡
OUTPUT_DIR = os.path.join(APP_DIR, "storage", "app", "private", "tools")


def load_env(path=ENV_PATH):
    env = {}
    if not os.path.exists(path):
        raise SystemExit("❌ 找不到 %s，請先 cp .env.example .env 並填入權杖" % path)
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        env[key.strip()] = value.strip().strip("'\"")
    # 終端機臨時覆蓋：META_TOKEN=xxx python3 tools/...
    for key in list(env):
        if os.environ.get(key):
            env[key] = os.environ[key]
    return env


ENV = load_env()
os.makedirs(OUTPUT_DIR, exist_ok=True)
