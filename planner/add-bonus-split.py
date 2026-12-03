# One-off change to the AI Money Coach Planner (money-planner-app-*.html):
#  1. "🎁 Bonus" button next to Payday: add an incentive, bonus, overtime or commission. It is added to that
#     month's income (Monthly tab lists them, with edit and delete), and shows up in Insights and the Excel export.
#  2. The payday split (50/30/20) can be turned off, and changed: own parts, names and percentages, or a preset.
# Run from the repo root, then rebuild My Planner:
#   python3 planner/add-bonus-split.py && python3 planner/build.py && python3 pwa/build.py
import json, re

SRC = "money-planner-app-ff302d7d542a.html"
s = open(SRC, encoding="utf8").read()
m = re.search(r'(<script type="__bundler/template">)(.*?)(</script>)', s, re.S)
t = json.loads(m.group(2))
if "function openBonus(" in t:
    raise SystemExit("already added")
assert "function openEdit(" in t, "run planner/add-edit.py first"

def one(old, new):
    global t
    assert t.count(old) == 1, (old, t.count(old))
    t = t.replace(old, new)

# ---------- header button ----------
one('<button class="btn amber" onclick="openPayday()">💸 Payday!</button>',
    '<button class="btn amber" onclick="openPayday()">💸 Payday!</button>\n'
    '      <button class="btn bonus-btn" onclick="openBonus()" title="Add an incentive or bonus" aria-label="Add an incentive or bonus">🎁<span class="bl"> Bonus</span></button>')

# ---------- styles ----------
one('.modal-btn-row{display:flex;gap:8px;margin-top:16px;justify-content:flex-end}',
    '.modal-btn-row{display:flex;gap:8px;margin-top:16px;justify-content:flex-end}\n'
    '.btn.bonus-btn{border-color:var(--violet);color:var(--violet);background:var(--violet-light)}\n'
    '.modal{max-height:calc(100vh - 40px);overflow-y:auto}\n'
    '.split-head{display:flex;align-items:center;gap:10px;margin:18px 0 10px}\n'
    '.split-head .t{flex:1;font-size:13px;font-weight:700}\n'
    '.split-head .t small{display:block;font-weight:500;color:var(--muted);font-size:11.5px;margin-top:2px}\n'
    '.link-mini{background:none;border:0;padding:0;color:var(--accent2);font-weight:700;font-size:12.5px;cursor:pointer;white-space:nowrap}\n'
    '.sw{position:relative;display:inline-block;width:42px;height:24px;flex:none;cursor:pointer}\n'
    '.sw input{position:absolute;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}\n'
    '.sw span{position:absolute;inset:0;border-radius:999px;background:var(--border);transition:background .2s;pointer-events:none}\n'
    '.sw span::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}\n'
    '.sw input:checked + span{background:var(--accent)}\n'
    '.sw input:checked + span::after{transform:translateX(18px)}\n'
    '.sw input:focus-visible + span{outline:2px solid var(--accent2);outline-offset:2px}\n'
    '.split-off{font-size:12.5px;color:var(--muted);padding:12px 14px;border-radius:var(--radius-sm);border:1px dashed var(--border)}\n'
    '.sp-row{display:grid;grid-template-columns:52px 1fr 76px 28px;gap:8px;align-items:center;margin-bottom:8px}\n'
    '.sp-row input{min-width:0;width:100%}\n'
    '.sp-row .sp-e{text-align:center;padding-left:4px;padding-right:4px}\n'
    '.sp-pct{position:relative}\n'
    '.sp-pct input{padding-right:22px}\n'
    '.sp-pct::after{content:"%";position:absolute;right:10px;top:50%;transform:translateY(-50%);color:var(--muted);font-size:13px;pointer-events:none}\n'
    '.sp-presets{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 14px}\n'
    '.sp-presets button{padding:6px 11px;border-radius:999px;border:1px solid var(--border);background:transparent;color:var(--text);font-size:12px;font-weight:600;cursor:pointer}\n'
    '.sp-presets button:hover{border-color:var(--accent);color:var(--accent2)}\n'
    '.sp-total{font-size:13px;font-weight:700;margin-top:6px}\n'
    '.sp-total.bad{color:var(--coral)}\n'
    '.sp-total.ok{color:var(--accent2)}\n'
    '.bonus-kinds{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:4px}\n'
    '.bonus-kinds button{padding:7px 12px;border-radius:999px;border:1px solid var(--border);background:transparent;color:var(--text);font-size:12.5px;font-weight:600;cursor:pointer}\n'
    '.bonus-kinds button.sel{background:var(--violet-light);border-color:var(--violet);color:var(--violet)}')
