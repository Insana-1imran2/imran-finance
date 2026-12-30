const $=id=>document.getElementById(id);
const KEY='imran-finance-local-v1', LOAN_KEY='imran-finance-loans-v1';
let records=[], loans=[];
const money=n=>'৳'+new Intl.NumberFormat('bn-BD',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const today=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
function load(){
 try{const value=JSON.parse(localStorage.getItem(KEY)||'[]');records=Array.isArray(value)?value:[]}catch{records=[]}
 try{const value=JSON.parse(localStorage.getItem(LOAN_KEY)||'[]');loans=Array.isArray(value)?value:[]}catch{loans=[]}
 render();renderLoans();
}
function save(){localStorage.setItem(KEY,JSON.stringify(records));render()}
function saveLoans(){localStorage.setItem(LOAN_KEY,JSON.stringify(loans));renderLoans()}
$('date').value=today();$('loanDate').value=today();$('repaymentDate').value=today();
$('transactionForm').addEventListener('submit',e=>{
 e.preventDefault();const amount=Number($('amount').value);
 if(!Number.isFinite(amount)||amount<=0){$('transactionMessage').textContent='সঠিক টাকার পরিমাণ লিখো।';return}
 records.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2),type:$('type').value,amount,date:$('date').value,note:$('note').value.trim()});
 try{save();$('transactionForm').reset();$('date').value=today();$('transactionMessage').textContent='হিসাব সংরক্ষণ হয়েছে।'}
 catch(err){$('transactionMessage').textContent='ডিভাইসে জায়গা না থাকায় সংরক্ষণ করা যায়নি।'}
});
$('loanForm').addEventListener('submit',e=>{
 e.preventDefault();const amount=Number($('loanAmount').value);
 if(!Number.isFinite(amount)||amount<=0){$('loanMessage').textContent='সঠিক টাকার পরিমাণ লিখো।';return}
 loans.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2),type:$('loanType').value,person:$('loanPerson').value.trim(),phone:$('loanPhone').value.trim(),amount,paid:0,date:$('loanDate').value,dueDate:$('loanDueDate').value,note:$('loanNote').value.trim()});
 try{saveLoans();$('loanForm').reset();$('loanDate').value=today();$('loanMessage').textContent='ধারের হিসাব সংরক্ষণ হয়েছে।'}
 catch(err){$('loanMessage').textContent='সংরক্ষণ করা যায়নি। আবার চেষ্টা করো।'}
});
$('repaymentForm').addEventListener('submit',e=>{
 e.preventDefault();const loan=loans.find(x=>x.id===$('repaymentLoan').value),amount=Number($('repaymentAmount').value);
 if(!loan){$('repaymentMessage').textContent='একটি হিসাব বেছে নাও।';return}
 const due=Number(loan.amount)-Number(loan.paid||0);
 if(!Number.isFinite(amount)||amount<=0||amount>due){$('repaymentMessage').textContent='পরিশোধের পরিমাণ বাকি টাকার চেয়ে বেশি হতে পারবে না।';return}
 loan.paid=Number(loan.paid||0)+amount;
 loan.payments=Array.isArray(loan.payments)?loan.payments:[];loan.payments.push({amount,date:$('repaymentDate').value});
 try{saveLoans();$('repaymentForm').reset();$('repaymentDate').value=today();$('repaymentMessage').textContent='পরিশোধ সংরক্ষণ হয়েছে।'}
 catch(err){$('repaymentMessage').textContent='সংরক্ষণ করা যায়নি।'}
});
function render(){
 const income=records.filter(x=>x.type==='income').reduce((s,x)=>s+Number(x.amount||0),0);
 const expense=records.filter(x=>x.type==='expense').reduce((s,x)=>s+Number(x.amount||0),0);
 $('incomeTotal').textContent=money(income);$('expenseTotal').textContent=money(expense);$('balanceTotal').textContent=money(income-expense);
 $('recordCount').textContent=new Intl.NumberFormat('bn-BD').format(records.length)+'টি হিসাব';
 $('emptyState').classList.toggle('hidden',records.length>0);$('transactionRows').replaceChildren();
 for(const x of records){
  const tr=document.createElement('tr'),vals=[x.date||'',x.note||'—',x.type==='income'?'আয়':'ব্যয়',money(Number(x.amount||0))];
  vals.forEach((v,i)=>{const td=document.createElement('td');td.textContent=v;if(i===2)td.className=x.type;tr.append(td)});
  const td=document.createElement('td'),b=document.createElement('button');b.className='delete-btn';b.textContent='মুছুন';
  b.addEventListener('click',()=>{if(confirm('এই হিসাবটি মুছে ফেলবে?')){records=records.filter(r=>r.id!==x.id);save()}});
  td.append(b);tr.append(td);$('transactionRows').append(tr);
 }
}
function renderLoans(){
 const lent=loans.filter(x=>x.type==='lent').reduce((s,x)=>s+Math.max(0,Number(x.amount)-Number(x.paid||0)),0);
 const borrowed=loans.filter(x=>x.type==='borrowed').reduce((s,x)=>s+Math.max(0,Number(x.amount)-Number(x.paid||0)),0);
 $('lentDue').textContent=money(lent);$('borrowedDue').textContent=money(borrowed);
 $('loanCount').textContent=new Intl.NumberFormat('bn-BD').format(loans.length)+'টি হিসাব';
 $('loanEmpty').classList.toggle('hidden',loans.length>0);$('loanRows').replaceChildren();
 const select=$('repaymentLoan'),selected=select.value;select.replaceChildren();
 const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent='হিসাব বেছে নাও';select.append(placeholder);
 for(const x of loans){
  const due=Number(x.amount)-Number(x.paid||0),opt=document.createElement('option');opt.value=x.id;
  opt.textContent=x.person+' — '+(x.type==='lent'?'ধার দিয়েছ':'ধার নিয়েছ')+' — বাকি '+money(due);
  if(due<=0)opt.disabled=true;select.append(opt);
  const tr=document.createElement('tr');
  [x.person,x.type==='lent'?'আমি দিয়েছি':'আমি নিয়েছি',money(Number(x.amount)),money(Number(x.paid||0)),money(due),x.date||''].forEach((v,i)=>{const td=document.createElement('td');td.textContent=v;if(i===4)td.className=due>0?'expense':'income';tr.append(td)});
  const td=document.createElement('td'),b=document.createElement('button');b.className='delete-btn';b.textContent='মুছুন';
  b.addEventListener('click',()=>{if(confirm('এই ধার হিসাব ও এর পরিশোধের তথ্য মুছে ফেলবে?')){loans=loans.filter(r=>r.id!==x.id);saveLoans()}});
  td.append(b);tr.append(td);$('loanRows').append(tr);
 }
 if(loans.some(x=>x.id===selected&&Number(x.amount)>Number(x.paid||0)))select.value=selected;
}
window.addEventListener('online',()=>{$('offlineNote').textContent='ইন্টারনেট সংযুক্ত আছে। হিসাব এই ডিভাইসেই সংরক্ষিত হচ্ছে।'});
window.addEventListener('offline',()=>{$('offlineNote').textContent='অফলাইন মোড: হিসাব এই ডিভাইসেই সংরক্ষিত হচ্ছে।'});
let installPrompt;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('installBtn').classList.remove('hidden')});
$('installBtn').addEventListener('click',async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('installBtn').classList.add('hidden')});
load();