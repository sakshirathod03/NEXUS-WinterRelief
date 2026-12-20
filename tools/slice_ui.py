from pathlib import Path
from PIL import Image

src = Path("ref-ui.png")
out = Path("frontend/public")
out.mkdir(parents=True, exist_ok=True)

im = Image.open(src).convert("RGBA")
w, h = im.size

im.convert("RGB").save(out / "ref-scene.jpg", quality=95)
im.crop((0, 0, int(w * 0.165), h)).save(out / "ref-sidebar.png")
im.crop((int(w * 0.895), int(h * 0.46), int(w * 0.992), int(h * 0.58))).save(out / "ref-db-stack.png")
print("Saved assets to", out.resolve())
