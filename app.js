const $=id=>document.getElementById(id);
const KEY='imran-finance-local-v1',LOAN_KEY='imran-finance-loans-v1',GOAL_KEY='imran-finance-goals-v1';
const EXTRA_KEY='imran-finance-extras-v1';
let extras={accounts:[{id:'cash',name:'নগদ',opening:0},{id:'bkash',name:'বিকাশ',opening:0},{id:'prizebond',name:'প্রাইজ বন্ড',opening:0},{id:'other',name:'অন্যান্য',opening:0}],budgets:[],recurring:[],drafts:[],audit:[],transfers:[],privacy:false,theme:'default'};
function logAction(action,detail){extras.audit.unshift({date:today(),time:new Date().toLocaleTimeString('bn-BD'),action,detail});extras.audit=extras.audit.slice(0,80);persistExtras();}
function persistExtras(){localStorage.setItem(EXTRA_KEY,JSON.stringify(extras));renderExtras();}
function safeText(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function accountBalance(id){const a=extras.accounts.find(x=>x.id===id);if(!a)return 0;let n=Number(a.opening)||0;for(const r of records)if((r.account||'cash')===id)n+=(r.type==='income'?1:-1)*Number(r.amount||0);for(const t of extras.transfers){if(t.from===id)n-=t.amount;if(t.to===id)n+=t.amount}return n;}
function renderAccountBalances(){
 const host=$('accountBalanceCards');if(!host)return;
 host.replaceChildren();
 const select=$('balanceAccount'),selected=select.value;
 select.replaceChildren();
 for(const a of extras.accounts){
  const amount=accountBalance(a.id);
  const card=document.createElement('article');card.className='account-balance-card';
  const name=document.createElement('strong');name.textContent=a.name;
  const value=document.createElement('b');value.textContent=money(amount);
  card.append(name,value);host.append(card);
  const option=document.createElement('option');option.value=a.id;option.textContent=a.name;select.append(option);
 }
 if(extras.accounts.some(a=>a.id===selected))select.value=selected;
 const entry=$('entryAccount');if(entry){const oldEntry=entry.value;entry.replaceChildren();for(const a of extras.accounts){const option=document.createElement('option');option.value=a.id;option.textContent=a.name;entry.append(option)}if(extras.accounts.some(a=>a.id===oldEntry))entry.value=oldEntry;}
 const total=extras.accounts.reduce((sum,a)=>sum+accountBalance(a.id),0);
 $('accountGrandTotal').textContent=money(total);
}
$('accountBalanceForm')?.addEventListener('submit',e=>{
 e.preventDefault();
 const id=$('balanceAccount').value,amount=Number($('balanceAmount').value);
 const account=extras.accounts.find(a=>a.id===id);
 if(!account||!Number.isFinite(amount)||amount<=0){$('accountBalanceMessage').textContent='সঠিক টাকার পরিমাণ লিখো।';return}
 const entry={id:makeId(),type:'income',amount,date:today(),note:'টাকার অবস্থান যোগ · '+account.name,account:id,receipt:'',source:'money-location'};
 try{
  records.unshift(entry);
  save();
  logAction('টাকার অবস্থানে টাকা যোগ',account.name+' · '+money(amount));
  $('balanceAmount').value='';
  $('accountBalanceMessage').textContent=account.name+'-এ '+money(amount)+' যোগ হয়েছে। মোট আয়, হিস্ট্রি ও ব্যালেন্স আপডেট হয়েছে।';
 }catch(error){
  records=records.filter(r=>r.id!==entry.id);
  $('accountBalanceMessage').textContent='সংরক্ষণ করা যায়নি। আবার চেষ্টা করো।';
 }
});
function renderExtras(){
 renderAccountBalances();
 const accountList=$('accountList');if(!accountList)return;accountList.replaceChildren();const entry=$('entryAccount');if(entry){const old=entry.value;entry.replaceChildren();for(const ac of extras.accounts){const op=document.createElement('option');op.value=ac.id;op.textContent=ac.name;entry.append(op)}if(extras.accounts.some(ac=>ac.id===old))entry.value=old;}for(const a of extras.accounts){const p=document.createElement('p');p.className='tool-line';p.textContent=a.name+' · '+money(accountBalance(a.id));accountList.append(p)}
 for(const id of ['transferFrom','transferTo']){const s=$(id),old=s.value;s.replaceChildren();for(const a of extras.accounts){const o=document.createElement('option');o.value=a.id;o.textContent=a.name;s.append(o)}if(extras.accounts.some(a=>a.id===old))s.value=old}
 const bl=$('budgetList');bl.replaceChildren();for(const b of extras.budgets){const used=records.filter(r=>r.type==='expense'&&(r.note||'').toLowerCase().includes(b.name.toLowerCase())&&(r.date||'').startsWith(today().slice(0,7))).reduce((n,r)=>n+Number(r.amount||0),0);const p=document.createElement('p');p.className='tool-line';p.textContent=b.name+' · '+money(used)+' / '+money(b.amount)+(used>b.amount?' · সীমা ছাড়িয়েছে':'');bl.append(p)}
 const rl=$('recurringList');rl.replaceChildren();for(const r of extras.recurring){const p=document.createElement('p');p.className='tool-line';p.textContent=(r.type==='income'?'আয়':'ব্যয়')+' · '+r.name+' · '+money(r.amount)+' · '+(r.frequency==='monthly'?'মাসিক':'সাপ্তাহিক');const b=document.createElement('button');b.textContent='এখন যোগ';b.onclick=()=>{records.unshift({id:makeId(),type:r.type,amount:r.amount,date:today(),note:r.name,account:'cash'});save();logAction('নিয়মিত হিসাব যোগ',r.name);};p.append(' ',b);rl.append(p)}
 const dl=$('draftList');dl.replaceChildren();for(const d of extras.drafts){const p=document.createElement('p');p.className='tool-line';p.textContent=d.text+' · '+money(d.amount);const b=document.createElement('button');b.textContent='হিসাবে যোগ';b.onclick=()=>{$('note').value=d.text;$('amount').value=d.amount||'';$('type').value='expense';location.hash='#add-entry';};const x=document.createElement('button');x.textContent='মুছুন';x.onclick=()=>{extras.drafts=extras.drafts.filter(v=>v.id!==d.id);persistExtras()};p.append(' ',b,' ',x);dl.append(p)}
 const month=$('calendarMonth').value||today().slice(0,7);const cl=$('calendarList');cl.replaceChildren();records.filter(r=>(r.date||'').startsWith(month)).sort((a,b)=>a.date.localeCompare(b.date)).forEach(r=>{const p=document.createElement('p');p.className='tool-line';p.textContent=r.date+' · '+(r.type==='income'?'আয়':'ব্যয়')+' · '+money(r.amount)+' · '+(r.note||'—');cl.append(p)});
 const fav=$('favoriteList');fav.replaceChildren();records.filter(r=>r.favorite).forEach(r=>{const p=document.createElement('p');p.className='tool-line';p.textContent=(r.note||'বিবরণ নেই')+' · '+money(r.amount);fav.append(p)});if(!fav.children.length){const p=document.createElement('p');p.className='muted';p.textContent='এখনো কোনো হিসাব গুরুত্বপূর্ণ হিসেবে চিহ্নিত করা হয়নি।';fav.append(p)}
 const al=$('auditList');al.replaceChildren();extras.audit.slice(0,12).forEach(a=>{const p=document.createElement('p');p.className='tool-line';p.textContent=a.date+' '+a.time+' · '+a.action+' · '+a.detail;al.append(p)});
 const wl=$('warningList');wl.replaceChildren();const seen=new Set();for(const r of records){const k=[r.date,r.type,r.amount,(r.note||'').trim().toLowerCase()].join('|');if(seen.has(k)){const p=document.createElement('p');p.className='warning-line';p.textContent='সম্ভাব্য ডুপ্লিকেট: '+(r.note||'বিবরণ নেই')+' · '+r.date+' · '+money(r.amount);wl.append(p)}seen.add(k)}for(const b of extras.budgets){const used=records.filter(r=>r.type==='expense'&&(r.note||'').toLowerCase().includes(b.name.toLowerCase())&&(r.date||'').startsWith(today().slice(0,7))).reduce((n,r)=>n+Number(r.amount||0),0);if(used>b.amount){const p=document.createElement('p');p.className='warning-line';p.textContent=b.name+' বাজেট '+money(used-b.amount)+' বেশি হয়েছে।';wl.append(p)}}
 document.body.dataset.theme=extras.theme||'default';$('themeSelect').value=extras.theme||'default';$('privacyBtn').textContent=extras.privacy?'টাকা দেখাও':'টাকা লুকাও';document.body.classList.toggle('privacy-mode',!!extras.privacy);
}

let records=[],loans=[],goals=[];
const money=n=>'৳'+new Intl.NumberFormat('bn-BD',{minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(n)||0);
const bn=n=>new Intl.NumberFormat('bn-BD').format(n);
const today=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const makeId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2);
function read(key){try{const v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v:[]}catch{return []}}
function load(){records=read(KEY);loans=read(LOAN_KEY);goals=read(GOAL_KEY);try{const x=JSON.parse(localStorage.getItem(EXTRA_KEY)||'null');if(x&&typeof x==='object')extras={...extras,...x};if(!Array.isArray(extras.accounts))extras.accounts=[];const defaults=[{id:'cash',name:'নগদ',opening:0},{id:'bkash',name:'বিকাশ',opening:0},{id:'prizebond',name:'প্রাইজ বন্ড',opening:0},{id:'other',name:'অন্যান্য',opening:0}];for(const d of defaults)if(!extras.accounts.some(a=>a.id===d.id))extras.accounts.push(d);
 if(!extras.moneyLocationOpeningMigrated){
  let migrated=false;
  for(const account of extras.accounts){
   const opening=Number(account.opening)||0;
   if(opening!==0){
    records.unshift({id:makeId(),type:opening>0?'income':'expense',amount:Math.abs(opening),date:today(),note:'আগের টাকার অবস্থান · '+account.name,account:account.id,receipt:'',source:'money-location-migration'});
    account.opening=0;migrated=true;
   }
  }
  extras.moneyLocationOpeningMigrated=true;
  if(migrated)localStorage.setItem(KEY,JSON.stringify(records));
  localStorage.setItem(EXTRA_KEY,JSON.stringify(extras));
 }
 }catch{}render();renderLoans();renderGoals();renderReminders();renderMonthly();renderExtras()}
function save(){localStorage.setItem(KEY,JSON.stringify(records));render();renderMonthly();if(typeof renderExtras==='function')renderExtras();if(typeof renderAccountBalances==='function')renderAccountBalances()}
function saveLoans(){localStorage.setItem(LOAN_KEY,JSON.stringify(loans));renderLoans();renderReminders();renderMonthly()}
function saveGoals(){localStorage.setItem(GOAL_KEY,JSON.stringify(goals));renderGoals()}
$('date').value=today();$('loanDate').value=today();$('repaymentDate').value=today();$('reportMonth').value=today().slice(0,7);if($('receiptDate'))$('receiptDate').value=today();
$('transactionForm').addEventListener('submit',async e=>{e.preventDefault();const amount=Number($('amount').value);if(!Number.isFinite(amount)||amount<=0){$('transactionMessage').textContent='সঠিক টাকার পরিমাণ লিখো।';return}const duplicate=records.some(r=>r.type===$('type').value&&Number(r.amount)===amount&&r.date===$('date').value&&(r.note||'').trim()===$('note').value.trim());if(duplicate&&!confirm('একই ধরনের একই টাকা ও বিবরণে হিসাব আছে। তবুও যোগ করবে?'))return;const file=$('receiptFile').files[0];let receipt='';if(file){if(file.size>900000){$('transactionMessage').textContent='ছবিটি ৯০০ কেবির কম করে দাও।';return}receipt=await fileToData(file)}records.unshift({id:makeId(),type:$('type').value,amount,date:$('date').value,note:$('note').value.trim(),account:$('entryAccount').value||'cash',receipt});try{save();logAction('লেনদেন যোগ',($('note').value||'লেনদেন')+' '+money(amount));$('transactionForm').reset();$('date').value=today();$('transactionMessage').textContent='হিসাব সংরক্ষণ হয়েছে।'}catch{$('transactionMessage').textContent='সংরক্ষণ করা যায়নি।'}});
$('loanForm').addEventListener('submit',e=>{e.preventDefault();const amount=Number($('loanAmount').value);if(!Number.isFinite(amount)||amount<=0)return;$('loanMessage').textContent='';loans.unshift({id:makeId(),type:$('loanType').value,person:$('loanPerson').value.trim(),phone:$('loanPhone').value.trim(),amount,paid:0,date:$('loanDate').value,dueDate:$('loanDueDate').value,note:$('loanNote').value.trim()});try{saveLoans();$('loanForm').reset();$('loanDate').value=today();$('loanMessage').textContent='ধারের হিসাব সংরক্ষণ হয়েছে।'}catch{$('loanMessage').textContent='সংরক্ষণ করা যায়নি।'}});
$('repaymentForm').addEventListener('submit',e=>{e.preventDefault();const loan=loans.find(x=>x.id===$('repaymentLoan').value),amount=Number($('repaymentAmount').value);if(!loan){$('repaymentMessage').textContent='একটি হিসাব বেছে নাও।';return}const due=Number(loan.amount)-Number(loan.paid||0);if(!Number.isFinite(amount)||amount<=0||amount>due){$('repaymentMessage').textContent='পরিশোধের পরিমাণ বাকি টাকার চেয়ে বেশি হতে পারবে না।';return}loan.paid=Number(loan.paid||0)+amount;loan.payments=Array.isArray(loan.payments)?loan.payments:[];loan.payments.push({amount,date:$('repaymentDate').value});try{saveLoans();$('repaymentForm').reset();$('repaymentDate').value=today();$('repaymentMessage').textContent='পরিশোধ সংরক্ষণ হয়েছে।'}catch{$('repaymentMessage').textContent='সংরক্ষণ করা যায়নি।'}});
function render(){const income=records.filter(x=>x.type==='income').reduce((s,x)=>s+Number(x.amount||0),0),expense=records.filter(x=>x.type==='expense').reduce((s,x)=>s+Number(x.amount||0),0);$('incomeTotal').textContent=money(income);$('expenseTotal').textContent=money(expense);$('balanceTotal').textContent=money(extras.accounts.reduce((sum,a)=>sum+accountBalance(a.id),0));$('accountGrandTotal')&&($('accountGrandTotal').textContent=money(extras.accounts.reduce((sum,a)=>sum+accountBalance(a.id),0)));$('recordCount').textContent=bn(records.length)+'টি হিসাব';$('emptyState').classList.toggle('hidden',records.length>0);$('transactionRows').replaceChildren();for(const x of records){const tr=document.createElement('tr');[x.date||'',x.note||'—',x.type==='income'?'আয়':'ব্যয়',money(x.amount)].forEach((v,i)=>{const td=document.createElement('td');td.textContent=v;if(i===2)td.className=x.type;tr.append(td)});const td=document.createElement('td'),fav=document.createElement('button');fav.textContent=x.favorite?'★':'☆';fav.title='গুরুত্বপূর্ণ হিসেবে চিহ্নিত';fav.onclick=()=>{x.favorite=!x.favorite;save();renderExtras()};const b=document.createElement('button');b.className='delete-btn';b.textContent='মুছুন';b.onclick=()=>{if(confirm('এই হিসাবটি মুছে ফেলবে?')){records=records.filter(r=>r.id!==x.id);save();logAction('লেনদেন মুছেছে',x.note||'লেনদেন')}};td.append(fav,b);tr.append(td);$('transactionRows').append(tr)}}
function renderLoans(){const lent=loans.filter(x=>x.type==='lent').reduce((s,x)=>s+Math.max(0,Number(x.amount)-Number(x.paid||0)),0),borrowed=loans.filter(x=>x.type==='borrowed').reduce((s,x)=>s+Math.max(0,Number(x.amount)-Number(x.paid||0)),0);$('lentDue').textContent=money(lent);$('borrowedDue').textContent=money(borrowed);$('loanCount').textContent=bn(loans.length)+'টি হিসাব';$('loanEmpty').classList.toggle('hidden',loans.length>0);$('loanRows').replaceChildren();const select=$('repaymentLoan'),selected=select.value;select.replaceChildren();const ph=document.createElement('option');ph.value='';ph.textContent='হিসাব বেছে নাও';select.append(ph);for(const x of loans){const due=Number(x.amount)-Number(x.paid||0),opt=document.createElement('option');opt.value=x.id;opt.textContent=x.person+' — '+(x.type==='lent'?'ধার দিয়েছ':'ধার নিয়েছ')+' — বাকি '+money(due);if(due<=0)opt.disabled=true;select.append(opt);const tr=document.createElement('tr');[x.person,x.type==='lent'?'আমি দিয়েছি':'আমি নিয়েছি',money(x.amount),money(x.paid),money(due),x.date||''].forEach((v,i)=>{const td=document.createElement('td');td.textContent=v;if(i===4)td.className=due>0?'expense':'income';tr.append(td)});const td=document.createElement('td'),b=document.createElement('button');b.className='delete-btn';b.textContent='মুছুন';b.onclick=()=>{if(confirm('এই ধার হিসাব ও এর পরিশোধের তথ্য মুছে ফেলবে?')){loans=loans.filter(r=>r.id!==x.id);saveLoans()}};td.append(b);tr.append(td);$('loanRows').append(tr)}if(loans.some(x=>x.id===selected&&Number(x.amount)>Number(x.paid||0)))select.value=selected}
$('goalForm').addEventListener('submit',e=>{e.preventDefault();const target=Number($('goalTarget').value),saved=Number($('goalSaved').value);if(!target||target<0||saved<0)return;goals.unshift({id:makeId(),name:$('goalName').value.trim(),target,saved});saveGoals();$('goalForm').reset();$('goalSaved').value='0'});
function renderGoals(){$('goalEmpty').classList.toggle('hidden',goals.length>0);$('goalsList').replaceChildren();for(const g of goals){const wrap=document.createElement('article');wrap.className='goal-card';const head=document.createElement('div');head.className='panel-heading';const name=document.createElement('strong');name.textContent=g.name;const nums=document.createElement('span');nums.textContent=money(g.saved)+' / '+money(g.target);head.append(name,nums);const bar=document.createElement('div');bar.className='progress';const fill=document.createElement('span');fill.style.width=Math.min(100,Math.max(0,Number(g.saved)/Number(g.target)*100))+'%';bar.append(fill);const pct=document.createElement('p');pct.className='muted';pct.textContent=bn(Math.round(Number(g.saved)/Number(g.target)*100))+'% সম্পন্ন · বাকি '+money(Math.max(0,g.target-g.saved));const actions=document.createElement('div');actions.className='goal-actions';const input=document.createElement('input');input.type='number';input.min='0';input.step='0.01';input.placeholder='নতুন মোট জমা';input.setAttribute('aria-label',g.name+'-এর মোট জমা');const update=document.createElement('button');update.textContent='জমা হালনাগাদ';update.onclick=()=>{const v=Number(input.value);if(input.value===''||!Number.isFinite(v)||v<0){alert('সঠিক জমার পরিমাণ লিখো।');return}g.saved=v;saveGoals()};const del=document.createElement('button');del.className='delete-btn';del.textContent='লক্ষ্য মুছুন';del.onclick=()=>{if(confirm('এই সঞ্চয়ের লক্ষ্য মুছে ফেলবে?')){goals=goals.filter(x=>x.id!==g.id);saveGoals()}};actions.append(input,update,del);wrap.append(head,bar,pct,actions);$('goalsList').append(wrap)}}
function renderReminders(){const list=$('reminderList');list.replaceChildren();const active=loans.filter(x=>x.dueDate&&Number(x.amount)>Number(x.paid||0)).sort((a,b)=>a.dueDate.localeCompare(b.dueDate));$('reminderEmpty').classList.toggle('hidden',active.length>0);for(const x of active){const row=document.createElement('article');row.className='reminder-card';const overdue=x.dueDate<today();const title=document.createElement('strong');title.textContent=x.person+' · '+(x.type==='lent'?'পাওনা':'দেনা');const detail=document.createElement('span');detail.textContent='তারিখ: '+x.dueDate+' · বাকি: '+money(x.amount-x.paid);const status=document.createElement('b');status.className=overdue?'expense':'income';status.textContent=overdue?'তারিখ পার হয়েছে':'নির্ধারিত তারিখ';row.append(title,detail,status);list.append(row)}}
function renderMonthly(){
 const month=$('reportMonth').value||today().slice(0,7),year=month.slice(0,4);
 const items=records.filter(x=>(x.date||'').startsWith(month));
 const income=items.filter(x=>x.type==='income').reduce((s,x)=>s+Number(x.amount||0),0);
 const expense=items.filter(x=>x.type==='expense').reduce((s,x)=>s+Number(x.amount||0),0);
 const cards=[['এই মাসের আয়',money(income)],['এই মাসের ব্যয়',money(expense)],['আয়-ব্যয়ের পার্থক্য',money(income-expense)],['হিসাবের সংখ্যা',bn(items.length)+'টি']];
 $('monthlyReport').replaceChildren();
 for(const [k,v] of cards){const card=document.createElement('article');card.className='report-stat';const label=document.createElement('span');label.textContent=k;const val=document.createElement('strong');val.textContent=v;card.append(label,val);$('monthlyReport').append(card)}
 const monthNames=['জানু','ফেব্রু','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টে','অক্টো','নভে','ডিসে'];
 const monthly=monthNames.map((name,i)=>{const key=year+'-'+String(i+1).padStart(2,'0'),rows=records.filter(x=>(x.date||'').startsWith(key));return{name,income:rows.filter(x=>x.type==='income').reduce((s,x)=>s+Number(x.amount||0),0),expense:rows.filter(x=>x.type==='expense').reduce((s,x)=>s+Number(x.amount||0),0)}});
 const max=Math.max(1,...monthly.flatMap(x=>[x.income,x.expense]));
 $('yearlyCaption').textContent=year+' সালের ১২ মাসের আয় ও ব্যয়ের তুলনা';
 const chart=$('yearlyChart');chart.replaceChildren();
 for(const m of monthly){const group=document.createElement('div');group.className='chart-month';const bars=document.createElement('div');bars.className='chart-bars';for(const [kind,value] of [['income',m.income],['expense',m.expense]]){const bar=document.createElement('span');bar.className='chart-bar '+kind;bar.style.height=(value?Math.max(3,value/max*100):0)+'%';bar.title=(kind==='income'?'আয়: ':'ব্যয়: ')+money(value);bar.setAttribute('aria-label',bar.title);bars.append(bar)}const label=document.createElement('small');label.textContent=m.name;group.append(bars,label);chart.append(group)}
 const totalIn=monthly.reduce((s,x)=>s+x.income,0),totalOut=monthly.reduce((s,x)=>s+x.expense,0),best=monthly.reduce((b,x)=>x.income-x.expense>b.income-b.expense?x:b,monthly[0]);
 const insights=[['বছরের মোট আয়',money(totalIn)],['বছরের মোট ব্যয়',money(totalOut)],['সেরা উদ্বৃত্তের মাস',best.name+' · '+money(best.income-best.expense)]];
 const box=$('yearlyInsights');box.replaceChildren();for(const [k,v] of insights){const item=document.createElement('article');item.className='insight-card';const label=document.createElement('span');label.textContent=k;const value=document.createElement('strong');value.textContent=v;item.append(label,value);box.append(item)}
}
$('reportMonth').addEventListener('change',renderMonthly);
$('backupBtn').addEventListener('click',()=>{const data={app:'amar-hishab',version:2,exportedAt:new Date().toISOString(),records,loans,goals,extras};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='amar-hishab-backup-'+today()+'.json';a.click();URL.revokeObjectURL(url);$('backupMessage').textContent='ব্যাকআপ ফাইল তৈরি হয়েছে।'});
$('restoreFile').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());if(data.app!=='amar-hishab'||!Array.isArray(data.records)||!Array.isArray(data.loans)||!Array.isArray(data.goals))throw Error('invalid');if(!confirm('বর্তমান হিসাবগুলো ব্যাকআপের তথ্য দিয়ে প্রতিস্থাপন হবে। আগে বর্তমান তথ্যের ব্যাকআপ রাখো। চালিয়ে যাবে?'))return;localStorage.setItem(KEY,JSON.stringify(data.records));localStorage.setItem(LOAN_KEY,JSON.stringify(data.loans));localStorage.setItem(GOAL_KEY,JSON.stringify(data.goals));if(data.extras&&typeof data.extras==='object')localStorage.setItem(EXTRA_KEY,JSON.stringify(data.extras));load();$('backupMessage').textContent='ব্যাকআপের তথ্য ফিরিয়ে আনা হয়েছে।'}catch{$('backupMessage').textContent='ফাইলটি সঠিক ব্যাকআপ নয় বা পড়া যায়নি।'}finally{e.target.value=''}});
$('printReportBtn').addEventListener('click',()=>{const month=$('reportMonth').value||today().slice(0,7),items=records.filter(x=>(x.date||'').startsWith(month)),inc=items.filter(x=>x.type==='income').reduce((s,x)=>s+Number(x.amount||0),0),exp=items.filter(x=>x.type==='expense').reduce((s,x)=>s+Number(x.amount||0),0);const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));const win=window.open('','_blank');if(!win){alert('প্রতিবেদন খুলতে পপ-আপ অনুমতি দাও।');return}const rows=items.map(x=>'<tr><td>'+esc(x.date)+'</td><td>'+esc(x.note||'—')+'</td><td>'+esc(x.type==='income'?'আয়':'ব্যয়')+'</td><td>'+esc(money(x.amount))+'</td></tr>').join('');win.document.write('<!doctype html><html lang="bn"><meta charset="utf-8"><title>মাসিক প্রতিবেদন</title><style>body{font-family:Arial,sans-serif;padding:28px;color:#172033}h1{font-size:24px}table{border-collapse:collapse;width:100%;margin-top:20px}td,th{border:1px solid #bbb;padding:8px;text-align:left}.stats{line-height:2}</style><h1>আমার হিসাব ২০২৭ — মাসিক প্রতিবেদন</h1><p>মাস: '+esc(month)+'</p><div class="stats">মোট আয়: '+esc(money(inc))+'<br>মোট ব্যয়: '+esc(money(exp))+'<br>পার্থক্য: '+esc(money(inc-exp))+'</div><table><thead><tr><th>তারিখ</th><th>বিস্তারিত</th><th>ধরন</th><th>টাকা</th></tr></thead><tbody>'+rows+'</tbody></table><script>window.onload=()=>window.print()<\/script></html>');win.document.close()});
window.addEventListener('online',()=>$('offlineNote').textContent='ইন্টারনেট সংযুক্ত আছে। হিসাব এই ডিভাইসেই সংরক্ষিত হচ্ছে।');window.addEventListener('offline',()=>$('offlineNote').textContent='অফলাইন মোড: হিসাব এই ডিভাইসেই সংরক্ষিত হচ্ছে।');
let installPrompt;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('installBtn').classList.remove('hidden')});$('installBtn').addEventListener('click',async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('installBtn').classList.add('hidden')});
load();

