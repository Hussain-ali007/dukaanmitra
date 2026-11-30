// DukaanMitra browser application logic
// Demo implementation: transactions are stored locally in this browser.

const $=id=>document.getElementById(id);
let records=JSON.parse(localStorage.getItem('dm_records')||'[]'), pending=null, recognition=null;
const money=n=>'₹'+Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
function save(){localStorage.setItem('dm_records',JSON.stringify(records));
render()}
function today(r){return new Date(r.time).toDateString()===new Date().toDateString()}
function render(){
 const sales=records.filter(r=>r.type==='Sale'&&today(r)).reduce((s,r)=>s+r.amount,0);
const dues=records.reduce((s,r)=>s+(r.type==='Credit'?r.amount:r.type==='Payment'?-r.amount:0),0);
$('sales').textContent=money(sales);
$('dues').textContent=money(dues);
$('count').textContent=records.filter(today).length;
const balances={};
records.forEach(r=>{if(r.customer)balances[r.customer]=(balances[r.customer]||0)+(r.type==='Credit'?r.amount:r.type==='Payment'?-r.amount:0)});
const names=Object.keys(balances).filter(n=>balances[n]>0.001);
$('customers').innerHTML=names.length?names.map(n=>`<tr><td>${escapeHtml(n)}</td><td><b>${money(balances[n])}</b></td></tr>`).join(''):'<tr><td colspan="2" class="hint">No outstanding customer balances.</td></tr>';
const recent=[...records].reverse().slice(0,8);
$('transactions').innerHTML=recent.length?recent.map(r=>`<tr><td>${new Date(r.time).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</td><td>${escapeHtml(r.customer||'Shop')}</td><td>${r.type}</td><td>${money(r.amount)}</td></tr>`).join(''):'<tr><td colspan="4" class="hint">No transactions yet.</td></tr>';
}
function escapeHtml(value) {
    const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
    };
    return String(value).replace(/[&<>\"']/g, character => entities[character]);
}
function speak(text){if('speechSynthesis'in window){speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(text);u.lang=$('lang').value;speechSynthesis.speak(u)}}
function balance(name){return records.filter(r=>(r.customer||'').toLowerCase()===name.toLowerCase()).reduce((s,r)=>s+(r.type==='Credit'?r.amount:r.type==='Payment'?-r.amount:0),0)}
function showReply(t){$('transcript').textContent=t;speak(t)}
function parseCommand(raw){
 const s=raw.trim(), low=s.toLowerCase();
 if(!s)return {reply:'Please say or type a command.'};
 if(/sales|sale summary|daily summary|today.*(sale|business)/i.test(low)){
  let total=records.filter(r=>r.type==='Sale'&&today(r)).reduce((a,r)=>a+r.amount,0);
  return {reply:`Today's recorded sales are ${money(total)} across ${records.filter(r=>r.type==='Sale'&&today(r)).length} sales.`};
 }
 let q=low.match(/(?:how much does|balance of|what is).{0,15}?([a-z][a-z ]{1,24}?)(?: owe| balance|\?|$)/i);
 if(q){let name=q[1].trim();return {reply:`${name} owes ${money(balance(name))}.`}}
 let pay=low.match(/(?:([a-z][a-z ]{0,20}?)\s+paid\s+|paid\s+by\s+([a-z][a-z ]{0,20}?)\s+)(?:₹|rs\.?\s*)?([\d,]+)/i);
 if(pay){let name=(pay[1]||pay[2]).trim(),amt=Number(pay[3].replace(/,/g,''));return {transaction:{type:'Payment',customer:name,amount:amt},reply:`I heard a payment of ${money(amt)} from ${name}. Please confirm.`}}
 let credit=low.match(/(?:add|record|give|credit)\s+(?:₹|rs\.?\s*)?([\d,]+)\s+(?:rupees?\s+)?(?:udhaar|credit|on credit)\s+(?:for|to)\s+([a-z][a-z ]{0,24})/i) ||
             low.match(/(?:udhaar|credit)\s+(?:of\s+)?(?:₹|rs\.?\s*)?([\d,]+)\s+(?:for|to)\s+([a-z][a-z ]{0,24})/i);
 if(credit){let amt=Number(credit[1].replace(/,/g,'')),name=credit[2].trim();return {transaction:{type:'Credit',customer:name,amount:amt},reply:`I heard ${money(amt)} credit for ${name}. Please confirm.`}}
 let sale=low.match(/(?:add|record)\s+sale\s+(?:of\s+)?(?:₹|rs\.?\s*)?([\d,]+)/i)||low.match(/sale\s+(?:of\s+)?(?:₹|rs\.?\s*)?([\d,]+)/i);
 if(sale){let amt=Number(sale[1].replace(/,/g,''));return {transaction:{type:'Sale',customer:'',amount:amt},reply:`I heard a sale of ${money(amt)}. Please confirm.`}}
 return {reply:'Sorry, I could not understand that command. Try: Add 500 udhaar for Ramesh, Ramesh paid 200, or How much does Ramesh owe.'};
}
function handle(raw){
 $('transcript').textContent=raw;
 const result=parseCommand(raw);
 if(result.transaction){
  if(!Number.isFinite(result.transaction.amount)||result.transaction.amount<=0){showReply('Please provide a valid amount.');return}
  pending=result.transaction;$('pendingText').textContent=`${pending.type} · ${pending.customer||'Shop'} · ${money(pending.amount)}`;$('pending').style.display='block';showReply(result.reply);
 }else{$('pending').style.display='none';showReply(result.reply)}
}
$('send').onclick=()=>handle($('command').value);
$('command').addEventListener('keydown',e=>{if(e.key==='Enter')handle($('command').value)});
document.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>{$('command').value=b.dataset.cmd;handle(b.dataset.cmd)});
$('confirm').onclick=()=>{if(!pending)return;records.push({...pending,time:new Date().toISOString()});let msg=`Saved ${pending.type.toLowerCase()} of ${money(pending.amount)}${pending.customer?' for '+pending.customer:''}.`;pending=null;$('pending').style.display='none';$('command').value='';save();showReply(msg)};
$('cancel').onclick=()=>{pending=null;$('pending').style.display='none';showReply('Transaction cancelled. Nothing was saved.')};
$('reset').onclick=()=>{if(confirm('Delete all local demo transactions?')){records=[];save();showReply('Demo records have been reset.')}};
$('mic').onclick=()=>{
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){$('voiceStatus').textContent='Voice unavailable';showReply('Voice recognition is not supported in this browser. Please type your command instead.');return}
 if(recognition){try{recognition.stop()}catch(e){}}
 recognition=new SR();recognition.lang=$('lang').value;recognition.interimResults=false;recognition.maxAlternatives=1;
 $('voiceStatus').textContent='Listening…';$('mic').textContent='🎙️ Listening…';
 recognition.onresult=e=>{const heard=e.results[0][0].transcript;$('command').value=heard;handle(heard)};
 recognition.onerror=e=>{ $('voiceStatus').textContent='Try again';showReply('I could not hear that clearly. Please try again or type the command.');};
 recognition.onend=()=>{$('voiceStatus').textContent='Ready';$('mic').textContent='🎙️ Start speaking'};
 try{recognition.start()}catch(e){$('voiceStatus').textContent='Ready'}
};
render();
