# Builds your private synced planner from the Finance Planner app. Run from the repo root:
#   python3 planner/build.py && python3 pwa/build.py
# Takes money-planner-app-*.html as it is now, and writes my-planner-app-<OUT>.html with:
#   - the Debt-Free Tracker's dark look (planner/theme.css), always dark, "My Planner" name,
#   - sync between devices (planner/sync.js before the planner starts, planner/ui.js for the header button).
# Run it again after changing the Finance Planner, and the private one gets the same changes.
import json, re

SRC = "planner/money-planner-old-source.html"  # frozen copy of the old customer planner (customers now get the new design)
OUT = "my-planner-app-5f2c9e81d4a7.html"
rd = lambda p: open(p, encoding="utf8").read()

s = rd(SRC)
s = re.sub(r'\n?<!-- wiz-install -->.*?<!-- /wiz-install -->', "", s, flags=re.S)   # pwa/build.py adds its own

def one(old, new, text, count=1):
    assert text.count(old) == count, (old, text.count(old))
    return text.replace(old, new)

# ---------- the planner itself (kept as JSON inside the page) ----------
m = re.search(r'(<script type="__bundler/template">)(.*?)(</script>)', s, re.S)
t = json.loads(m.group(2))
t = re.sub(r'<link rel="manifest" href="data:[^"]*">\n?', "", t)
t = re.sub(r'<link rel="apple-touch-icon"[^>]*>', '<link rel="apple-touch-icon" href="/pwa/my-planner-180.png">', t, count=1)
t = one('<meta name="theme-color" content="#2DBD6E">', '<meta name="theme-color" content="#0F1A0F">', t)
t = one('<meta name="apple-mobile-web-app-status-bar-style" content="default">', '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">', t)
t = one('<meta name="apple-mobile-web-app-title" content="Money Planner">', '<meta name="apple-mobile-web-app-title" content="My Planner">', t)
t = one('<title>Finance Planner — by Wiz DesignStore</title>', '<title>My Planner</title>', t)
t = one('<div class="brand">Finance <span class="accent">Planner</span></div>', '<div class="brand">My <span class="accent">Planner</span></div>', t)
t = one('<div class="tag">by Wiz DesignStore</div>', '<div class="tag">Synced · Wiz Designs</div>', t)
t = one('applyDark(getRaw("dk","0")==="1");', 'applyDark(true);', t)
# the W mark instead of the wallet icon
t = re.sub(r'(<div class="logo-icon">)\s*<svg.*?</svg>', r'\1<svg width="26" height="26" viewBox="0 0 40 40" fill="none"><path d="M7 11l6 19 7-13 7 13 6-19" stroke="#fff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></svg>', t, count=1, flags=re.S)
fonts = ('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap">'
         "<style>" + rd("planner/theme.css") + "</style>")
i = t.rfind("</head>"); t = t[:i] + fonts + "\n" + t[i:]
i = t.rfind("</body>"); t = t[:i] + "<script>" + rd("planner/ui.js") + "</script>\n" + t[i:]
s = s[:m.start(2)] + json.dumps(t, ensure_ascii=False).replace("</", "<\\u002f") + s[m.end(2):]

# ---------- the outer page ----------
s = one('<meta name="theme-color" content="#2DBD6E">', '<meta name="theme-color" content="#0F1A0F">', s)
s = one('<meta name="apple-mobile-web-app-title" content="Money Planner">', '<meta name="apple-mobile-web-app-title" content="My Planner">', s)
s = one('<meta name="apple-mobile-web-app-status-bar-style" content="default">', '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">', s)
s = re.sub(r'<link rel="apple-touch-icon"[^>]*>', '<link rel="apple-touch-icon" href="/pwa/my-planner-180.png">', s, count=1)
s = one("<title>Finance Planner — by Wiz DesignStore</title>", "<title>My Planner</title>", s)
# the key screen shows before the planner: it needs the phone-width setting too
s = one('  <meta charset="utf-8">', '  <meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">', s)
s = re.sub(r'<meta (property="og:|name="twitter:)[^>]*>\n?', "", s)          # private page: no link preview
s = s.replace("background: #faf9f5", "background: #0B140B")
s = re.sub(r'(<div id="__bundler_thumbnail">)\s*<svg.*?</svg>', r'\1<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" style="width:72px;height:72px"><rect width="200" height="200" rx="46" fill="#1F9E57"/>'
           r'<path d="M48 64l26 80 26-52 26 52 26-80" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></svg>', s, count=1, flags=re.S)
s = s.replace('<div id="__bundler_loading">Unpacking...</div>', '<div id="__bundler_loading" style="display:none">Unpacking...</div>')

# sync runs before the planner: it switches the planner to its own storage, asks for the key, fetches the latest copy
boot = "document.addEventListener('DOMContentLoaded', async function() {\n"
s = one(boot, boot + "  if (window.__wizSyncGate) { try { await window.__wizSyncGate; } catch (e) {} }\n", s)
i = s.find("<script>\n    \n" + boot.split("{")[0])
assert i > 0
s = s[:i] + "<script>" + rd("planner/sync.js") + "</script>\n" + s[i:]

open(OUT, "w", encoding="utf8").write(s)
print("wrote", OUT, len(s))
