const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'masroofy_data_v1';
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const formatDate = (s) => { if(!s) return 'بدون تاريخ'; const [y,m,d]=s.split('-'); return `${d}/${m}/${y}`; };
const money = n => Number(n).toLocaleString('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2});
let data = {expenses:[], pending:[]};
try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); if(saved && Array.isArray(saved.expenses) && Array.isArray(saved.pending)) data=saved; } catch(e) {}
function persist(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); render(); }
function toast(message){ const el=$('toast'); el.textContent=message; el.classList.add('show'); setTimeout(()=>el.classList.remove('show'),2200); }
function render(){
  const today=todayISO(), month=today.slice(0,7);
  const todaySum=data.expenses.filter(x=>x.date===today).reduce((s,x)=>s+x.amount,0);
  const monthExpenses=data.expenses.filter(x=>x.date.startsWith(month));
  const monthSum=monthExpenses.reduce((s,x)=>s+x.amount,0);
  $('todayTotal').innerHTML=`${money(todaySum)} <small>ج.م</small>`;
  $('monthTotal').innerHTML=`${money(monthSum)} <small>ج.م</small>`;
  $('expenseCount').textContent=monthExpenses.length;
  const openCount=data.pending.filter(x=>!x.done).length;
  $('pendingCount').textContent=openCount; $('pendingBadge').textContent=openCount;
  renderExpenses(); renderPending();
}
function renderExpenses(){
  const query=$('searchExpense').value.trim().toLowerCase(), date=$('filterDate').value;
  const items=[...data.expenses].filter(x=>(!date||x.date===date)&&(!query||(x.title+' '+x.category+' '+(x.note||'')).toLowerCase().includes(query))).sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
  $('expenseRows').innerHTML=items.map(x=>`<tr><td>${escapeHTML(x.title)}${x.note?`<div style="font-size:9px;color:#9aa3b3;font-weight:400;margin-top:3px">${escapeHTML(x.note)}</div>`:''}</td><td><span class="category-tag">${escapeHTML(x.category)}</span></td><td>${formatDate(x.date)}</td><td class="amount">${money(x.amount)} ج.م</td><td><div class="row-actions"><button class="icon-button delete" title="حذف المصروف" data-delete-expense="${x.id}">×</button></div></td></tr>`).join('');
  $('emptyExpenses').classList.toggle('show',items.length===0);
  $('expenseResultCount').textContent=`${items.length} مصروف`;
}
function renderPending(){
  const list=$('pendingList');
  list.innerHTML=[...data.pending].sort((a,b)=>Number(a.done)-Number(b.done)||(a.due||'').localeCompare(b.due||'')).map(x=>`<div class="pending-item ${x.done?'done':''}"><input type="checkbox" aria-label="تحديد كمكتمل" data-toggle-pending="${x.id}" ${x.done?'checked':''}><div class="pending-info"><b>${escapeHTML(x.title)}</b><small>${x.due?`موعد التذكير: ${formatDate(x.due)}`:'بدون موعد محدد'}</small></div><button class="pending-delete" title="حذف" data-delete-pending="${x.id}">×</button></div>`).join('');
  $('emptyPending').style.display=data.pending.length?'none':'block';
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const dialog=$('expenseDialog');
function openDialog(){ $('expenseDate').value=todayISO(); $('expenseForm').reset(); $('expenseDate').value=todayISO(); dialog.showModal(); }
$('openExpense').addEventListener('click',openDialog);
$('closeExpense').addEventListener('click',()=>dialog.close());
$('cancelExpense').addEventListener('click',()=>dialog.close());
$('expenseForm').addEventListener('submit',e=>{
  e.preventDefault();
  const title=$('expenseTitle').value.trim(), amount=Number($('expenseAmount').value), date=$('expenseDate').value;
  if(!title||!date||!Number.isFinite(amount)||amount<=0){toast('يرجى إدخال بيانات صحيحة');return;}
  data.expenses.push({id:Date.now(),title,amount,date,category:$('expenseCategory').value,note:$('expenseNote').value.trim()});
  persist(); dialog.close(); toast('تم حفظ المصروف بنجاح');
});
$('pendingForm').addEventListener('submit',e=>{
  e.preventDefault(); const title=$('pendingTitle').value.trim(); if(!title)return;
  data.pending.push({id:Date.now(),title,due:$('pendingDue').value,done:false});
  $('pendingForm').reset(); persist(); toast('تمت إضافة التذكير');
});
document.addEventListener('click',e=>{
  const delExpense=e.target.closest('[data-delete-expense]');
  const delPending=e.target.closest('[data-delete-pending]');
  if(delExpense){const id=Number(delExpense.dataset.deleteExpense);if(confirm('هل تريد حذف هذا المصروف؟')){data.expenses=data.expenses.filter(x=>x.id!==id);persist();toast('تم حذف المصروف');}}
  if(delPending){const id=Number(delPending.dataset.deletePending);data.pending=data.pending.filter(x=>x.id!==id);persist();toast('تم حذف المعلّق');}
});
document.addEventListener('change',e=>{
  if(e.target.matches('[data-toggle-pending]')){const item=data.pending.find(x=>x.id===Number(e.target.dataset.togglePending));if(item){item.done=e.target.checked;persist();toast(item.done?'تم إنجاز المعلّق':'أعيد المعلّق إلى القائمة');}}
});
$('searchExpense').addEventListener('input',renderExpenses);
$('filterDate').addEventListener('change',renderExpenses);
$('clearFilter').addEventListener('click',()=>{$('filterDate').value='';$('searchExpense').value='';renderExpenses();});
$('todayDate').textContent=new Intl.DateTimeFormat('ar-EG',{weekday:'long',year:'numeric',month:'long',day:'numeric'}).format(new Date());
render();
