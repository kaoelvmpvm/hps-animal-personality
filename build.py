"""Build the standalone front end and Apps Script backend from shared sources."""
from pathlib import Path
import json
import sys
root=Path(__file__).parent
src=root/"src"
model=(src/"model.js").read_text()
app=(src/"app.js").read_text()
qr=(src/"qr.js").read_text()
template=(src/"index.template.html").read_text()
html=template.replace("/* MODEL */",model).replace("/* QR_LIBRARY */",qr).replace("/* APP */",app)
(root/"index.html").write_text(html)
(root/"apps-script"/"Index.html").write_text(html)
(root/"apps-script"/"Code.gs").write_text(model+"\n"+(src/"backend.js").read_text())
print("Built index.html, apps-script/Index.html and apps-script/Code.gs")
