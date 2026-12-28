"""Personal quiz browser integration test; requires playwright and Chromium."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
import os
import shutil

root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
errors=[]
def check_width(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.viewport_size

try:
    with sync_playwright() as p:
        executable=os.getenv("CHROMIUM_PATH") or shutil.which("chromium") or shutil.which("google-chrome")
        browser=p.chromium.launch(headless=True,executable_path=executable,args=["--no-sandbox"])
        for w,h in [(320,568),(390,844),(768,1024),(844,390),(1440,900)]:
            page=browser.new_page(viewport={"width":w,"height":h},has_touch=w<1000)
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.goto(url)
            check_width(page)
            assert page.locator("#navAdmin").count()==0
            page.click("#startBtn");page.wait_for_selector("#quiz.active")
            assert page.locator("#progressLabel").inner_text()=="第 1 / 20 題"
            assert page.locator("#questionText").evaluate("e=>document.activeElement===e")
            for i in range(20):
                check_width(page)
                for selector in ("[data-value='1']","[data-value='0']"):
                    assert page.locator(selector).bounding_box()["height"]>=44
                page.click("[data-value='1']")
            assert page.locator("#progressTrack").get_attribute("aria-valuenow")=="20"
            page.click("#prevBtn");assert page.locator("#progressLabel").inner_text()=="第 20 / 20 題"
            assert page.locator("[data-value='1']").get_attribute("aria-pressed")=="true"
            page.click("[data-value='1']")
            page.click("#finishBtn");page.wait_for_selector("#result.active")
            assert page.locator("#resultName").inner_text()=="堅毅大象"
            assert page.locator("#resultSummary").inner_text()
            assert page.locator("#resultChallenge").inner_text()
            assert page.locator("#resultSupport").inner_text()
            page.locator("#profile summary").click()
            assert page.locator(".profile-row").count()==5
            check_width(page)
            page.click("#resultGallery")
            assert page.locator(".mini-card").count()==13
            check_width(page)
            page.click("#navGallery");page.click("#galleryBack")
            assert page.locator("#result.active").count()==1
            page.click("#retakeBtn")
            assert page.locator("#progressLabel").inner_text()=="第 1 / 20 題"
            page.close()
        assert not errors,errors
        browser.close()
        print("PASS: 5 responsive viewports, quiz, result, profile, gallery and retake.")
finally: server.shutdown()
