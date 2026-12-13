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
function issueNow(k){setStatus(k,'odebrane')}

function renderStBox(k,i){
  var el=document.getElementById('stBox');if(!el)return;
  if(!k||!i){el.style.display='none';el.innerHTML='';return}
  var due=calcDue(i.price,i.deposit),paid=numVal(i.price)>0&&due===0,ek=esc(k);
  var pills=['przyjeto','gotowe','odebrane'].map(function(s){
    return'<button type="button" class="st-pill'+(i.status===s?' on':'')+'" data-k="'+ek+'" data-s="'+s+'" onclick="setStatus(this.dataset.k,this.dataset.s)">'+stLabel(s)+'</button>'}).join('');
  var issue=i.status!=='odebrane'?'<button type="button" class="act issue" data-k="'+ek+'" onclick="issueNow(this.dataset.k)">🤝 WYDAJ KLIENTOWI'+(due>0?'<small>do zapłaty: '+due+' zł</small>':(paid?'<small>opłacone</small>':''))+'</button>':'';
  el.innerHTML='<div class="st-t">Zlecenie zapisane — status i opłaty</div>'+issue+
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
