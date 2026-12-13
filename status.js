// Pole statusu zlecenia (przyjęte / gotowe / odebrane, opłacone, znaczniki SMS), szybkie wydawanie i „Cofnij”
function cloneRec(r){return JSON.parse(JSON.stringify(r||{}))}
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
function stLabel(s){return s==='odebrane'?'Odebrane':s==='gotowe'?'Gotowe':'Przyjęte'}
function setStatus(k,st,quiet){
  var db=getDB();if(!db[k])return;
  var old=mutRec(k,function(r){r.status=st;if(st==='gotowe'&&!r.smsInfo)r.smsInfo='📵 Bez SMS'});
  updCnt();refUrg();rndAll();
  if(ldKey===k){
    if(st==='odebrane'){clrForm()}else refreshStatusUI(k);
  }
  if(!quiet)toast('Zlecenie '+(db[k].cardNo||'')+': '+stLabel(st),function(){
    var cur=getDB()[k];if(!cur)return;
    mutRec(k,function(r){r.status=old.status;r.smsInfo=old.smsInfo;r.smsInSent=old.smsInSent;r.smsOutSent=old.smsOutSent});
    updCnt();refUrg();rndAll();if(ldKey===k)refreshStatusUI(k);
  });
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
function issueNow(k){
  var i=getDB()[k];if(!i)return;
  var p=numVal(i.price),m=depMap();
  var old=mutRec(k,function(r){if(p>0){m[k]=r.deposit||'';r.deposit=String(p)}r.status='odebrane';if(!r.smsInfo)r.smsInfo='📵 Bez SMS'});
  saveDepMap(m);
  updCnt();refUrg();rndAll();
  if(ldKey===k)clrForm();
  toast('Wydano klientowi — zlecenie '+(i.cardNo&&i.cardNo!=='Brak nr'?i.cardNo:''),function(){
    if(!getDB()[k])return;
    mutRec(k,function(r){r.status=old.status;r.deposit=old.deposit;r.smsInfo=old.smsInfo});
    updCnt();refUrg();rndAll();
  });
}
// przycisk statusu „Gotowe” w polu statusu: po zmianie pyta, czy wysłać SMS (przy „Odebrane” nigdy nic nie wysyłamy)
function pillStatus(k,s){
  var i=getDB()[k],was=i&&i.status;
  setStatus(k,s);
  if(s==='gotowe'&&was!=='gotowe'&&i&&i.phone&&!i.smsOutSent){
    askYN('Zlecenie'+(i.cardNo&&i.cardNo!=='Brak nr'?' '+i.cardNo:'')+' oznaczone jako gotowe.\n\nWysłać klientowi SMS?',function(){qRdy(k,true)},'Wyślij SMS');
  }
}
// panel szybkich akcji na górze po wczytaniu istniejącej karty
function renderQa(k,i){
  var el=document.getElementById('qaBox');if(!el)return;
  el.className='qa-box';el.removeAttribute('data-blk');
  if(!k||!i||i.status==='odebrane'){el.style.display='none';el.innerHTML='';return}
  var ek=esc(k),nm=(typeof cliName==='function')?cliName(i.phone):'';
  var line=[(i.cardNo&&i.cardNo!=='Brak nr')?'<b>'+esc(i.cardNo)+'</b>':'',nm?esc(nm):'',i.desc?esc(i.desc):'',i.svc?esc(i.svc):'',i.dateOut?'termin '+esc(ensYr(i.dateOut)):''].filter(Boolean).join(' · ');
  var b='';
  if(i.status!=='gotowe'||!i.smsOutSent){
    if(i.phone)b+='<button type="button" class="qa-btn qa-rdy" data-k="'+ek+'" onclick="qRdy(this.dataset.k)">'+(i.status==='gotowe'?'✉️ Wyślij SMS „gotowe”':'✅ Gotowe i wyślij SMS')+'</button>';
    else if(i.status!=='gotowe')b+='<button type="button" class="qa-btn qa-rdy" data-k="'+ek+'" onclick="mkRdy0(this.dataset.k)">✅ Gotowe</button>';
  }
  if(i.phone)b+='<a class="qa-btn qa-call" href="tel:'+esc(String(i.phone).replace(/\s+/g,''))+'">📞 Zadzwoń do klienta</a>';
  b+='<button type="button" class="qa-btn qa-issue" data-k="'+ek+'" onclick="issueNow(this.dataset.k)">🤝 Wydaj klientowi</button>';
  el.innerHTML='<div class="qa-t">'+line+'</div>'+b;
  el.style.display='block';
}


function renderStBox(k,i){
  if(typeof renderQa==='function')renderQa(k,i);
  var el=document.getElementById('stBox');if(!el)return;
  if(!k||!i){el.style.display='none';el.innerHTML='';return}
  var due=calcDue(i.price,i.deposit),paid=numVal(i.price)>0&&due===0,ek=esc(k);
  var ord=['przyjeto','gotowe','odebrane'],cur=Math.max(0,ord.indexOf(i.status));
  var pills=ord.map(function(s,ix){
    var reached=ix<=cur,tick=reached?'✓ ':'',sm=(s==='gotowe'&&i.smsOutSent)?' ✉️':'';
    return'<button type="button" class="st-pill'+(reached?' on':'')+(ix===cur?' cur':'')+'" data-k="'+ek+'" data-s="'+s+'" onclick="pillStatus(this.dataset.k,this.dataset.s)">'+tick+stLabel(s)+sm+'</button>'}).join('');
  var issue=i.status!=='odebrane'?'<button type="button" class="act issue" data-k="'+ek+'" onclick="issueNow(this.dataset.k)">🤝 WYDAJ KLIENTOWI'+(due>0?'<small>do zapłaty: '+due+' zł</small>':(paid?'<small>opłacone</small>':''))+'</button>':'';
  el.innerHTML='<div class="st-t">Zlecenie zapisane — status i opłaty</div>'+issue+
    '<div class="st-pills">'+pills+'</div>'+
    (i.phone?'<a class="act call" href="tel:'+esc(String(i.phone).replace(/\s+/g,''))+'" style="display:block;text-align:center;text-decoration:none;margin:2px 0 6px">📞 ZADZWOŃ DO KLIENTA</a>':'')+
    (!i.smsInSent&&!i.smsOutSent?'<div class="st-nosms"><span class="nosms-ck">✔</span> 📵 Zapisano bez SMS <small>— klient jeszcze nie dostał powiadomienia</small></div>':'')+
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