/* Separate-page navigation */
(function(){
 const nav=document.querySelector('.quick-nav');
 if(!nav)return;
 const links=[...nav.querySelectorAll('a')];
 const sections=[...document.querySelectorAll('[data-page]')];
 const allowed=new Set(['dashboard','intelligence','add-entry','loans','reports','savings','receipts']);
 function showPage(){
  const requested=(location.hash||'#dashboard').slice(1);
  const page=allowed.has(requested)?requested:'dashboard';
  document.body.dataset.page=page;
  sections.forEach(section=>{section.hidden=section.dataset.page!==page});
  links.forEach(link=>{
   const active=link.getAttribute('href')==='#'+page;
   link.classList.toggle('active',active);
   if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
  });
  window.scrollTo({top:0,behavior:'smooth'});
 }
 links.forEach(link=>link.addEventListener('click',event=>{
  const target=link.getAttribute('href');
  if(!target||!target.startsWith('#'))return;
  event.preventDefault();
  if(location.hash===target)showPage();else location.hash=target;
 }));
 window.addEventListener('hashchange',showPage);
 showPage();
})();

function fileToData(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)})}
/* Extra-tools UI and handlers removed. Existing stored data is intentionally preserved. */
/* Premium receipt image generator — works offline */
let latestReceiptUrl='';
function receiptText(ctx,text,x,y,maxWidth,lineHeight,maxLines=3){
 const words=String(text||'—').split(/\s+/);let line='',lines=[];
 for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word}else line=test}
 if(line)lines.push(line);lines=lines.slice(0,maxLines);
 lines.forEach((v,i)=>ctx.fillText(v,x,y+i*lineHeight));
 return lines.length;
}
function buildReceiptImage(data){
 const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=1600;
 const c=canvas.getContext('2d');
 const method=(data.method||'').toLowerCase();
 const isBkash=method.includes('বিকাশ'),isNagad=method.includes('নগদ'),isBond=method.includes('প্রাইজ');
 const isDebt=/ধার|পাওনা|পরিশোধ|ফেরত/.test(data.reason);
 const theme=isBkash?{main:'#d4145a',dark:'#850b3c',soft:'#fff0f5',pale:'#ffe0eb',name:'বিকাশ'}:isNagad?{main:'#f07822',dark:'#a94408',soft:'#fff5eb',pale:'#ffe5ce',name:'নগদ'}:isBond?{main:'#87621d',dark:'#49340d',soft:'#fbf5e8',pale:'#efe0b8',name:'প্রাইজ বন্ড'}:isDebt?{main:'#315a9b',dark:'#172e55',soft:'#eff4fc',pale:'#dce7f8',name:'ধার-পাওনা'}:{main:'#087b62',dark:'#064638',soft:'#eff8f4',pale:'#d9eee6',name:'ইমরানের হিসাব'};
 c.fillStyle='#eaf0f4';c.fillRect(0,0,1200,1600);
 c.save();c.shadowColor='rgba(18,35,52,.14)';c.shadowBlur=35;c.shadowOffsetY=15;c.fillStyle='#fff';c.beginPath();c.roundRect(60,55,1080,1490,30);c.fill();c.restore();
 c.save();c.beginPath();c.roundRect(60,55,1080,1490,30);c.clip();
 const g=c.createLinearGradient(60,55,1140,470);g.addColorStop(0,theme.dark);g.addColorStop(1,theme.main);c.fillStyle=g;c.fillRect(60,55,1080,420);
 c.globalAlpha=.09;c.fillStyle='#fff';for(let k=0;k<7;k++){c.beginPath();c.arc(1000,90+k*65,180+k*18,0,Math.PI*2);c.fill()}c.globalAlpha=1;
 c.fillStyle='#fff';c.font='700 27px sans-serif';c.fillText(theme.name,115,135);
 c.fillStyle='rgba(255,255,255,.78)';c.font='600 19px sans-serif';c.fillText('OFFICIAL PERSONAL TRANSACTION RECEIPT',115,185);
 c.fillStyle='#fff';c.font='700 56px sans-serif';c.fillText(isDebt?'লেনদেন ও পরিশোধের রশীদ':'লেনদেনের রশীদ',115,285);
 c.fillStyle='rgba(255,255,255,.85)';c.font='500 25px sans-serif';c.fillText('ইমরানের হিসাব · ২০২৭',115,340);
 c.fillStyle='rgba(255,255,255,.16)';c.beginPath();c.roundRect(115,380,480,58,15);c.fill();
 c.fillStyle='#fff';c.font='600 22px sans-serif';c.fillText('রশীদ নং  '+data.number,140,418);
 c.restore();
 c.fillStyle='#738096';c.font='600 22px sans-serif';c.fillText('লেনদেনের ধরন',120,550);
 c.fillStyle='#172b45';c.font='700 39px sans-serif';c.fillText(data.reason,120,610);
 c.fillStyle=theme.soft;c.beginPath();c.roundRect(120,665,960,220,24);c.fill();
 c.fillStyle=theme.dark;c.font='600 23px sans-serif';c.fillText('মোট টাকার পরিমাণ',165,735);
 c.fillStyle=theme.main;c.font='700 76px sans-serif';c.fillText(data.amount,165,830);
 c.fillStyle=theme.main;c.fillRect(120,930,960,5);
 const fields=[['প্রদানকারী / টাকা দিয়েছেন',data.payer],['গ্রহণকারী / টাকা পেয়েছেন',data.receiver],['তারিখ',data.date],['মাধ্যম / অ্যাকাউন্ট',data.method],['বিস্তারিত',data.details],['অতিরিক্ত মন্তব্য',data.memo]];
 let y=1000;
 for(const [label,value] of fields){
  if(!value)continue;
  c.fillStyle='#7b8797';c.font='600 19px sans-serif';c.fillText(label,130,y);
  c.fillStyle='#1e2b3d';c.font='600 25px sans-serif';const lines=receiptText(c,value,455,y,610,34,2);y+=Math.max(72,lines*34+28);
  if(y>1340)break;
 }
 c.fillStyle=theme.soft;c.beginPath();c.roundRect(120,1380,960,90,16);c.fill();
 c.fillStyle=theme.dark;c.font='600 20px sans-serif';c.fillText('এই রশীদ ব্যক্তিগত হিসাব সংরক্ষণের প্রমাণ হিসেবে তৈরি।',150,1435);
 c.fillStyle='#536174';c.font='600 18px sans-serif';c.fillText('ইমরানের হিসাব ২০২৭',120,1510);
 c.textAlign='right';c.font='500 17px sans-serif';c.fillStyle='#8490a0';c.fillText('ডিজিটাল রশীদ · PNG',1080,1510);
 return canvas.toDataURL('image/png');
}
$('receiptForm').addEventListener('submit',e=>{
 e.preventDefault();
 const amount=Number($('receiptAmount').value);
 if(!Number.isFinite(amount)||amount<=0){$('receiptMessage').textContent='সঠিক টাকার পরিমাণ লিখো।';return}
 const data={number:'IMR-'+today().replace(/-/g,'')+'-'+Math.random().toString(36).slice(2,6).toUpperCase(),reason:$('receiptReason').value,amount:money(amount),payer:$('receiptPayer').value.trim(),receiver:$('receiptReceiver').value.trim(),date:$('receiptDate').value,method:$('receiptMethod').value.trim(),details:$('receiptDetails').value.trim(),memo:$('receiptMemo').value.trim()};
 try{latestReceiptUrl=buildReceiptImage(data);$('receiptImage').src=latestReceiptUrl;$('receiptPreview').classList.remove('hidden');$('receiptMessage').textContent='প্রফেশনাল রশীদ তৈরি হয়েছে। নিচের বাটনে চাপ দিয়ে PNG ছবি সেভ করো।';$('receiptPreview').scrollIntoView({behavior:'smooth',block:'nearest'});}catch(err){$('receiptMessage').textContent='রশীদ তৈরি করা যায়নি। আবার চেষ্টা করো।'}
});
$('receiptDownload').addEventListener('click',()=>{if(!latestReceiptUrl)return;const a=document.createElement('a');a.href=latestReceiptUrl;a.download='Imran-Receipt-'+today()+'.png';document.body.append(a);a.click();a.remove();});


