"""Build the standalone anonymous personal quiz from readable sources."""
from pathlib import Path
root=Path(__file__).parent
src=root/"src"
template=(src/"index.template.html").read_text()
html=template.replace("/* MODEL */",(src/"model.js").read_text()).replace("/* APP */",(src/"app.js").read_text())
(root/"index.html").write_text(html)
print("Built index.html")
