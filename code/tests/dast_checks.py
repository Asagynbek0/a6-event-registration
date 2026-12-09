"""Safe DAST checks against the LOCAL demo server only (never third-party systems)."""
import http.server, threading, json
from functools import partial
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), partial(Q, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{srv.server_address[1]}/index.html?today=2026-12-10"
results = []
payloads = ['<script>alert(1)</script>', '"><img src=x onerror=alert(1)>', "javascript:alert(1)", "' OR 1=1 --", "{{7*7}}", "A" * 5000]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); dialogs = []
    pg.on("dialog", lambda d: (dialogs.append(d.message), d.dismiss()))
    resp = pg.goto(url)
    hdr = {k.lower(): v for k, v in resp.headers.items()}
    results.append(("D1 security headers on demo server", {h: hdr.get(h, "MISSING") for h in ["content-security-policy", "x-content-type-options", "x-frame-options"]}))
    results.append(("D1b CSP meta tag in page", pg.evaluate("document.querySelector('meta[http-equiv=Content-Security-Policy]')?.content || 'MISSING'")))
    blocked = []
    pg.on("console", lambda m: blocked.append(m.text) if "Content Security Policy" in m.text else None)
    pg.evaluate("const s=document.createElement('script'); s.textContent='window.__inl=1'; document.body.appendChild(s)")
    results.append(("D1c inline script blocked by CSP", {"executed": pg.evaluate("window.__inl === 1")}))
    for pl in payloads:
        for field in ["#fullName", "#email"]:
            pg.evaluate("localStorage.clear()"); pg.reload()
            pg.fill("#fullName", "Alinur" if field == "#email" else pl); pg.fill("#email", pl if field == "#email" else "a@example.com")
            pg.select_option("#eventId", "E1"); pg.click("button[type=submit]")
            stored = pg.evaluate("localStorage.getItem('seo.registrations.v1')")
            results.append((f"D2 payload in {field}: {pl[:30]}", {"stored": stored is not None, "dialogs": len(dialogs), "injected_img": pg.locator("img").count()}))
    # D3 tampered storage with HTML in fields: page must not render it as HTML
    pg.evaluate("""localStorage.setItem('seo.registrations.v1', JSON.stringify([{eventId:'E1', email:'<img src=x onerror=alert(9)>@x.yz', fullName:'<script>alert(8)</script>', code:'E1-1'}]))""")
    pg.reload()
    results.append(("D3 tampered storage rendered", {"dialogs": len(dialogs), "img": pg.locator("img").count(), "seats_E1": pg.locator("#events tbody tr").first.locator("td").nth(3).inner_text()}))
    # D4 corrupt storage: page still renders
    pg.evaluate("localStorage.setItem('seo.registrations.v1', 'oops')"); pg.reload()
    results.append(("D4 corrupt storage page renders", {"rows": pg.locator("#events tbody tr").count()}))
    pg.fill("#fullName", "Alinur"); pg.fill("#email", "a@example.com"); pg.select_option("#eventId", "E1"); pg.click("button[type=submit]")
    results.append(("D4b save on corrupt storage", {"status": pg.inner_text("#status"), "kept": pg.evaluate("localStorage.getItem('seo.registrations.v1')")}))
    b.close()
srv.shutdown()
for name, r in results: print(f"{name}: {json.dumps(r, ensure_ascii=False)}")
