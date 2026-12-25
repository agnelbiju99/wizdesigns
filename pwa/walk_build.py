# Adds the first-open walkthrough (pwa/walk.js) to each app that has steps in pwa/walks/<key>.js. Run from the repo root:
#   python3 pwa/walk_build.py            (all apps with steps)
#   python3 pwa/walk_build.py vehicle-book order-book
# Each app gets two pieces, both between markers so running this again replaces them:
#   <!-- wiz-walk-head -->  a tiny check right after the storage guard, before the app's own code: it marks a first open
#                           ("new") or a buyer who already had saved data ("old"), in the one key wizWalk.<key>,
#   <!-- wiz-walk -->       the app's steps and the walkthrough itself, just before </body>.
# It never touches the app's own code or saved data. Apps with their own tour (My Day, Panayam Book …) have no steps file.
import glob, json, os, re, sys

APPS_SRC = open("pwa/build.py", encoding="utf8").read()
ENGINE = open("pwa/walk.js", encoding="utf8").read()
H0, H1 = "<!-- wiz-walk-head -->", "<!-- /wiz-walk-head -->"
B0, B1 = "<!-- wiz-walk -->", "<!-- /wiz-walk -->"


def app_info(key):
    m = re.search(r'"%s":\s*\("([^"]+)",\s*"[^"]*",\s*"(#[0-9A-Fa-f]{6})"\)' % re.escape(key), APPS_SRC)
    return (m.group(1), m.group(2)) if m else (key, "#1E9E58")


def lum(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def readable(h):   # darken the app's colour until white button text on it reads well (contrast 4.5 or more)
    r, g, b = (int(h[i:i + 2], 16) for i in (1, 3, 5))
    while 1.05 / (lum("#%02x%02x%02x" % (r, g, b)) + 0.05) < 4.5:
        r, g, b = int(r * 0.92), int(g * 0.92), int(b * 0.92)
    return "#%02X%02X%02X" % (r, g, b)


def strip(html, a, b):
    return re.sub(re.escape(a) + r".*?" + re.escape(b) + r"\n?", "", html, flags=re.S)


def build(key):
    steps = open("pwa/walks/%s.js" % key, encoding="utf8").read()
    km = re.search(r"\bkeys:\s*(\[[^\]]*\])", steps)
    keys = json.loads(km.group(1)) if km else []
    if not keys:
        raise SystemExit("%s: pwa/walks/%s.js needs keys: [\"…\"] (the app's localStorage keys, \"prefix*\" allowed)" % (key, key))
    files = [f for f in glob.glob("%s-app-*.html" % key) if re.fullmatch(re.escape(key) + r"-app-[0-9a-f]{12}\.html", f)]
    if not files:
        raise SystemExit("%s: no %s-app-*.html" % (key, key))
    name, accent = app_info(key)
    head = (H0 + "<script>/* walkthrough: first open or a buyer with saved data? (pwa/walk_build.py) */(function(){try{var f=" +
            json.dumps("wizWalk." + key) + ",K=" + json.dumps(keys) +
            ';if(localStorage.getItem(f))return;var had=0;for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);'
            'for(var j=0;j<K.length;j++){var p=K[j];if(p.slice(-1)==="*"?k.indexOf(p.slice(0,-1))===0:k===p)had=1}}'
            'localStorage.setItem(f,had?"old":"new")}catch(e){}})();</script>' + H1 + "\n")
    body = (B0 + "<script>\n" + steps.strip() + "\n(function(W){if(!W)return;W.id=W.id||" + json.dumps(key) + ";W.name=W.name||" + json.dumps(name) +
            ";W.accent=W.accent||" + json.dumps(readable(accent)) + ";})(window.WIZ_WALK);\n" + ENGINE.strip() + "\n</script>" + B1 + "\n")
    for f in files:
        html = open(f, encoding="utf8").read()
        html = strip(strip(html, H0, H1), B0, B1)
        i = html.find("<!-- /wiz-install -->")
        hd = html.lower().find("</head>")
        if i < 0 or i > hd:
            raise SystemExit("%s: the storage guard (<!-- wiz-install --> in <head>) is missing; run python3 pwa/build.py first" % f)
        i += len("<!-- /wiz-install -->")
        if html[i:i + 1] == "\n":
            i += 1
        html = html[:i] + head + html[i:]
        j = html.lower().rfind("</body>")
        if j < 0:
            raise SystemExit("%s: no </body>" % f)
        html = html[:j] + body + html[j:]
        open(f, "w", encoding="utf8").write(html)
        print("walkthrough added:", f, "(%d steps)" % len(re.findall(r"\ben:\s*\[", steps)))


if __name__ == "__main__":
    keys = sys.argv[1:] or sorted(os.path.basename(p)[:-3] for p in glob.glob("pwa/walks/*.js"))
    for k in keys:
        build(k)
