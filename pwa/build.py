# Makes every web app installable. Run from the repo root:  python3 pwa/build.py
# For each *-app-*.html (and the private wiz-hq-*.html dashboard and wiz-links-*.html owner app) it writes pwa/<key>.webmanifest and patches the page:
#   - links the manifest (replacing any old data: manifest), iPhone home-screen tags and icon,
#   - lets the page's security rules load its own manifest, icons and service worker,
#   - adds the install pop-up (pwa/install-snippet.js, inline) between <!-- wiz-install --> markers,
#   - and, first thing in <head>, pwa/storage-guard.js, so an app opens even where the browser blocks saving.
# Safe to run again: it replaces what it added before. Icons: pwa/<key>-192/512/maskable/180.png.
import base64, glob, json, os, re

SITE = "https://wizdesigns.vercel.app"
APPS = {  # key: (name, short name, accent colour for the Install button)
    "board-exam": ("Board Exam Tracker", "Board Exam", "#14254A"),
    "college-survival": ("Attendance & CGPA Tracker", "Attendance", "#1F6F5C"),
    "college-survival-v2": ("Attendance & CGPA Tracker", "Attendance", "#1F6F5C"),   # new version, sold to new buyers from 24 Dec 2026
    "debt-free-tracker": ("Debt-Free Tracker", "Debt-Free", "#1E9E58"),
    "debt-free-tracker-v2": ("Debt-Free Tracker", "Debt-Free", "#1E9E58"),
    "digital-detox": ("Digital Detox 30-Day Challenge", "Detox", "#0F1420"),
    "family-docs": ("Family Docs Tracker", "Family Docs", "#0E5A43"),
    "gym-tracker": ("Gym Progress Tracker", "Gym Tracker", "#E0571B"),
    "interview-guide": ("Interview Guide", "Interview", "#B8862F"),
    "ats-kit": ("ATS Resume Kit", "ATS Resume", "#1C2B4A"),
    "psc-exam": ("PSC Exam Prep Tracker", "Exam Prep", "#2C2F8F"),
    "house-tracker": ("House Construction Tracker", "House Tracker", "#B4532A"),
    "medicine-tracker": ("Medicine & Health Tracker", "Medicines", "#12403C"),
    "solo-travel": ("Solo Travel Planner", "Solo Trip", "#0F4C5C"),
    "my-day": ("My Day Planner", "My Day", "#B5502F"),
    "baby-day-log": ("Baby Day Log", "Baby Log", "#7656A8"),
    "gulf-family-money": ("Gulf Family Money", "Gulf Money", "#1E5F5B"),
    "challenge-tracker": ("75-Day Challenge Tracker", "75 Days", "#0B0F0C"),
    "period-diary": ("Period Diary", "Period Diary", "#17131A"),
    "panayam-book": ("Panayam Book", "Panayam Book", "#0E1513"),
    "trade-diary": ("Trade Diary", "Trade Diary", "#0F1214"),
    "subscription-check": ("Subscription Check", "Subs Check", "#121417"),
    "abroad-file": ("Abroad File", "Abroad File", "#10161A"),
    "bridal-date-book": ("Bridal Date Book", "Date Book", "#11150F"),
    "current-bill-kaaval": ("Current Bill Kaaval", "Bill Kaaval", "#0F1718"),
    "vehicle-book": ("Vehicle Book", "Vehicle Book", "#101519"),
    "savings-challenge": ("2027 Savings Challenge", "Savings 2027", "#0F1713"),
    "free-days": ("Free Days", "Free Days", "#0E1516"),
    "cab-driver-book": ("Cab Driver Earnings Book", "Cab Book", "#0E1013"),
    "office-claim-book": ("Office Claim Book", "Claim Book", "#1F6F66"),
    "small-stay-book": ("Small Stay Book", "Stay Book", "#17120F"),
    "job-hunt-tracker": ("Job Hunt Tracker", "Job Hunt", "#1E9E58"),
    "meal-planner": ("Budget Meal Planner", "Meal Planner", "#9A6A1E"),
    "money-planner": ("AI Money Coach Planner", "Money Planner", "#1E9E58"),
    "finance-planner": ("Finance Planner", "Finance Planner", "#1F7A4D"),   # new design, sold to new buyers from 6 Dec 2026
    "finance-planner-2026": ("Finance Planner 2026", "Planner 2026", "#1F7A4D"),   # the 18 Dec 2026 version, kept at its own private address after the 2027 edition replaced it on 25 Dec
    "neet-tracker": ("NEET Study Tracker", "NEET Tracker", "#B8661B"),
    "offer-check": ("Offer Check", "Offer Check", "#1E9E58"),
    "order-book": ("Business Order Book", "Order Book", "#0F6B5C"),
    "student-budget": ("Student Budget Planner", "Student Budget", "#0F3D2E"),
    "study-prompts": ("AI Study Prompts", "Study Prompts", "#0F6B5C"),
    "wedding-planner": ("Wedding Planning Dashboard", "Wedding", "#8B4A5C"),
    "year-reset": ("2027 Year Reset", "Year Reset", "#0F1412"),
    "wiz-hq": ("Wiz HQ", "Wiz HQ", "#1F9E57"),
    "wiz-links": ("Product Links", "Links", "#3FD1A6"),
    "my-planner": ("My Planner", "My Planner", "#1F9E57"),   # private synced planner (planner/build.py)   # private business dashboard, not sold
}
META = json.load(open(os.environ.get("PWA_META", "pwa/meta.json"), encoding="utf8"))
SNIPPET = open("pwa/install-snippet.js", encoding="utf8").read()
GUARD = open("pwa/storage-guard.js", encoding="utf8").read()   # runs first: apps open even where saving is blocked
START, END = "<!-- wiz-install -->", "<!-- /wiz-install -->"

