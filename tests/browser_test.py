"""Local browser integration test; requires playwright and Chromium."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
import tempfile
import shutil
import os
root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
errors=[]
try:
    with sync_playwright() as p:
        executable=shutil.which("chromium") or shutil.which("google-chrome")
        browser=p.chromium.launch(headless=True,executable_path=executable,args=["--no-sandbox"])
        ctx=browser.new_context(viewport={"width":1280,"height":800})
        a=ctx.new_page();a.on("pageerror",lambda e:errors.append(str(e)))
        a.goto(url);a.click("#navAdmin");a.click("#createRoomBtn");a.wait_for_selector("#dashboard.active")
        assert a.locator("#totalCount").inner_text()=="0"
        link=a.locator("#shareLink").inner_text()
        assert "?room=" in link
        assert a.locator("#qrCanvas").evaluate("(c) => c.width > 100")
        a.screenshot(path=str(Path(tempfile.gettempdir())/"hps-dashboard.png"),full_page=True)
        b=ctx.new_page()
        b.set_viewport_size({"width":390,"height":844})
        b.on("pageerror",lambda e:errors.append(str(e)))
        b.goto(link);b.screenshot(path=str(Path(tempfile.gettempdir())/"hps-mobile-home.png"),full_page=True)
        b.click("#startBtn");b.wait_for_selector("#quiz.active")
        assert b.locator("#progressLabel").inner_text()=="第 1 / 20 題"
        b.screenshot(path=str(Path(tempfile.gettempdir())/"hps-mobile-quiz.png"))
        for i in range(20): b.click("[data-value='1']")
        b.click("#prevBtn");assert b.locator("#progressLabel").inner_text()=="第 20 / 20 題";b.click("[data-value='1']")
        b.click("#finishBtn");b.wait_for_selector("#result.active")
        assert b.locator("#resultName").inner_text()=="堅毅大象"
        b.screenshot(path=str(Path(tempfile.gettempdir())/"hps-mobile-result.png"),full_page=True)
        assert b.evaluate("document.documentElement.scrollWidth <= innerWidth")
        a.click("#refreshBtn");a.wait_for_function("document.getElementById('totalCount').textContent==='1'")
        assert "堅毅大象" in a.locator("#roleStats").inner_text()
        a.click("#rankToggle")
        assert a.locator(".rank-row").count()==20
        b.click("#resultHome");b.click("#startBtn");b.wait_for_selector("#result.active")
        a.click("#refreshBtn");a.wait_for_function("document.getElementById('totalCount').textContent==='1'")
        a.click("#toggleRoomBtn");a.wait_for_function("document.getElementById('roomStatus').textContent==='已停止收件'")
        assert not errors,errors
        print("PASS: local room, QR, mobile 20-question flow, back/revision, classification, dashboard count, no duplicates, ranking, closing, no JS errors")
        browser.close()
finally: server.shutdown()