one('  .header-actions-desktop{display:none}', '  .header-actions-desktop{display:none}\n  .bonus-btn .bl{display:none}')
# phones: the extra button needs room, so the dark-mode switch moves into the ⋯ menu below 480px
one('.kebab-item.danger:hover{background:#FEE2E0', '.kebab-item.kebab-dk{display:none}\n@media (max-width:480px){.kebab-item.kebab-dk{display:flex}.dk-toggle{display:none!important}.header-right{gap:5px!important}}\n.kebab-item.danger:hover{background:#FEE2E0')
one('<button class="kebab-item" onclick="closeKebab();doBackup()">↓ Backup data</button>',
    '<button class="kebab-item kebab-dk" onclick="closeKebab();document.getElementById(\'dkToggle\').click()">🌓 Dark / light mode</button>\n          <button class="kebab-item" onclick="closeKebab();doBackup()">↓ Backup data</button>')

# ---------- payday modal: a switch and a Customize link above the split ----------
one('''    <div id="allocations" style="margin-top:16px"></div>
    <div id="goalAllocations"></div>''',
'''    <div class="split-head">
      <div class="t" id="splitHeadT">Split my pay<small id="splitHeadS">50% needs · 30% wants · 20% savings</small></div>
      <button class="link-mini" onclick="openSplit()">Customize</button>
      <label class="sw" title="Turn the split on or off"><input type="checkbox" id="splitOn" onchange="setSplitOn(this.checked)" aria-label="Split my pay"><span></span></label>
    </div>
    <div id="allocations"></div>
    <div id="goalAllocations"></div>''')

# ---------- new modals ----------
one('<!-- Edit Entry Modal -->', '''<!-- Bonus / Incentive Modal -->
<div class="modal-bg" id="bonusModal">
  <div class="modal">
    <h3>🎁 Incentive or Bonus</h3>
    <p class="subtitle">Got something extra? Add it here. It's added to that month's income.</p>
    <label class="section-head" style="margin-top:0">What is it?</label>
    <div class="bonus-kinds" id="bonusKinds"></div>
    <label class="section-head">Amount (<span class="curr-lbl">₹</span>)</label>
    <input type="number" id="bonusAmt" inputmode="decimal" placeholder="e.g. 5000" oninput="updateBonus()" onkeydown="if(event.key==='Enter')saveBonus()">
    <label class="section-head">Note (optional)</label>
    <input type="text" id="bonusNote" placeholder="e.g. Diwali bonus, sales target hit" onkeydown="if(event.key==='Enter')saveBonus()">
    <label class="section-head">Date</label>
    <input type="date" id="bonusDate">
    <div id="bonusSplitWrap"></div>
    <div class="edit-err" id="bonusErr"></div>
    <div class="modal-btn-row">
      <button class="btn ghost" onclick="closeBonus()">Close</button>
      <button class="btn primary" onclick="saveBonus()">✅ Add to income</button>
    </div>
  </div>
</div>

<!-- Split Settings Modal -->
<div class="modal-bg" id="splitModal">
  <div class="modal">
    <h3>⚖️ Your Pay Split</h3>
    <p class="subtitle">Divide your pay your way. Rename the parts, change the %, or add your own (EMI, family, investments). It has to add up to 100%.</p>
    <div class="section-head" style="margin-top:0">Quick start</div>
    <div class="sp-presets" id="spPresets"></div>
    <div id="spRows"></div>
    <button class="link-mini" id="spAdd" onclick="splitAddRow()">+ Add a part</button>
    <div class="sp-total" id="spTotal"></div>
    <div class="modal-btn-row">
      <button class="btn ghost" onclick="closeSplit()">Cancel</button>
      <button class="btn primary" id="spSave" onclick="saveSplit()">Save split</button>
    </div>
  </div>
</div>

<!-- Edit Entry Modal -->''')