def rgb_to_hex(c):
    m = re.match(r"rgba?\((\d+),\s*(\d+),\s*(\d+)", c or "")
    return "#%02X%02X%02X" % tuple(int(x) for x in m.groups()) if m else c

def fix_csp(s):
    def edit(m):
        p = m.group(1)
        if re.search(r"manifest-src[^;]*", p): p = re.sub(r"manifest-src[^;]*", "manifest-src 'self' data:", p)
        else: p += "; manifest-src 'self' data:"
        if "worker-src" not in p: p += "; worker-src 'self'"
        if re.search(r"img-src[^;]*", p) and not re.search(r"img-src[^;]*'self'", p):
            p = re.sub(r"img-src", "img-src 'self'", p, count=1)
        return '<meta http-equiv="Content-Security-Policy" content="%s"' % p
    return re.sub(r'<meta http-equiv="Content-Security-Policy" content="([^"]*)"', edit, s, count=1)

for path in sorted(glob.glob("*-app-*.html")) + glob.glob("wiz-hq-*.html") + glob.glob("wiz-links-*.html"):
    key = re.sub(r"-(app-)?[0-9a-f]{12}\.html$", "", path)
    name, short, accent = APPS[key]
    meta = META[key]
    start = "/" + path
    bg = rgb_to_hex(meta["bg"])
    theme = meta["tc"] or bg
    man = {
        "id": start, "name": name, "short_name": short,
        "description": name + " by Wiz Designs. Your data stays on your device.",
        "start_url": start, "scope": start, "display": "standalone",
        "background_color": bg, "theme_color": theme,
        "icons": [
            {"src": "/pwa/%s-192.png" % key, "sizes": "192x192", "type": "image/png", "purpose": "any"},
            {"src": "/pwa/%s-512.png" % key, "sizes": "512x512", "type": "image/png", "purpose": "any"},
            {"src": "/pwa/%s-maskable.png" % key, "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
        ],
        "related_applications": [{"platform": "webapp", "url": SITE + "/pwa/%s.webmanifest" % key}],
    }
    json.dump(man, open("pwa/%s.webmanifest" % key, "w", encoding="utf8"), ensure_ascii=False, indent=1)

    s = open(path, encoding="utf8").read()
    s = re.sub(r'\n?' + re.escape(START) + r'.*?' + re.escape(END), "", s, flags=re.S)   # remove an earlier build
    s = re.sub(r'<link rel="manifest" href="data:[^"]*"\s*/?>\n?', "", s)                # old data: manifests
    s = fix_csp(s)
    # student-budget builds its own data: manifest in script; keep ours
    s = s.replace('set("manifest", "data:application/manifest+json," + encodeURIComponent(JSON.stringify(man)));',
                  '/* manifest: /pwa/student-budget.webmanifest (pwa/build.py) */')
    head = ['<link rel="manifest" href="/pwa/%s.webmanifest">' % key]
    if 'rel="apple-touch-icon"' not in s:
        head.append('<link rel="apple-touch-icon" href="/pwa/%s-180.png">' % key)
    if 'apple-mobile-web-app-capable' not in s:
        head.append('<meta name="apple-mobile-web-app-capable" content="yes">')
    if 'name="mobile-web-app-capable"' not in s:
        head.append('<meta name="mobile-web-app-capable" content="yes">')
    if 'apple-mobile-web-app-title' not in s:
        head.append('<meta name="apple-mobile-web-app-title" content="%s">' % short)
    if 'name="theme-color"' not in s:
        head.append('<meta name="theme-color" content="%s">' % theme)
    vp = re.search(r'<head[^>]*>', s, re.I)
    assert vp and vp.start() < 2000, path
    # Go after the page's charset, link-preview tags and <title>, so link previews (WhatsApp) and the
    # browser find them first; still before any of the app's own scripts, so the storage guard runs first.
    at = vp.end()
    t = s.find("</title>", at)
    if t != -1 and "<script" not in s[at:t].lower():
        at = t + len("</title>")
    head.insert(0, "<script>" + GUARD + "</script>")
    s = s[:at] + "\n" + START + "\n" + "\n".join(head) + "\n" + END + s[at:]
    cfg = {"key": key, "name": name, "start": start, "icon": meta["sheetIcon"], "accent": accent,
           "manifest": "/pwa/%s.webmanifest" % key, "appleIcon": "/pwa/%s-180.png" % key}
    script = START + "<script>" + SNIPPET.replace("__CONFIG__", json.dumps(cfg, ensure_ascii=False)) + "</script>" + END
    i = s.lower().rfind("</body>")
    s = (s[:i] + script + "\n" + s[i:]) if i != -1 else (s + "\n" + script + "\n")
    open(path, "w", encoding="utf8").write(s)
    print("ok", key)
