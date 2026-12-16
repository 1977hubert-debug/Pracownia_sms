(window.__v=window.__v||{})['status.js']='1216-C';
// Pole statusu zlecenia (przyjęte / gotowe / odebrane, opłacone, znaczniki SMS), szybkie wydawanie i „Cofnij”
function cloneRec(r){return JSON.parse(JSON.stringify(r||{}))}
function p2(n){return String(n).padStart(2,'0')}
function fmtHM(ts){
  var o={};new Intl.DateTimeFormat('pl-PL',{timeZone:'Europe/Warsaw',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date(ts)).forEach(function(x){o[x.type]=x.value});
  return o.day+'.'+o.month+'.'+o.year+', '+(o.hour==='24'?'00':o.hour)+':'+o.minute;
}
function nowHM(){return fmtHM(Date.now()).slice(-5)}
function stampOut(r){var due=calcDue(r.price,r.deposit)||0;r.outAt=Date.now();r.payOut=due>0?String(due):''}
function unstampOut(r){r.outAt=0;r.payOut=''}
function depMap(){try{return JSON.parse(localStorage.getItem('pracownia_depprev')||'{}')}catch(e){return{}}}
function saveDepMap(m){localStorage.setItem('pracownia_depprev',JSON.stringify(m))}

// zmiana zapisanego zlecenia przez funkcję fn(rec); zwraca poprzednią wersję
function mutRec(k,fn){
  var db=getDB(),prev=db[k];if(!prev)return null;
  var old=cloneRec(prev),rec=cloneRec(prev),base=prev.updatedAt||0;
  fn(rec);rec.dateIn=ensYr(rec.dateIn);rec.dateOut=ensYr(rec.dateOut);rec.updatedAt=Date.now();
  db[k]=rec;saveDB(db);qChg('upsert',{item:Object.assign({},rec,{key:k}),base:base});
  return old;
}
function stLabel(s){return s==='anulowane'?'Anulowane':s==='odebrane'?'Odebrane':s==='gotowe'?'Gotowe':'Przyjęte'}
function setStatus(k,st,quiet){
  var db=getDB();if(!db[k])return;
  var old=mutRec(k,function(r){if(st==='odebrane'&&r.status!=='odebrane')stampOut(r);else if(st!=='odebrane'&&r.status==='odebrane')unstampOut(r);if(st==='gotowe'&&r.status!=='gotowe')r.readyAt=Date.now();else if(st==='przyjeto')r.readyAt=0;r.status=st;if(st==='gotowe'&&!r.smsInfo)r.smsInfo='📵 Bez SMS'});
  updCnt();refUrg();rndAll();
  if(ldKey===k){
    if(st==='odebrane'){clrForm()}else refreshStatusUI(k);
  }
  var xs=(st==='odebrane'&&db[k].phone)?['✉️ Wyślij potwierdzenie odbioru',function(){pickSms(k)}]:[];
  if(!quiet)toast('Zlecenie '+(db[k].cardNo||'')+': '+stLabel(st),function(){
    var cur=getDB()[k];if(!cur)return;
    mutRec(k,function(r){r.status=old.status;r.smsInfo=old.smsInfo;r.smsInSent=old.smsInSent;r.smsOutSent=old.smsOutSent;r.outAt=old.outAt||0;r.payOut=old.payOut||'';r.readyAt=old.readyAt||0});
    updCnt();refUrg();rndAll();if(ldKey===k)refreshStatusUI(k);
  },xs.length?12000:undefined,xs[0],xs[1]);
}
function refreshStatusUI(k){
  var i=getDB()[k];if(!i)return;
  var b=document.getElementById('sBadge');b.innerText=stLabel(i.status);b.classList.add('active');
  document.getElementById('deposit').value=i.deposit||'';updDue();updSmsB(i);renderStBox(k,i);
}
function setPaid(k,on){
  var i=getDB()[k];if(!i)return;
  var p=numVal(i.price);
  if(on&&!(p>0)){alert('Najpierw wpisz cenę zlecenia i zapisz je.');renderStBox(k,i);return}
  var m=depMap();
  if(on){m[k]=i.deposit||'';saveDepMap(m)}
  var old=mutRec(k,function(r){r.deposit=on?String(p):(m[k]||'')});
  rndAll();refreshStatusUI(k);
  toast(on?'Oznaczono jako opłacone':'Zdjęto oznaczenie „opłacone”',function(){
    mutRec(k,function(r){r.deposit=old.deposit});rndAll();refreshStatusUI(k);
  });
}
function setSmsFlag(k,which,on){
  var old=mutRec(k,function(r){if(which==='in'){r.smsInSent=on;if(on)r.smsInfo='✉️ SMS Przyjęto'}else{r.smsOutSent=on;if(on)r.smsInfo='✉️ SMS Gotowe'}});
  if(!old)return;rndAll();refreshStatusUI(k);
}
// „Wydaj klientowi” = zapłacone w całości + odebrane + zamknięcie formularza (bez SMS-a, z „Cofnij”)
function issueNow(k){pickAsk(k,function(){issueDo(k)})}
function issueDo(k){
  var i=getDB()[k];if(!i)return;
  var old=mutRec(k,function(r){if(r.status!=='odebrane')stampOut(r);r.status='odebrane';if(!r.smsInfo)r.smsInfo='📵 Bez SMS'});
  updCnt();refUrg();rndAll();
  if(ldKey===k)clrForm();
  toast('Wydano klientowi — zlecenie '+(i.cardNo&&i.cardNo!=='Brak nr'?i.cardNo:''),function(){
    if(!getDB()[k])return;
    mutRec(k,function(r){r.status=old.status;r.deposit=old.deposit;r.smsInfo=old.smsInfo;r.outAt=old.outAt||0;r.payOut=old.payOut||''});
    updCnt();refUrg();rndAll();
  },12000,i.phone?'✉️ Wyślij potwierdzenie odbioru':undefined,i.phone?function(){pickSms(k)}:undefined);
}
// przycisk statusu „Gotowe” w polu statusu: po zmianie pyta, czy wysłać SMS (przy „Odebrane” nigdy nic nie wysyłamy)
function pickAsk(k,fn){
  var i=getDB()[k];if(!i)return;
  var due=calcDue(i.price,i.deposit)||0,nr=(i.cardNo&&i.cardNo!=='Brak nr')?' '+i.cardNo:'';
  var other=function(){fn();mutRec(k,function(r){r.extra=Object.assign({},r.extra||{},{pickBy:'other'})})};
  if(due>0)uiShow('Klient dopłaca '+due+' zł.\nWydać zlecenie'+nr+'?',[
    {label:'Przyjęto '+due+' zł\nodbiera klient',cls:'ui-yes',fn:fn},
    {label:'Przyjęto '+due+' zł\nodebrała inna osoba',cls:'ui-yes',fn:other},
    {label:'Wróć',cls:'ui-no'}]);
  else uiShow('Wydać zlecenie'+nr+'?'+(numVal(i.price)>0?'\n\n✓ Opłacone w całości':''),[
    {label:'Wydaj klientowi',cls:'ui-yes',fn:fn},
    {label:'Wydaj innej osobie',cls:'ui-yes',fn:other},
    {label:'Wróć',cls:'ui-no'}]);
}
function pillStatus(k,s){
  var i=getDB()[k],was=i&&i.status;
  if(s==='odebrane'&&was!=='odebrane'){pickAsk(k,function(){setStatus(k,s)});return}
  setStatus(k,s);
  if(s==='gotowe'&&was!=='gotowe'&&i&&i.phone&&!i.smsOutSent){
    askYN('Zlecenie'+(i.cardNo&&i.cardNo!=='Brak nr'?' '+i.cardNo:'')+' oznaczone jako gotowe.\n\nWysłać klientowi SMS?',function(){qRdy(k,true)},'Wyślij SMS');
  }
}
// panel szybkich akcji na górze po wczytaniu istniejącej karty
function renderQa(k,i){
  var el=document.getElementById('qaBox');if(!el)return;
  el.className='qa-box';el.removeAttribute('data-blk');
  if(!k||!i||i.status==='odebrane'||i.status==='anulowane'){el.style.display='none';el.innerHTML='';return}
  var ek=esc(k),nm=(typeof cliName==='function')?cliName(i.phone):'';
  var line=[(i.cardNo&&i.cardNo!=='Brak nr')?'<b>'+esc(i.cardNo)+'</b>':'',nm?esc(nm):'',i.desc?esc(i.desc):'',i.svc?esc(i.svc):'',i.dateOut?'termin '+esc(ensYr(i.dateOut)):''].filter(Boolean).join(' · ');
  var b='';
  if(i.status!=='gotowe'||!i.smsOutSent){
    if(i.phone)b+='<button type="button" class="qa-btn qa-rdy" data-k="'+ek+'" onclick="qRdy(this.dataset.k)">'+(i.status==='gotowe'?'✉️ Wyślij SMS „gotowe”':'✅ Gotowe i wyślij SMS')+'</button>';
    else if(i.status!=='gotowe')b+='<button type="button" class="qa-btn qa-rdy" data-k="'+ek+'" onclick="mkRdy0(this.dataset.k)">✅ Gotowe</button>';
  }
  if(i.phone)b+='<a class="qa-btn qa-call" href="tel:'+esc(String(i.phone).replace(/\s+/g,''))+'">'+ico('phone','s')+' Zadzwoń do klienta</a>';
  b+='<button type="button" class="qa-btn qa-issue" data-k="'+ek+'" onclick="issueNow(this.dataset.k)">🤝 Wydaj klientowi</button>';
  var dueQ=calcDue(i.price,i.deposit),big='';
  if(numVal(i.price)>0){big=dueQ>0?'<div class="due-big">💰 KLIENT DOPŁACA<b>'+dueQ+' zł</b><small>cena '+numVal(i.price)+' zł'+(numVal(i.deposit)>0?' − zadatek '+numVal(i.deposit)+' zł':'')+'</small></div>':'<div class="due-big paid">✓ OPŁACONE W CAŁOŚCI<small>nic nie trzeba dopłacać</small></div>'}
  b=b.replace('🤝 Wydaj klientowi','🤝 Wydaj klientowi'+(dueQ>0?' <small style="font-weight:600">(przyjąłem '+dueQ+' zł)</small>':''));
  el.innerHTML='<div class="qa-t">'+line+'</div>'+big+b;
  el.style.display='block';
}


// zielony pasek dla zlecenia odebranego + rozbicie płatności
function payBreak(i){
  var p=numVal(i.price),d=numVal(i.deposit),po=numVal(i.payOut);
  if(!(p>0))return'';
  var rows='<div><span>Cena całkowita</span><b>'+p+' zł</b></div>';
  if(d>0)rows+='<div><span>Zadatek (przy przyjęciu)</span><b>'+d+' zł</b></div>';
  if(po>0)rows+='<div><span>Dopłacono przy odbiorze</span><b>'+po+' zł</b></div>';
  return'<div class="pay-br">'+rows+'</div>';
}
function inOutLine(i){
  var a=ensYr(i.dateIn)+(i.timeIn?', '+i.timeIn:'');
  return'przyjęto '+esc(a)+(i.status==='odebrane'?' → odebrano '+(i.outAt?esc(fmtHM(i.outAt)):esc(fmtHM(i.updatedAt||Date.now()))+' (przybliżone)'):'');
}
function outBox(i,k){
  if(i.status!=='odebrane')return i.timeIn?'<div class="out-in">🕐 Przyjęto '+esc(ensYr(i.dateIn))+', '+esc(i.timeIn)+'</div>':'';
  return'<div class="out-ok">🤝 <b>Odebrane '+(i.outAt?esc(fmtHM(i.outAt)):esc(fmtHM(i.updatedAt||Date.now()))+' (przybliżone)')+'</b><br>✓ Opłacone w całości</div>'+payBreak(i)+(i.timeIn?'<div class="out-in">przyjęto '+esc(ensYr(i.dateIn))+', '+esc(i.timeIn)+'</div>':'')+(i.phone&&k?'<button type="button" class="act" style="background:#0d9488;margin-top:6px" data-k="'+esc(k)+'" onclick="pickSms(this.dataset.k)">✉️ '+(i.extra&&i.extra.smsPickAt?'Potwierdzenie odbioru wysłano — wyślij ponownie':'Wyślij potwierdzenie odbioru')+'</button>':'');
}
function renderStBox(k,i){
  if(typeof renderQa==='function')renderQa(k,i);
  var el=document.getElementById('stBox');if(!el)return;
  if(!k||!i){el.style.display='none';el.innerHTML='';return}
  var due=calcDue(i.price,i.deposit),paid=numVal(i.price)>0&&due===0,ek=esc(k);
  if(i.status==='anulowane'){el.innerHTML='<div class="out-ok canc">❌ <b>Zlecenie anulowane'+(i.extra&&i.extra.cancelAt?' '+esc(fmtHM(i.extra.cancelAt)):'')+'</b>'+(numVal(i.deposit)>0?'<br>Zadatek '+numVal(i.deposit)+' zł: '+esc(cancTxt(i)):'')+'</div><button type="button" class="act" style="background:#7c3aed;margin-top:6px" data-k="'+ek+'" onclick="blkUncancel(this.dataset.k)">↩️ Cofnij anulowanie</button>';el.style.display='block';return}
  if(i.status==='odebrane'){paid=true;due=0}
  var ord=['przyjeto','gotowe','odebrane'],cur=Math.max(0,ord.indexOf(i.status));
  var pills=ord.map(function(s,ix){
    var reached=ix<=cur,tick=reached?'✓ ':'',sm=(s==='gotowe'&&i.smsOutSent)?' ✉️':'';
    return'<button type="button" class="st-pill'+(reached?' on':'')+(ix===cur?' cur':'')+'" data-k="'+ek+'" data-s="'+s+'" onclick="pillStatus(this.dataset.k,this.dataset.s)">'+tick+stLabel(s)+sm+'</button>'}).join('');
  var issue=i.status!=='odebrane'?'<button type="button" class="act issue" data-k="'+ek+'" onclick="issueNow(this.dataset.k)">🤝 WYDAJ KLIENTOWI'+(due>0?'<small>do zapłaty: '+due+' zł</small>':(paid?'<small>opłacone</small>':''))+'</button>':'';
  el.innerHTML=outBox(i,k)+'<div class="st-t">Zlecenie zapisane — status i opłaty</div>'+
    '<div class="st-pills">'+pills+'</div>'+
    '<label class="chk"><input type="checkbox" '+(paid?'checked':'')+' data-k="'+ek+'" onchange="setPaid(this.dataset.k,this.checked)"> ✔ Opłacone w całości</label>'+
    '<label class="chk"><input type="checkbox" '+(i.smsInSent?'checked':'')+' data-k="'+ek+'" onchange="setSmsFlag(this.dataset.k,\'in\',this.checked)"> SMS „przyjęto” został wysłany</label>'+
    '<label class="chk"><input type="checkbox" '+(i.smsOutSent?'checked':'')+' data-k="'+ek+'" onchange="setSmsFlag(this.dataset.k,\'out\',this.checked)"> SMS „gotowe” został wysłany</label>';
  el.style.display='block';
}

// po zapisie bez SMS: pasek „Cofnij”
function toastSaved(k,prev,arch){
  toast('Zapisano zlecenie '+(getDB()[k]?getDB()[k].cardNo:''),function(){
    var db=getDB();
    if(prev){
      mutRec(k,function(r){Object.keys(r).forEach(function(x){delete r[x]});Object.assign(r,cloneRec(prev))});
      if(arch)delNow(arch,false);
    }else delNow(k,false);
    updCnt();refUrg();rndAll();
    if(ldKey===k){if(prev)loadRec(k,getDB()[k]);else clrForm()}
  });
}
