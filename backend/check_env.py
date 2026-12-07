import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
ENV_FILE = BASE_DIR / ".env"

print("Backend directory:", BASE_DIR)
print("Environment file path:", ENV_FILE)
print("Environment file exists:", ENV_FILE.exists())

loaded = load_dotenv(
    dotenv_path=ENV_FILE,
    override=True
)

print("Environment loaded:", loaded)

print(
    "API Key ID detected:",
    bool(os.getenv("FISHIAL_API_KEY_ID"))
)

print(
    "API Secret detected:",
    bool(os.getenv("FISHIAL_API_SECRET"))
)