"""UI tests (Playwright, Chromium): the common suite TC-01..TC-12 through the real page.
Run: python3 -m pytest tests/test_ui.py -v   (serves code/ on a free port)."""
import http.server, threading, json
from functools import partial
from pathlib import Path
import pytest
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT.parent / "evidence" / "screenshots"
SHOTS.mkdir(parents=True, exist_ok=True)
KEY = "seo.registrations.v1"

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

@pytest.fixture(scope="session")
def url():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{srv.server_address[1]}/index.html?today=2026-12-10"  # pinned date (review F-09)
    srv.shutdown()

@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as p:
        b = p.chromium.launch(); yield b; b.close()

def open_page(browser, url, seed=None, fail_storage=False):
    ctx = browser.new_context(viewport={"width": 900, "height": 1000})
    script = "localStorage.clear();"
    if seed is not None:
        script += f"localStorage.setItem('{KEY}', {json.dumps(json.dumps(seed))});"
    if fail_storage:
        script += "Storage.prototype.setItem = function(){ throw new DOMException('quota', 'QuotaExceededError'); };"
    ctx.add_init_script(f"if (!sessionStorage.getItem('seeded')) {{ {script} sessionStorage.setItem('seeded','1'); }}" if not fail_storage else script)
    pg = ctx.new_page(); pg.goto(url); pg.wait_for_selector("#events tbody tr")
    return pg

def submit(pg, name, email, event):
    pg.fill("#fullName", name); pg.fill("#email", email)
    if event: pg.select_option("#eventId", event)
    pg.click("button[type=submit]")

def stored(pg): return pg.evaluate(f"JSON.parse(localStorage.getItem('{KEY}') || '[]').length")
def seats(pg, eid): return pg.evaluate(f"[...document.querySelectorAll('#events tbody tr')].find(r => r.cells[0].textContent === '{eid}').cells[3].textContent")
def r(eid, n, email): return {"id": f"{eid}-{n}", "eventId": eid, "fullName": "Seed", "email": email, "code": f"{eid}-{n}", "createdAt": "2026-12-09T00:00:00Z"}

def test_tc01(browser, url):
    pg = open_page(browser, url); submit(pg, "Alinur Sagynbek", "alinur@example.com", "E1")
    assert pg.inner_text("#status") == "Registered! Your code: E1-1. Seats left: 2"
    assert stored(pg) == 1 and seats(pg, "E1") == "2"
    pg.screenshot(path=str(SHOTS / "code-tc01-success.png"), full_page=True)

def test_tc02(browser, url):
    pg = open_page(browser, url); submit(pg, "", "alinur@example.com", "E1")
    assert pg.inner_text("#fullName-error") == "Please enter your full name." and stored(pg) == 0
    pg.screenshot(path=str(SHOTS / "code-tc02-empty-name.png"), full_page=True)

def test_tc03(browser, url):
    pg = open_page(browser, url); submit(pg, "Alinur", "alinur@", "E1")
    assert pg.inner_text("#email-error").startswith("Please enter a valid e-mail") and stored(pg) == 0

def test_tc04(browser, url):
    pg = open_page(browser, url); submit(pg, "Al", "al@example.com", "E4")
    assert "E4-1" in pg.inner_text("#status")

def test_tc05(browser, url):
    pg = open_page(browser, url); submit(pg, "A", "a@example.com", "E4")
    assert pg.inner_text("#fullName-error").startswith("Name must be 2–60") and stored(pg) == 0

def test_tc06(browser, url):
    pg = open_page(browser, url, seed=[r("E1", 1, "alinur@example.com")])
    submit(pg, "Alinur S.", "  ALINUR@Example.com ", "E1")
    assert pg.inner_text("#email-error") == "This e-mail is already registered for this event." and stored(pg) == 1
    pg.screenshot(path=str(SHOTS / "code-tc06-duplicate.png"), full_page=True)

def test_tc07(browser, url):
    pg = open_page(browser, url, seed=[r("E1", 1, "alinur@example.com")])
    submit(pg, "Alinur Sagynbek", "alinur@example.com", "E4")
    assert "E4-1" in pg.inner_text("#status") and stored(pg) == 2

def test_tc08(browser, url):
    pg = open_page(browser, url, seed=[r("E2", 1, "b1@example.com")])
    submit(pg, "Yernazar", "yernazar@example.com", "E2")
    assert pg.inner_text("#status") == "Registered! Your code: E2-2. Seats left: 0" and seats(pg, "E2") == "0"

def test_tc09(browser, url):
    pg = open_page(browser, url, seed=[r("E2", 1, "b1@example.com"), r("E2", 2, "b2@example.com")])
    submit(pg, "Dana", "dana@example.com", "E2")
    assert pg.inner_text("#status") == "This event is full." and stored(pg) == 2
    pg.screenshot(path=str(SHOTS / "code-tc09-full.png"), full_page=True)

def test_tc10(browser, url):
    pg = open_page(browser, url); submit(pg, "Dana", "dana@example.com", "E3")
    assert pg.inner_text("#status") == "Registration for this event is closed." and stored(pg) == 0
    pg.screenshot(path=str(SHOTS / "code-tc10-closed.png"), full_page=True)

def test_tc11(browser, url):
    pg = open_page(browser, url); dialogs = []
    pg.on("dialog", lambda d: (dialogs.append(d.message), d.dismiss()))
    submit(pg, "<img src=x onerror=alert(1)>", "x@example.com", "E1")
    pg.wait_for_timeout(300)
    assert pg.inner_text("#fullName-error").startswith("Name must be") and stored(pg) == 0
    assert dialogs == [] and pg.locator("img").count() == 0

def test_tc12(browser, url):
    pg = open_page(browser, url, fail_storage=True)
    submit(pg, "Alinur", "alinur@example.com", "E1")
    assert pg.inner_text("#status") == "Could not save your registration. Please try again."
    assert pg.input_value("#fullName") == "Alinur" and pg.input_value("#email") == "alinur@example.com"
    pg.screenshot(path=str(SHOTS / "code-tc12-save-failed.png"), full_page=True)
