const $=id=>document.getElementById(id);
const KEY='imran-finance-local-v1';
let records=[];
const money=n=>'৳'+new Intl.NumberFormat('bn-BD',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const today=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
function load(){try{const value=JSON.parse(localStorage.getItem(KEY)||'[]');records=Array.isArray(value)?value:[]}catch{records=[]}render()}
function save(){localStorage.setItem(KEY,JSON.stringify(records));render()}
$('date').value=today();
$('transactionForm').addEventListener('submit',e=>{
 e.preventDefault();
 const amount=Number($('amount').value);
 if(!Number.isFinite(amount)||amount<=0){$('transactionMessage').textContent='সঠিক টাকার পরিমাণ লিখো।';return}
 records.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2),type:$('type').value,amount,date:$('date').value,note:$('note').value.trim()});
 try{save();$('transactionForm').reset();$('date').value=today();$('transactionMessage').textContent='হিসাব সংরক্ষণ হয়েছে।'}
 catch(err){$('transactionMessage').textContent='ডিভাইসে জায়গা না থাকায় সংরক্ষণ করা যায়নি।'}
});
function render(){
 const income=records.filter(x=>x.type==='income').reduce((s,x)=>s+Number(x.amount||0),0);
 const expense=records.filter(x=>x.type==='expense').reduce((s,x)=>s+Number(x.amount||0),0);
 $('incomeTotal').textContent=money(income);$('expenseTotal').textContent=money(expense);$('balanceTotal').textContent=money(income-expense);
 $('recordCount').textContent=new Intl.NumberFormat('bn-BD').format(records.length)+'টি হিসাব';
 $('emptyState').classList.toggle('hidden',records.length>0);$('transactionRows').replaceChildren();
 for(const x of records){
  const tr=document.createElement('tr');
  const vals=[x.date||'',x.note||'—',x.type==='income'?'আয়':'ব্যয়',money(Number(x.amount||0))];
  vals.forEach((v,i)=>{const td=document.createElement('td');td.textContent=v;if(i===2)td.className=x.type;tr.append(td)});
  const td=document.createElement('td'),b=document.createElement('button');b.className='delete-btn';b.textContent='মুছুন';
  b.addEventListener('click',()=>{if(confirm('এই হিসাবটি মুছে ফেলবে?')){records=records.filter(r=>r.id!==x.id);save()}});
  td.append(b);tr.append(td);$('transactionRows').append(tr);
 }
}
window.addEventListener('online',()=>{$('offlineNote').textContent='ইন্টারনেট সংযুক্ত আছে। হিসাব এই ডিভাইসেই সংরক্ষিত হচ্ছে।'});
window.addEventListener('offline',()=>{$('offlineNote').textContent='অফলাইন মোড: হিসাব এই ডিভাইসেই সংরক্ষিত হচ্ছে।'});
let installPrompt;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('installBtn').classList.remove('hidden')});
$('installBtn').addEventListener('click',async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('installBtn').classList.add('hidden')});
load();