# ---------- payday split uses the saved rule ----------
old_alloc = t[t.index('function updatePayday(){'):t.index('  const goals = getGoals().filter(g=>Number(g.monthly||0)>0);')]
one(old_alloc, '''function updatePayday(){
  const amt = Number($("#paydayInput").value||0);
  paintSplitHead();
  $("#allocations").innerHTML = splitRowsHTML(amt);
''')

# ---------- monthly: incentives count as income, with their own card ----------
one('''  const income = Number(data.income||0);
  const di = dailyIncomeForMonth(d);''', '''  const extras = data.extras || [];
  const extraSum = extras.reduce((s,x)=>s+Number(x.amt||0),0);
  const baseIncome = Number(data.income||0);
  const income = baseIncome + extraSum;
  const di = dailyIncomeForMonth(d);''')
one('''<input type="number" value="${income||""}" placeholder="0" style="border:none;padding:0;background:transparent;font-family:'Fraunces';font-size:24px;font-weight:700;color:var(--accent2);margin-top:6px" onchange="setMonthlyIncome(this.value)" />''',
    '''<input type="number" value="${baseIncome||""}" placeholder="0" style="border:none;padding:0;background:transparent;font-family:'Fraunces';font-size:24px;font-weight:700;color:var(--accent2);margin-top:6px" onchange="setMonthlyIncome(this.value)" />
        ${extraSum>0 ? `<div class="sub">+ ${fmt(extraSum)} incentives &amp; bonus = <b>${fmt(income)}</b></div>` : ''}''')
one('${Math.round(di.sum)!==Math.round(income) ?', '${Math.round(di.sum)!==Math.round(baseIncome) ?')
one('''      <div class="card">
        <div class="card-title">Net Worth Snapshot</div>''', '''      <div class="card">
        <div class="card-title">🎁 Incentives &amp; Bonus</div>
        <div class="meta" style="margin:-4px 0 10px">Extra money this month on top of your pay. It's counted in Monthly Income.</div>
        <div class="list">
          ${extras.map((x,i)=>{
            const k = bonusKind(x.kind);
            return `<div class="list-item">
              <div style="font-size:20px">${k.e}</div>
              <div class="grow">
                <div style="font-weight:600">${escapeHtml(x.note || k.n)}</div>
                <div class="meta">${k.n}${x.date ? ' · ' + dateFromYmd(x.date).toLocaleDateString("en-IN",{day:"numeric",month:"short"}) : ''}</div>
              </div>
              <div class="amt" style="color:var(--accent2)">+${fmt(x.amt)}</div>
              <button class="x-btn ed-btn" onclick="editExtra(${i})" title="Edit" aria-label="Edit">✎</button>
              <button class="x-btn" onclick="delExtra(${i})">✕</button>
            </div>`;
          }).join("") || `<div class="empty-state">No incentives or bonus this month.</div>`}
        </div>
        <div class="form-row"><button class="btn primary" onclick="openBonus(viewMonthDate)">🎁 Add incentive or bonus</button></div>
      </div>

      <div class="card">
        <div class="card-title">Net Worth Snapshot</div>''')

# insights / coach: this month's income includes them
one('monthIncome:Number(month.income||0),', 'monthIncome:Number(month.income||0)+(month.extras||[]).reduce((s,x)=>s+Number(x.amt||0),0),')

