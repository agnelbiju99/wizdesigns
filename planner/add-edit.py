# One-off change to the AI Money Coach Planner (money-planner-app-*.html): an edit button on entries you've
# already added. Daily tab: Spending Log and Today's Income (name, amount, category, and the day, to move an
# entry logged on the wrong day). Weekly tab: Income & Expenses and Bills Due.
# Run from the repo root, then rebuild My Planner:  python3 planner/add-edit.py && python3 planner/build.py && python3 pwa/build.py
import json, re

SRC = "money-planner-app-ff302d7d542a.html"
s = open(SRC, encoding="utf8").read()
m = re.search(r'(<script type="__bundler/template">)(.*?)(</script>)', s, re.S)
t = json.loads(m.group(2))
if "function openEdit(" in t:
    raise SystemExit("already added")

def one(old, new):
    global t
    assert t.count(old) == 1, (old, t.count(old))
    t = t.replace(old, new)

ED = lambda call: f'<button class="x-btn ed-btn" onclick="{call}" title="Edit" aria-label="Edit">✎</button>'

# ---- buttons ----
one('<button class="x-btn" onclick="deleteSpend(${i})">✕</button>', ED("editSpend(${i})") + '\n                <button class="x-btn" onclick="deleteSpend(${i})">✕</button>')
one('<button class="x-btn" onclick="deleteEarn(${i})">✕</button>', ED("editEarn(${i})") + '\n                <button class="x-btn" onclick="deleteEarn(${i})">✕</button>')
one('<td><button class="x-btn" onclick="delIE(${i})">✕</button></td>', '<td class="row-btns">' + ED("editIE(${i})") + '<button class="x-btn" onclick="delIE(${i})">✕</button></td>')
one('<button class="x-btn" onclick="delBill(${i})">✕</button>', ED("editBill(${i})") + '\n                <button class="x-btn" onclick="delBill(${i})">✕</button>')

# ---- styles ----
one('.x-btn:hover{background:var(--coral-light);color:var(--coral)}',
    '.x-btn:hover{background:var(--coral-light);color:var(--coral)}\n'
    '.x-btn.ed-btn{font-size:14px}\n'
    '.x-btn.ed-btn:hover{background:var(--accent-light);color:var(--accent2)}\n'
    '.tbl td.row-btns{white-space:nowrap;text-align:right}\n'
    '.edit-f label{display:block;font-size:12px;font-weight:600;color:var(--muted);margin:12px 0 6px}\n'
    '.edit-f label:first-child{margin-top:0}\n'
    '.edit-f input,.edit-f select{width:100%}\n'
    '.edit-err{color:var(--coral);font-size:12.5px;margin-top:10px;min-height:1em}')

# ---- the pop-up ----
one('<!-- Clear Modal -->', '''<!-- Edit Entry Modal -->
<div class="modal-bg" id="editModal">
  <div class="modal">
    <h3 id="editTitle">✎ Edit</h3>
    <p class="subtitle" id="editSub">Change it and tap Save</p>
    <div class="edit-f" id="editBody"></div>
    <div class="edit-err" id="editErr"></div>
    <div class="modal-btn-row">
      <button class="btn ghost" onclick="closeEdit()">Cancel</button>
      <button class="btn primary" onclick="saveEdit()">Save changes</button>
    </div>
  </div>
</div>

<!-- Clear Modal -->''')