function bnDigitsToAscii(value){return String(value).replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d));}
function classifyNote(note){const s=String(note||'').toLowerCase();const groups=[['খাবার',['খাবার','নাস্তা','দুপুর','রাতের','চা','কফি','বাজার']],['যাতায়াত',['ভাড়া','রিকশা','বাস','ট্রেন','যাতায়াত','পেট্রোল']],['শিক্ষা',['বই','খাতা','কলম','স্কুল','কলেজ','ফি','পরীক্ষা']],['বিল',['বিদ্যুৎ','ইন্টারনেট','মোবাইল','গ্যাস','পানি']],['স্বাস্থ্য',['ওষুধ','ডাক্তার','চিকিৎসা']],['আয়',['বেতন','উপার্জন','আয়','পারিশ্রমিক']]];for(const [name,words] of groups)if(words.some(w=>s.includes(w)))return name;return 'অন্যান্য'}
function renderFinanceOS(){
 const host=$('advancedMetrics');if(!host)return;
 const income=records.filter(r=>r.type==='income').reduce((s,r)=>s+Number(r.amount||0),0);
 const expense=records.filter(r=>r.type==='expense').reduce((s,r)=>s+Number(r.amount||0),0);
 const lent=loans.filter(x=>x.type==='lent').reduce((s,x)=>s+Math.max(0,Number(x.amount)-Number(x.paid||0)),0);
 const borrowed=loans.filter(x=>x.type==='borrowed').reduce((s,x)=>s+Math.max(0,Number(x.amount)-Number(x.paid||0)),0);
 const cash=extras.accounts.reduce((s,a)=>s+accountBalance(a.id),0),net=cash+lent-borrowed;
 const cards=[['মোট সম্পদ',money(cash+lent)],['মোট দায়',money(borrowed)],['নিট সম্পদ',money(net)],['সঞ্চয় হার',income?bn(Math.max(0,Math.round((income-expense)/income*100)))+'%':'—']];
 host.replaceChildren();for(const [label,value] of cards){const el=document.createElement('article');el.className='advanced-metric';const l=document.createElement('span');l.textContent=label;const v=document.createElement('strong');v.textContent=value;el.append(l,v);host.append(el)}
 const rate=income?((income-expense)/income)*100:0,score=records.length?Math.max(0,Math.min(100,Math.round(50+rate*.5+(income>0?10:0)))):0;
 $('healthScore').textContent=records.length?bn(score)+'/১০০':'তথ্য প্রয়োজন';$('healthScore').className='health-score '+(score>=70?'good':score>=40?'medium':'low');
 const details=[['আয়ের তুলনায় ব্যয়',income?bn(Math.round(expense/income*100))+'%':'আয়ের তথ্য নেই'],['ধার দেওয়া বাকি',money(lent)],['ধার নেওয়া বাকি',money(borrowed)],['হিসাবের সংখ্যা',bn(records.length)+'টি']];
 $('healthDetails').replaceChildren();for(const [a,b] of details){const p=document.createElement('p');p.className='advanced-line';p.textContent=a+' · '+b;$('healthDetails').append(p)}
 const sheet=$('balanceSheet');sheet.replaceChildren();for(const a of extras.accounts){const p=document.createElement('p');p.className='advanced-line';p.textContent=a.name+' · '+money(accountBalance(a.id));sheet.append(p)}for(const [a,b] of [['পাওনা আদায়যোগ্য',lent],['ধার পরিশোধযোগ্য',borrowed],['নিট সম্পদ',net]]){const p=document.createElement('p');p.className='advanced-line';p.textContent=a+' · '+money(b);sheet.append(p)}
 const q=records.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,12),timeline=$('financeTimeline');timeline.replaceChildren();for(const r of q){const p=document.createElement('p');p.className='advanced-line';p.textContent=(r.date||'তারিখ নেই')+' · '+(r.type==='income'?'আয়':'ব্যয়')+' · '+(r.note||'বিবরণ নেই')+' · '+money(r.amount);timeline.append(p)}if(!q.length)timeline.textContent='এখনো কোনো লেনদেন নেই।';
 renderSmartLedger();renderSimulation();
}
function renderSmartLedger(){const body=$('smartLedgerRows');if(!body)return;const query=$('ledgerSearch').value.trim().toLowerCase(),kind=$('ledgerType').value;const rows=records.filter(r=>(kind==='all'||r.type===kind)&&[r.note,r.amount,r.date].join(' ').toLowerCase().includes(query)).sort((a,b)=>(b.date||'').localeCompare(a.date||''));body.replaceChildren();for(const r of rows){const tr=document.createElement('tr');const account=extras.accounts.find(a=>a.id===(r.account||'cash'));for(const v of [r.date||'',r.note||'বিবরণ নেই',r.type==='income'?'আয়':'ব্যয়',account?.name||'নগদ',money(r.amount)]){const td=document.createElement('td');td.textContent=v;tr.append(td)}body.append(tr)}$('smartLedgerEmpty').classList.toggle('hidden',rows.length>0)}
function renderSimulation(){const amount=Number($('whatIfAmount')?.value)||0,inc=Number($('whatIfIncome')?.value)||0,exp=Number($('whatIfExpense')?.value)||0,months=Math.max(1,Math.min(120,Number($('whatIfMonths')?.value)||1));const current=extras.accounts.reduce((s,a)=>s+accountBalance(a.id),0);$('whatIfResult').textContent='বর্তমান ব্যালেন্স: '+money(current)+' · '+bn(months)+' মাস পর সম্ভাব্য ব্যালেন্স: '+money(current-amount+(inc-exp)*months);}
$('smartEntryForm')?.addEventListener('submit',e=>{e.preventDefault();const raw=$('smartEntryText').value.trim(),ascii=bnDigitsToAscii(raw),match=ascii.match(/(?:৳\s*)?(\d+(?:\.\d+)?)/);if(!match){$('smartEntryMessage').textContent='টাকার পরিমাণ বুঝতে পারিনি। সংখ্যাটি লিখে আবার চেষ্টা করো।';return}const amount=Number(match[1]),expenseWords=['খরচ','ব্যয়','দিলাম','কিনলাম','কেনা','ভাড়া','বিল'],incomeWords=['আয়','পেলাম','পেয়েছি','বেতন','জমা হলো'];let type='expense';if(incomeWords.some(w=>raw.includes(w))&&!expenseWords.some(w=>raw.includes(w)))type='income';const note=raw.replace(match[0],'').trim()||'স্মার্ট এন্ট্রি';records.unshift({id:makeId(),type,amount,date:today(),note,account:'cash'});save();logAction('স্মার্ট এন্ট্রি',note+' '+money(amount));$('smartEntryMessage').textContent=(type==='income'?'আয়':'ব্যয়')+' হিসেবে '+money(amount)+' যোগ হয়েছে।';$('smartEntryText').value='';renderFinanceOS();});
$('ledgerSearch')?.addEventListener('input',renderSmartLedger);$('ledgerType')?.addEventListener('change',renderSmartLedger);
['whatIfAmount','whatIfIncome','whatIfExpense','whatIfMonths'].forEach(id=>$(id)?.addEventListener('input',renderSimulation));
$('ledgerExport')?.addEventListener('click',()=>{const rows=[['তারিখ','বিবরণ','ধরন','অ্যাকাউন্ট','পরিমাণ'],...records.map(r=>[r.date||'',r.note||'',r.type==='income'?'আয়':'ব্যয়',(extras.accounts.find(a=>a.id===(r.account||'cash'))||{}).name||'নগদ',r.amount])];const csv='\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='imran-finance-ledger-'+today()+'.csv';a.click();URL.revokeObjectURL(url);});
const financeOSObserver=setInterval(()=>{if($('advancedMetrics')){clearInterval(financeOSObserver);renderFinanceOS()}},100);


/* FINANCE OS 2.0 — command center, live flow and delightful interactions */
(function(){
 const byId=id=>document.getElementById(id);
 const bnNum=n=>{try{return new Intl.NumberFormat('bn-BD',{maximumFractionDigits:0}).format(n)}catch{return String(n)}};
 const monthNames=['জানু','ফেব্রু','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টে','অক্টো','নভে','ডিসে'];
 function updateLiveClock(){
  const now=new Date();
  const clock=byId('liveClock'),date=byId('welcomeDate'),todayEl=byId('todayLabel');
  if(clock)clock.textContent=now.toLocaleTimeString('bn-BD',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  const day=now.toLocaleDateString('bn-BD',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  if(date)date.textContent=day;
  if(todayEl)todayEl.textContent=now.toLocaleDateString('bn-BD',{day:'numeric',month:'short'});
 }
 function renderMoneyFlow(){
  const host=byId('moneyFlow');if(!host||typeof records==='undefined')return;
  const now=new Date(),key=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
  const current=records.filter(r=>(r.date||'').startsWith(key));
  const income=current.filter(r=>r.type==='income').reduce((s,r)=>s+Number(r.amount||0),0);
  const expense=current.filter(r=>r.type==='expense').reduce((s,r)=>s+Number(r.amount||0),0);
  const max=Math.max(income,expense,1);
  const flowMonth=byId('flowMonth');if(flowMonth)flowMonth.textContent=monthNames[now.getMonth()]+' '+bnNum(now.getFullYear());
  host.replaceChildren();
  [['আয়',income,'income'],['ব্যয়',expense,'expense']].forEach(([label,value,kind])=>{
   const item=document.createElement('div');item.className='flow-item';
   const top=document.createElement('div');top.className='flow-label';
   const name=document.createElement('span');name.textContent=label;
   const amount=document.createElement('strong');amount.textContent=money(value);
   top.append(name,amount);
   const track=document.createElement('div');track.className='flow-track';
   const fill=document.createElement('span');fill.className='flow-fill '+kind;fill.style.width=(value/max*100)+'%';
   track.append(fill);item.append(top,track);host.append(item);
  });
  const total=byId('totalTransactions');if(total)total.textContent=bnNum(records.length)+'টি';
 }
 let soundEnabled=false;
 function tinySound(){
  if(!soundEnabled)return;
  try{const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;const ctx=new Ctx(),osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=660;gain.gain.setValueAtTime(.035,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.09);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.1);osc.onended=()=>ctx.close()}catch{}
 }
 function tapFeedback(){
  if(navigator.vibrate)navigator.vibrate(9);
  tinySound();
 }
 document.querySelectorAll('[data-go]').forEach(button=>button.addEventListener('click',()=>{const target=button.getAttribute('data-go');if(target)location.hash=target}));
 document.addEventListener('click',event=>{
  if(event.target.closest('button,.quick-nav a,.file-label'))tapFeedback();
 });
 const sound=byId('soundToggle');
 if(sound)sound.addEventListener('click',()=>{soundEnabled=!soundEnabled;sound.textContent='♫ সাউন্ড: '+(soundEnabled?'চালু':'বন্ধ');sound.setAttribute('aria-pressed',String(soundEnabled));if(soundEnabled)tinySound()});
 const about=byId('aboutToggle'),aboutPanel=byId('aboutPanel');
 if(about&&aboutPanel)about.addEventListener('click',()=>{aboutPanel.classList.toggle('hidden');about.textContent=aboutPanel.classList.contains('hidden')?'অ্যাপ পরিচিতি':'পরিচিতি বন্ধ'});
 const update=byId('updateInfo');
 if(update)update.addEventListener('click',()=>{const msg=byId('showcaseMessage');if(msg)msg.textContent='বর্তমান সংস্করণ: 2.0 · Finance OS. নতুন কমান্ড সেন্টার, লাইভ মানি ফ্লো, দ্রুত শর্টকাট ও উন্নত ভিজ্যুয়াল অভিজ্ঞতা যুক্ত হয়েছে।'});
 let secretTaps=0,secretTimer;
 const mark=document.querySelector('.brand-mark');
 if(mark)mark.addEventListener('click',()=>{secretTaps++;clearTimeout(secretTimer);secretTimer=setTimeout(()=>secretTaps=0,1800);if(secretTaps>=7){secretTaps=0;const msg=byId('showcaseMessage');if(msg)msg.textContent='✦ নির্মাতার গোপন বার্তা: বড় কিছু তৈরি হয় ছোট ছোট চেষ্টা দিয়ে। — Imran';}});
 updateLiveClock();setInterval(updateLiveClock,1000);
 renderMoneyFlow();
 const txBody=byId('transactionRows');
 if(txBody&&window.MutationObserver)new MutationObserver(()=>renderMoneyFlow()).observe(txBody,{childList:true,subtree:true,characterData:true});
 if(typeof renderFinanceOS==='function')renderFinanceOS();
 window.addEventListener('focus',()=>{updateLiveClock();renderMoneyFlow()});
})();


/* IMRAN FINANCE — polished app experience and accessible navigation */
(function(){
 const nav=document.querySelector('.quick-nav');
 if(!nav)return;
 const links=[...nav.querySelectorAll('a')];
 const names={dashboard:'ওভারভিউ',intelligence:'স্মার্ট বিশ্লেষণ','add-entry':'নতুন হিসাব',loans:'ধার-পাওনা',reports:'রিপোর্ট',savings:'সঞ্চয়',receipts:'রশীদ তৈরি'};
 let announcer=document.getElementById('financePageAnnouncer');
 if(!announcer){
  announcer=document.createElement('span');
  announcer.id='financePageAnnouncer';
  announcer.setAttribute('aria-live','polite');
  announcer.setAttribute('aria-atomic','true');
  Object.assign(announcer.style,{position:'absolute',width:'1px',height:'1px',padding:'0',margin:'-1px',overflow:'hidden',clip:'rect(0,0,0,0)',whiteSpace:'nowrap',border:'0'});
  document.body.append(announcer);
 }
 function syncActive(){
  const page=(location.hash||'#dashboard').slice(1);
  const active=links.find(a=>a.getAttribute('href')==='#'+page);
  links.forEach(a=>a.classList.toggle('active',a===active));
  if(active&&window.matchMedia('(max-width:700px)').matches){
   const left=active.offsetLeft-(nav.clientWidth-active.clientWidth)/2;
   nav.scrollTo({left:Math.max(0,left),behavior:'smooth'});
  }
  const heading=document.querySelector('[data-page="'+page+'"] h2');
  announcer.textContent=(names[page]||'ওভারভিউ')+(heading?' · '+heading.textContent:'');
 }
 window.addEventListener('hashchange',syncActive);
 links.forEach(a=>a.addEventListener('click',()=>{window.setTimeout(syncActive,60)}));
 syncActive();
 document.addEventListener('keydown',event=>{
  if(event.altKey&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&/^[1-7]$/.test(event.key)){
   const link=links[Number(event.key)-1];
   if(link){event.preventDefault();link.click()}
  }
  if(event.key==='/'&&!event.altKey&&!event.ctrlKey&&!event.metaKey){
   const el=event.target;
   if(el&&(/INPUT|TEXTAREA|SELECT/.test(el.tagName)||el.isContentEditable))return;
   const page=(location.hash||'#dashboard').slice(1);
   const section=document.querySelector('[data-page="'+page+'"]');
   const field=section&&section.querySelector('input:not([type=file]),select,textarea');
   if(field){event.preventDefault();field.focus({preventScroll:true});field.scrollIntoView({behavior:'smooth',block:'center'})}
  }
 });
 document.querySelectorAll('button').forEach(button=>{
  button.addEventListener('pointerdown',()=>button.classList.add('is-pressed'),{passive:true});
  ['pointerup','pointercancel','pointerleave'].forEach(type=>button.addEventListener(type,()=>button.classList.remove('is-pressed'),{passive:true}));
 });
 const clock=document.getElementById('liveClock');
 if(clock){clock.setAttribute('aria-label','বর্তমান সময়');}
})();
