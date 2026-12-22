"""Give isolated artwork tests a player who already owns the catalog."""
import json
from pathlib import Path


def own_wardrobe(page):
    source = Path(__file__).resolve().parents[1] / "public/games/dress-up/catalog.js"
    data = json.loads(source.read_text(encoding="utf-8").split("=", 1)[1].strip().removesuffix(";"))
    save = {"balance": 100, "clothes": [item["id"] for item in data["layers"]]}
    page.add_init_script(f"""
        if (location.pathname.startsWith('/games/') && !localStorage.getItem('gv-pookies-v1')) {{
            localStorage.setItem('gv-pookies-v1', JSON.stringify({json.dumps(save)}));
        }}
    """)