# Excel export
one('''      (w.bills||[]).forEach(x=>rows.push([x.due||m[1], "Bill", x.paid?"Paid":"Unpaid", x.name||"", -Number(x.amt||0), "Weekly bills"]));
    }''', '''      (w.bills||[]).forEach(x=>rows.push([x.due||m[1], "Bill", x.paid?"Paid":"Unpaid", x.name||"", -Number(x.amt||0), "Weekly bills"]));
      continue;
    }
    m = /^monthly_(\\d{4}-\\d{2})$/.exec(k);
    if(m){
      (getJSON(k, {}).extras||[]).forEach(x=>rows.push([x.date||m[1]+"-01", "Income", bonusKind(x.kind).n, x.note||"", Number(x.amt||0), "Incentive / bonus"]));
    }''')

JS = r'''
/* ========== PAY SPLIT (50/30/20 by default; can be turned off or changed) ========== */
const SPLIT_DEFAULT = [
  {e:"🏠", n:"Needs", d:"Rent, food, bills, transport", p:50},
  {e:"🎬", n:"Wants", d:"Entertainment, dining, shopping", p:30},
  {e:"💰", n:"Savings", d:"Goals, emergency, investments", p:20}
];
const SPLIT_PRESETS = [
  {label:"50 / 30 / 20", parts:SPLIT_DEFAULT},
  {label:"70 / 20 / 10", parts:[{e:"🏠",n:"Needs",d:"Rent, food, bills, transport",p:70},{e:"💰",n:"Savings",d:"Goals, emergency, investments",p:20},{e:"🎬",n:"Wants",d:"Entertainment, dining, shopping",p:10}]},
  {label:"60 / 20 / 20", parts:[{e:"🏠",n:"Needs",d:"Rent, food, bills, transport",p:60},{e:"🎬",n:"Wants",d:"Entertainment, dining, shopping",p:20},{e:"💰",n:"Savings",d:"Goals, emergency, investments",p:20}]},
  {label:"With EMI", parts:[{e:"🏠",n:"Needs",d:"Rent, food, bills, transport",p:45},{e:"🏦",n:"EMI & loans",d:"Loan and card payments",p:20},{e:"🎬",n:"Wants",d:"Entertainment, dining, shopping",p:15},{e:"💰",n:"Savings",d:"Goals, emergency, investments",p:20}]},
  {label:"Save first 80 / 20", parts:[{e:"💰",n:"Save first",d:"Moved out on payday",p:20},{e:"🛒",n:"Spend",d:"Everything else",p:80}]}
];
function getSplit(){
  const s = getJSON("split_rule", null);
  const ok = s && Array.isArray(s.parts) && s.parts.length && Math.round(s.parts.reduce((a,x)=>a+Number(x.p||0),0))===100;
  return { on: !s || s.on !== false, parts: ok ? s.parts : SPLIT_DEFAULT };
}
function splitSummary(parts){ return parts.map(x=>`${x.p}% ${String(x.n).toLowerCase()}`).join(" · "); }
function splitRowsHTML(amt){
  const s = getSplit();
  if(!s.on) return `<div class="split-off">The split is off. Turn it on to see how to divide this money.</div>`;
  let left = Math.round(amt);
  const cls = ["","amber","violet",""];
  return s.parts.map((x,i)=>{
    const v = i===s.parts.length-1 ? left : Math.round(amt*Number(x.p)/100);
    left -= v;
    return `<div class="alloc-row ${cls[i%cls.length]}">
      <div class="left"><div class="nm">${escapeHtml(x.e||"•")} ${escapeHtml(x.n)} (${x.p}%)</div>${x.d?`<div class="desc">${escapeHtml(x.d)}</div>`:''}</div>
      <div class="val">${fmt(v)}</div>
    </div>`;
  }).join("");
}
function paintSplitHead(){
  const s = getSplit();
  const on = document.getElementById("splitOn"); if(on) on.checked = s.on;
  const sub = document.getElementById("splitHeadS"); if(sub) sub.textContent = s.on ? splitSummary(s.parts) : "Off";
}
function setSplitOn(v){
  const s = getSplit();
  setJSON("split_rule", {on: !!v, parts: s.parts});
  refreshSplitViews();
}
function refreshSplitViews(){
  if($("#paydayModal").classList.contains("open")) updatePayday();
  if($("#bonusModal").classList.contains("open")) updateBonus();
}
let SPLIT_EDIT = [];
function openSplit(){
  SPLIT_EDIT = getSplit().parts.map(x=>({...x}));
  $("#spPresets").innerHTML = SPLIT_PRESETS.map((p,i)=>`<button type="button" onclick="splitPreset(${i})">${p.label}</button>`).join("");
  paintSplitRows();
  $("#splitModal").classList.add("open");
}
function closeSplit(){ $("#splitModal").classList.remove("open"); }
function splitPreset(i){ SPLIT_EDIT = SPLIT_PRESETS[i].parts.map(x=>({...x})); paintSplitRows(); }
function splitAddRow(){ if(SPLIT_EDIT.length>=6) return; SPLIT_EDIT.push({e:"📌", n:"", d:"", p:0}); paintSplitRows(); const r = $$("#spRows .sp-n"); if(r.length) r[r.length-1].focus(); }
function splitDelRow(i){ if(SPLIT_EDIT.length<=1) return; SPLIT_EDIT.splice(i,1); paintSplitRows(); }
function splitSet(i, k, v){ SPLIT_EDIT[i][k] = k==="p" ? Math.max(0, Math.round(Number(v)||0)) : v; if(k==="p") paintSplitTotal(); }
function paintSplitRows(){
  $("#spRows").innerHTML = SPLIT_EDIT.map((x,i)=>`<div class="sp-row">
      <input class="sp-e" value="${escapeAttr(x.e||"")}" maxlength="4" aria-label="Emoji" oninput="splitSet(${i},'e',this.value)">
      <input class="sp-n" value="${escapeAttr(x.n||"")}" placeholder="e.g. Family" aria-label="Name" oninput="splitSet(${i},'n',this.value)">
      <div class="sp-pct"><input type="number" inputmode="numeric" min="0" max="100" value="${x.p}" aria-label="Percent" oninput="splitSet(${i},'p',this.value)"></div>
      <button class="x-btn" onclick="splitDelRow(${i})" ${SPLIT_EDIT.length<=1?'disabled':''} aria-label="Remove">✕</button>
    </div>`).join("");
  $("#spAdd").style.display = SPLIT_EDIT.length>=6 ? "none" : "";
  paintSplitTotal();
}
function paintSplitTotal(){
  const tot = SPLIT_EDIT.reduce((s,x)=>s+Number(x.p||0),0);
  const el = $("#spTotal");
  el.className = "sp-total " + (tot===100 ? "ok" : "bad");
  el.textContent = tot===100 ? "Total 100% ✓" : `Total ${tot}%: ${tot<100 ? "add " + (100-tot) : "take away " + (tot-100)}% to make it 100%`;
  $("#spSave").disabled = tot!==100;
}
function saveSplit(){
  const tot = SPLIT_EDIT.reduce((s,x)=>s+Number(x.p||0),0);
  if(tot!==100) return;
  const parts = SPLIT_EDIT.map((x,i)=>({e:String(x.e||"").trim() || "•", n:String(x.n||"").trim() || ("Part "+(i+1)), d:x.d||"", p:Number(x.p)}));
  setJSON("split_rule", {on:true, parts});
  closeSplit();
  refreshSplitViews();
}

/* ========== INCENTIVES & BONUS ========== */
const BONUS_KINDS = [
  {v:"incentive", e:"🎯", n:"Incentive"},
  {v:"bonus", e:"🎁", n:"Bonus"},
  {v:"overtime", e:"⏱️", n:"Overtime"},
  {v:"commission", e:"🤝", n:"Commission"},
  {v:"gift", e:"🧧", n:"Gift / cash"},
  {v:"other", e:"✨", n:"Other"}
];
const bonusKind = v => BONUS_KINDS.find(k=>k.v===v) || BONUS_KINDS[BONUS_KINDS.length-1];
let bonusPick = "incentive";
function openBonus(forMonth){
  const now = new Date();
  let d = now;
  if(forMonth instanceof Date && monthKey(forMonth)!==monthKey(now)) d = new Date(forMonth.getFullYear(), forMonth.getMonth(), 1);
  $("#bonusAmt").value = ""; $("#bonusNote").value = ""; $("#bonusDate").value = ymd(d); $("#bonusErr").textContent = "";
  paintBonusKinds();
  updateBonus();
  $("#bonusModal").classList.add("open");
  if(window.matchMedia("(hover:hover)").matches) $("#bonusAmt").focus();
}
function closeBonus(){ $("#bonusModal").classList.remove("open"); }
function paintBonusKinds(){
  $("#bonusKinds").innerHTML = BONUS_KINDS.map(k=>`<button type="button" class="${k.v===bonusPick?'sel':''}" onclick="bonusPick='${k.v}';paintBonusKinds()">${k.e} ${k.n}</button>`).join("");
}
function updateBonus(){
  const amt = Number($("#bonusAmt").value||0);
  const s = getSplit();
  $("#bonusSplitWrap").innerHTML = `<div class="split-head">
      <div class="t">How to use it<small>${s.on ? escapeHtml(splitSummary(s.parts)) : "Split is off"}</small></div>
      <button class="link-mini" onclick="openSplit()">Customize</button>
      <label class="sw" title="Turn the split on or off"><input type="checkbox" ${s.on?'checked':''} onchange="setSplitOn(this.checked)" aria-label="Split it"><span></span></label>
    </div>` + (amt>0 || !s.on ? splitRowsHTML(amt) : "");
}
function saveBonus(){
  const amt = Number($("#bonusAmt").value||0);
  if(!(amt>0)){ $("#bonusErr").textContent = "Type the amount you got."; $("#bonusAmt").focus(); return; }
  const day = dateFromYmd($("#bonusDate").value) || new Date();
  const data = monthlyData(day);
  data.extras = data.extras || [];
  data.extras.push({amt, kind:bonusPick, note:$("#bonusNote").value.trim(), date:ymd(day)});
  saveMonthly(day, data);
  closeBonus();
  if(currentTab==="monthly"){ viewMonthDate = day; renderMonthly(); }
  else if(currentTab==="insights" || currentTab==="coach") switchToTab(currentTab);
}
function delExtra(i){
  const data = monthlyData(viewMonthDate);
  (data.extras||[]).splice(i,1);
  saveMonthly(viewMonthDate, data);
  renderMonthly();
}
function editExtra(i){
  const data = monthlyData(viewMonthDate);
  const x = (data.extras||[])[i];
  if(!x) return;
  const was = x.date || ymd(new Date(viewMonthDate.getFullYear(), viewMonthDate.getMonth(), 1));
  openEdit({ title:"Edit incentive or bonus", item:{...x, date:was}, fields:[
      {k:"kind", label:"What is it?", type:"select", opts:optList(BONUS_KINDS)},
      {k:"amt", label:`Amount (${csym()})`, type:"number"},
      {k:"note", label:"Note (optional)"},
      {k:"date", label:"Date", type:"date"}
    ],
    save(v){
      const d = monthlyData(viewMonthDate);
      if(!d.extras || !d.extras[i]) return;
      const to = dateFromYmd(v.date) || dateFromYmd(was);
      const upd = {...d.extras[i], ...v, date: ymd(to)};
      if(monthKey(to)!==monthKey(viewMonthDate)){
        d.extras.splice(i,1); saveMonthly(viewMonthDate, d);
        const t2 = monthlyData(to); (t2.extras || (t2.extras = [])).push(upd); saveMonthly(to, t2);
        viewMonthDate = to;
      } else { d.extras[i] = upd; saveMonthly(viewMonthDate, d); }
      renderMonthly();
    }
  });
}
'''
one("function deleteSpend(i){", JS.lstrip("\n") + "function deleteSpend(i){")

s = s[:m.start(2)] + json.dumps(t, ensure_ascii=False).replace("</", "<\\u002f") + s[m.end(2):]
open(SRC, "w", encoding="utf8").write(s)
print("bonus + split added to", SRC)
