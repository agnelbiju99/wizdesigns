# Builds your private synced planner from the public Finance Planner. Run from the repo root:
#   python3 planner/build.py && python3 pwa/build.py
# Takes finance-planner-app-*.html (the design new buyers get) as it is now, and writes my-planner-app-<OUT>.html with:
#   - the same design and features, named "My Planner",
#   - sync between devices (planner/sync.js before the planner starts, planner/ui.js + sync-ui.css for the header pill),
#   - no "Load sample data" (it would wipe the synced plan on every device),
#   - income logged on Daily adds to the month's income by itself.
# Run it again after changing the Finance Planner, and the private one gets the same changes.
# Data from the earlier My Planner (built on the old customer planner) is converted by the planner's own
# migrateLegacy() on first open; it only adds the new fields and leaves the old ones in place.
import re

SRC = "finance-planner-app-89a78c6d31fa.html"
OUT = "my-planner-app-5f2c9e81d4a7.html"
rd = lambda p: open(p, encoding="utf8").read()

def one(old, new, text, count=1):
    assert text.count(old) == count, (old[:80], text.count(old))
    return text.replace(old, new)

s = rd(SRC)
s = re.sub(r'\n?<!-- wiz-install -->.*?<!-- /wiz-install -->', "", s, flags=re.S)   # pwa/build.py adds its own

# ---------- name ----------
s = one("<title>Finance Planner — by Wiz DesignStore</title>", "<title>My Planner</title>", s)
s = one('<div><div class="n">Finance <b>Planner</b></div><div class="by">by Wiz DesignStore</div></div>',
        '<div><div class="n">My <b>Planner</b></div><div class="by">Synced · Wiz Designs</div></div>', s)
s = re.sub(r'<meta (property="og:|name="twitter:)[^>]*>\n?', "", s)          # private page: no link preview
s = re.sub(r'<meta name="description"[^>]*>\n?', "", s)
if '<meta name="robots"' not in s:
    s = one('<title>My Planner</title>', '<title>My Planner</title>\n<meta name="robots" content="noindex,nofollow">', s)

# ---------- sync: before the first script that reads the planner's storage ----------
first = '<script>try{if(localStorage.getItem("dk")==="1")document.documentElement.dataset.theme="dark"}catch(e){}</script>'
s = one(first, "<style>" + rd("planner/sync-ui.css") + "</style>\n<script>" + rd("planner/sync.js") + "</script>\n" + first, s)

# the planner starts once the latest copy is here (or after 8 s on slow internet; it keeps syncing after)
s = one("<script>init();</script>",
        "<script>" + rd("planner/ui.js") + "</script>\n"
        "<script>(window.__wizSyncGate || Promise.resolve()).catch(function () {}).then(function () { init(); });</script>", s)
# the welcome screen only for a plan that is really empty, checked after the synced copy arrived
s = one('if(get()!=="done" && !hasAnyData()) setTimeout(open, 500);',
        '(window.__wizSyncGate || Promise.resolve()).catch(()=>{}).then(()=>{ if(get()!=="done" && !hasAnyData()) setTimeout(open, 500); });', s)

# ---------- no sample data: it clears the plan first, and the clear would sync to every device ----------
s = one("function loadSample(skipAsk){",
        'function loadSample(skipAsk){ if(window.WizSync){ closeModal("dataModal"); showSave("Sample data is off in My Planner"); return; }', s)
s = re.sub(r'\n\s*<button class="li"[^\n]*onclick="loadSample\(\)"[^\n]*', "", s, count=1)
assert 'onclick="loadSample()"' not in s
s = one('<div class="ob-foot"><button type="button" class="ob-link" id="wSample">Load sample data</button></div>', "", s)
s = re.sub(r'<button class="btn" type="button" data-ob="sample">\$\{ic\("sparkles","s"\)\}Load sample data</button>', "", s, count=1)

# ---------- income logged on Daily counts in the month's income by itself ----------
# (the public planner only offers a "Use this" button). If the typed monthly income already equals the Daily total
# (someone pressed "Use this" before), it isn't added again.
s = one("const monthIncome = m => Number(m.income||0) + sum(extrasOf(m), x=>x.amt);",
        "const monthIncome = m => Number(m.income||0) + sum(extrasOf(m), x=>x.amt);\n"
        "const dailyAddFor = (m, d) => { const di=dailyIncomeForMonth(d).sum, base=Number(m.income||0); return base>0 && Math.round(base)===Math.round(di) ? 0 : di; };", s)
s = one("const m=monthlyData(d), inc=monthIncome(m), sp=monthSpending(d).total;",
        "const m=monthlyData(d), inc=monthIncome(m)+dailyAddFor(m,d), sp=monthSpending(d).total;", s)
s = one("extraTotal=sum(extras,x=>x.amt), income=baseIncome+extraTotal,",
        "extraTotal=sum(extras,x=>x.amt), dAdd=dailyAddFor(data,d), income=baseIncome+extraTotal+dAdd,", s)
s = one('${extraTotal?`<div class="ss">+ ${fmt(extraTotal)} incentives = <b>${fmt(income)}</b></div>`:""}${di.sum>0?`<div class="ss">Daily income ${fmt(di.sum)} (${di.days} day${di.days>1?"s":""})${Math.round(di.sum)!==Math.round(baseIncome)?` · <button type="button" class="link-in" onclick="useDailyIncome()">Use this</button>`:""}</div>`:""}',
        '${(extraTotal||dAdd)?`<div class="ss">${extraTotal?`+ ${fmt(extraTotal)} incentives `:""}${dAdd?`+ ${fmt(dAdd)} daily income (${di.days} day${di.days>1?"s":""}) `:""}= <b>${fmt(income)}</b></div>`:""}', s)
s = one("monthIncome:monthIncome(month),", "monthIncome:monthIncome(month)+dailyAddFor(month,new Date()),", s)
s = one("inc:sum(extrasOf(m),x=>x.amt), sp:monthSpending(new Date(mk+\"-01T00:00\")).total",
        "inc:sum(extrasOf(m),x=>x.amt)+dailyAddFor(m,new Date(mk+\"-01T00:00\")), sp:monthSpending(new Date(mk+\"-01T00:00\")).total", s)

open(OUT, "w", encoding="utf8").write(s)
print("wrote", OUT, len(s))
