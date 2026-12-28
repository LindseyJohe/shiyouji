#!/usr/bin/env -S uv run --script
# /// script
# dependencies = ["zxing-cpp>=2.3", "pillow>=10"]
# ///
from pathlib import Path
import base64,io,json,subprocess
from PIL import Image
import zxingcpp

root=Path(__file__).resolve().parents[1]
urls=json.loads(subprocess.check_output(['node','tools/shop-list.cjs'],cwd=root))
labels=json.loads((root/'assets/route-qr.js').read_text().split('=',1)[1])
assert len(labels)==len(urls)
for row in urls:
    link,blob=labels[row['id']]
    img=Image.open(io.BytesIO(base64.b64decode(blob)))
    hit=zxingcpp.read_barcode(img.convert('L'))
    assert hit and hit.text==link==row['route']['amap'],row['id']
print(f"Verified {len(labels)} offline QR codes against the actual destinations.")

