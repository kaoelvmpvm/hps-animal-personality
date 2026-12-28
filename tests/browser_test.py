"""Personal quiz browser integration test; requires playwright and Chromium."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
import shutil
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
        page=browser.new_page(viewport={"width":390,"height":844})
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(url)
        assert page.locator("#navAdmin").count()==0
        page.click("#startBtn");page.wait_for_selector("#quiz.active")
        assert page.locator("#progressLabel").inner_text()=="第 1 / 20 題"
        for i in range(20): page.click("[data-value='1']")
        page.click("#prevBtn");assert page.locator("#progressLabel").inner_text()=="第 20 / 20 題"
        page.click("[data-value='1']")
        page.click("#finishBtn");page.wait_for_selector("#result.active")
        assert page.locator("#resultName").inner_text()=="堅毅大象"
        page.locator("#profile summary").click()
        assert page.locator(".profile-row").count()==5
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.click("#retakeBtn")
        assert page.locator("#progressLabel").inner_text()=="第 1 / 20 題"
        assert not errors,errors
        browser.close()
        print("PASS: mobile personal quiz, result, profile, retake.")
finally: server.shutdown()
