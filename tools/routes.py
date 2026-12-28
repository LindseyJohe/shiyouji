#!/usr/bin/env -S uv run --script
# /// script
# dependencies = ["segno>=1.6,<2"]
# ///
"""Local QR images, containing only the same public URL as the Amap button."""
import base64, io, json, subprocess
from pathlib import Path
import segno

root=Path(__file__).resolve().parents[1]
stops=json.loads(subprocess.check_output(['node','tools/shop-list.cjs'],cwd=root))
out={}
for stop in stops:
    url=stop['route']['amap']
    img=io.BytesIO()
    segno.make_qr(url,error='m').save(img,kind='png',scale=5,border=4)
    out[stop['id']]=[url,base64.b64encode(img.getvalue()).decode('ascii')]
(root/'assets/route-qr.js').write_text("window.ROUTE_QR="+json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
print(len(out),'destinations')