# ---- logic ----
JS = r'''
/* ========== EDIT AN ENTRY ==========
   One pop-up for every list: fields come from the entry, Save writes them back. Daily entries can also be
   moved to another day (picked the wrong date when logging). */
let EDIT = null;
const dateFromYmd = v => { const p = String(v||"").split("-").map(Number); return p.length===3 && p[0] ? new Date(p[0], p[1]-1, p[2]) : null; };
function optList(list){ return list.map(o=>({v:o.v, n:`${o.e} ${o.n}`})); }
function openEdit(cfg){
  EDIT = cfg;
  $("#editTitle").textContent = "✎ " + cfg.title;
  $("#editSub").textContent = cfg.sub || "Change it and tap Save";
  $("#editErr").textContent = "";
  $("#editBody").innerHTML = cfg.fields.map(f=>{
    const v = cfg.item[f.k] == null ? "" : cfg.item[f.k];
    const id = "ef_"+f.k;
    if(f.type==="select"){
      const has = f.opts.some(o=>o.v===v);
      return `<label for="${id}">${f.label}</label><select id="${id}">${f.opts.map((o,i)=>`<option value="${escapeAttr(o.v)}" ${(has?o.v===v:i===(f.dflt||0))?'selected':''}>${escapeHtml(o.n)}</option>`).join("")}</select>`;
    }
    const extra = f.type==="number" ? ' inputmode="decimal" step="any" min="0"' : "";
    return `<label for="${id}">${f.label}</label><input id="${id}" type="${f.type||'text'}" value="${escapeAttr(String(v))}"${extra}>`;
  }).join("");
  $$("#editBody input").forEach(el=>el.addEventListener("keydown", e=>{ if(e.key==="Enter"){ e.preventDefault(); saveEdit(); } }));
  $("#editModal").classList.add("open");
  const first = $("#editBody input, #editBody select");
  if(first && window.matchMedia("(hover:hover)").matches) first.focus();
}
function closeEdit(){ $("#editModal").classList.remove("open"); EDIT = null; }
function saveEdit(){
  if(!EDIT) return;
  const v = {};
  for(const f of EDIT.fields){
    const el = document.getElementById("ef_"+f.k);
    let x = el.value;
    if(f.type==="number"){
      x = Number(x);
      if(!(x > 0)){ $("#editErr").textContent = "Type an amount more than 0."; el.focus(); return; }
    } else if(f.type!=="select"){
      x = x.trim();
      if(f.req && !x){ $("#editErr").textContent = f.label + " can't be empty."; el.focus(); return; }
    }
    v[f.k] = x;
  }
  const cfg = EDIT;
  closeEdit();
  cfg.save(v);
}
/* daily lists (spends, earns): save in place, or move to the day picked */
function editDailyEntry(list, i, title, fields){
  const data = dailyData(viewDate);
  const item = (data[list]||[])[i];
  if(!item) return;
  const day = ymd(viewDate);
  openEdit({ title, item: {...item, day}, fields: fields.concat([{k:"day", label:"Day", type:"date"}]),
    save(v){
      const d = dailyData(viewDate);
      const arr = d[list] || (d[list] = []);
      if(!arr[i]) return;
      const {day: newDay, ...rest} = v;
      const upd = {...arr[i], ...rest};
      const to = dateFromYmd(newDay);
      if(to && newDay !== day){
        arr.splice(i,1); saveDaily(viewDate, d);
        const t2 = dailyData(to); (t2[list] || (t2[list] = [])).push(upd); saveDaily(to, t2);
        viewDate = to;
      } else {
        arr[i] = upd; saveDaily(viewDate, d);
      }
      renderDaily();
    }
  });
}
function editSpend(i){
  editDailyEntry("spends", i, "Edit spend", [
    {k:"name", label:"What you spent on", req:true},
    {k:"amt", label:`Amount (${csym()})`, type:"number"},
    {k:"cat", label:"Category", type:"select", opts:optList(CATEGORIES), dflt:5}
  ]);
}
function editEarn(i){
  editDailyEntry("earns", i, "Edit income", [
    {k:"name", label:"Description", req:true},
    {k:"amt", label:`Amount (${csym()})`, type:"number"},
    {k:"src", label:"Source", type:"select", opts:optList(INCOME_SRC), dflt:INCOME_SRC.length-1}
  ]);
}
function editWeeklyEntry(list, i, title, fields){
  const item = (weeklyData(viewWeekDate)[list]||[])[i];
  if(!item) return;
  openEdit({ title, item, fields, save(v){
    const d = weeklyData(viewWeekDate);
    if(!d[list] || !d[list][i]) return;
    d[list][i] = {...d[list][i], ...v};
    saveWeekly(viewWeekDate, d);
    renderWeekly();
  }});
}
function editIE(i){
  editWeeklyEntry("ie", i, "Edit entry", [
    {k:"desc", label:"Description", req:true},
    {k:"type", label:"Type", type:"select", opts:[{v:"income", n:"Income"},{v:"expense", n:"Expense"}]},
    {k:"amt", label:`Amount (${csym()})`, type:"number"}
  ]);
}
function editBill(i){
  editWeeklyEntry("bills", i, "Edit bill", [
    {k:"name", label:"Bill name", req:true},
    {k:"amt", label:`Amount (${csym()})`, type:"number"},
    {k:"due", label:"Due date", type:"date"}
  ]);
}
'''
one("function deleteSpend(i){", JS.lstrip("\n") + "function deleteSpend(i){")

s = s[:m.start(2)] + json.dumps(t, ensure_ascii=False).replace("</", "<\\u002f") + s[m.end(2):]
open(SRC, "w", encoding="utf8").write(s)
print("edit added to", SRC)
