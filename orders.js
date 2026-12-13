function isUrg(i){if(i.status==='gotowe'||i.status==='odebrane')return false;var d=diffDays(i.dateOut);return d!==null&&d<=2}
function refUrg(){var u=Object.values(getDB()).filter(isUrg);document.getElementById('uCnt').innerText=u.length;var b=document.getElementById('uBan');if(!u.length){b.style.display='none';return}b.classList.toggle('overdue',u.some(function(x){return diffDays(x.dateOut)<0}));document.getElementById('ubT').innerText='⏰ Pilne zlecenia: '+u.length+' (≤2 dni)';document.getElementById('ubL').innerHTML=u.slice(0,3).map(function(x){var c=ensYr(x.dateOut),d=diffDays(c),w=d<0?'po terminie ('+c+')':d===0?'DZISIAJ ('+c+')':d===1?'JUTRO ('+c+')':'za 2 dni ('+c+')';return'• <b>'+esc(x.cardNo)+'</b>'+(x.desc?' ('+esc(x.desc)+')':'')+' — '+w}).join('<br>');b.style.display='block'}
function openUrgent(){swTab('list');setFlt('urgent')}
function updCnt(){document.getElementById('oCnt').innerText=Object.values(getDB()).filter(function(i){return i.status!=='odebrane'}).length}
function swTab(t){
  stpScan();
  var V={form:'vForm',list:'vList',szuk:'vSzuk'},T={form:'tForm',list:'tList',szuk:'tSzuk'};
  Object.keys(V).forEach(function(k){document.getElementById(V[k]).style.display=(k===t)?'block':'none';document.getElementById(T[k]).classList.toggle('active',k===t)});
  if(t==='list')rndList();if(t==='szuk')rndSzuk();
  if(t!=='form')syncCloud(false);
}
function rstFlds(){['phone','cname','desc','notes','dateOut','price','deposit'].forEach(function(id){document.getElementById(id).value=''});cnAuto='';document.getElementById('dateIn').value=fmtPL(new Date());selSvc=[];priceTouched=false;renderSvc();rndItemQuick();updDue();ldKey=null;reuseKey=null;updSmsB(null);chkClient();renderStBox(null)}
function updSmsB(r){var bi=document.getElementById('bIn'),bo=document.getElementById('bOut');if(r&&(r.smsInSent||r.smsInfo==='✉️ SMS Przyjęto')){bi.innerHTML='📥 SMS PRZYJĘTO<br><small style="font-size:10px">(wysłano)</small>';bi.classList.add('sent')}else{bi.innerHTML='📥 SMS PRZYJĘTO';bi.classList.remove('sent')}if(r&&(r.smsOutSent||(r.status==='gotowe'&&r.smsInfo==='✉️ SMS Gotowe'))){bo.innerHTML='✅ SMS GOTOWE<br><small style="font-size:10px">(wysłano)</small>';bo.classList.add('sent')}else if(!r){bo.innerHTML='✅ SMS GOTOWE<br><small style="font-size:10px">(najpierw zapisz zlecenie)</small>';bo.classList.remove('sent');bo.style.opacity='.45'}else{bo.innerHTML='✅ SMS GOTOWE';bo.classList.remove('sent')}if(r)bo.style.opacity=''}
function loadRec(k,i){ldKey=k;document.getElementById('cardNo').value=(i.cardNo&&i.cardNo!=='Brak nr')?i.cardNo:'';document.getElementById('cInfo').innerText=detType(document.getElementById('cardNo').value);document.getElementById('phone').value=i.phone||'';cnAuto='';document.getElementById('cname').value=cliName(i.phone);cnAuto=document.getElementById('cname').value;document.getElementById('dateIn').value=ensYr(i.dateIn)||fmtPL(new Date());document.getElementById('dateOut').value=ensYr(i.dateOut);document.getElementById('price').value=i.price||'';document.getElementById('deposit').value=i.deposit||'';document.getElementById('desc').value=i.desc||'';document.getElementById('notes').value=i.notes||'';selSvc=parseSvc(i.svc);priceTouched=true;renderSvc();rndItemQuick();updDue();chkClient();var b=document.getElementById('sBadge');b.innerText=i.status==='odebrane'?'Odebrane':i.status==='gotowe'?'Gotowe':'Przyjęte';b.classList.add('active');updSmsB(i);renderStBox(k,i)}
var reuseKey=null;
function chkCard(v){
  document.getElementById('cInfo').innerText=detType(v);
  var k=v.trim().toLowerCase(),b=document.getElementById('sBadge');reuseKey=null;
  if(!k){if(ldKey!==null)rstFlds();b.innerText='Nowa karta';b.classList.remove('active');updSmsB(null);return}
  var db=getDB(),r=db[k];
  var qb=document.getElementById('qaBox');
  if(qb&&r&&r.status==='odebrane'&&ldKey!==k&&qb.getAttribute('data-blk')===k)return;   // ten sam panel już pokazany - nie przerysowuj (zgubiłby kliknięcie)
  if(qb&&qb.getAttribute('data-blk')){qb.removeAttribute('data-blk');qb.className='qa-box';qb.style.display='none';qb.innerHTML=''}
  if(r&&r.status==='odebrane'&&ldKey!==k){
    if(ldKey!==null)rstFlds();
    reuseKey=k;b.innerText='Odebrane';b.classList.remove('active');updSmsB(null);
    document.getElementById('cInfo').innerText='⛔ Karta już wydana';
    qb.setAttribute('data-blk',k);qb.className='qa-box qa-block';qb.style.display='block';
    qb.innerHTML='<div class="qa-t">⛔ Ta karta została już wydana klientowi'+(r.outAt?': <b>'+esc(fmtHM(r.outAt))+'</b>':'')+' ('+esc('przyjęto '+ensYr(r.dateIn)+(r.timeIn?', '+r.timeIn:''))+(cliName(r.phone)?', '+esc(cliName(r.phone)):'')+(r.desc?', '+esc(r.desc):'')+').<br>Nie można założyć na niej nowego zlecenia.</div><button type="button" class="qa-btn" data-k="'+esc(k)+'" onclick="blkShow(this.dataset.k)">📄 Pokaż zlecenie</button><button type="button" class="qa-btn" data-k="'+esc(k)+'" onclick="blkReopen(this.dataset.k)">↩️ Otwórz ponownie</button><button type="button" class="qa-btn" onclick="clrForm()">✖ Zamknij</button>';
    return}
  if(r)loadRec(k,r);
  else{if(ldKey!==null)rstFlds();b.innerText='Nowa karta';b.classList.remove('active');updSmsB(null)}
}
function blkShow(k){var r=getDB()[k];if(r)loadRec(k,r)}
function blkReopen(k){askYN('Otworzyć to zlecenie ponownie?\n(status wróci na „Przyjęte”)',function(){setStatus(k,'przyjeto');var r=getDB()[k];if(r)loadRec(k,r)})}
function procOrd(act,force){
  stpScan();
  var cn=document.getElementById('cardNo').value.trim(),ph=document.getElementById('phone').value.trim().replace(/\s+/g,''),di=ensYr(document.getElementById('dateIn').value.trim()),doU=ensYr(document.getElementById('dateOut').value.trim()),pr=document.getElementById('price').value.trim(),dp=document.getElementById('deposit').value.trim(),ds=document.getElementById('desc').value.trim(),nt=document.getElementById('notes').value.trim(),sv=selSvc.join(', '),cnm=document.getElementById('cname').value.trim();
  if(!ph&&!cn){alert('Wpisz nr karty lub telefon!');return}
  if((act==='sms_in'||act==='sms_out')&&!ph){alert('Wpisz telefon klienta!');return}
  var db=getDB(),k=(ldKey||cn||(ph+'-'+Date.now())).toLowerCase(),pv=db[k]||{},arch=null;
  if(!ldKey&&pv.status==='odebrane'){alert('Ta karta została już wydana klientowi.\nNie można założyć na niej nowego zlecenia.\nUżyj „Pokaż zlecenie” albo „Otwórz ponownie”.');return}
  var base=pv.updatedAt||0,undoSnap=pv.cardNo||pv.phone?JSON.parse(JSON.stringify(pv)):null;
  // ta sama karta użyta ponownie po odebraniu: stare zlecenie zostaje w historii
  if(!ldKey&&pv.status==='odebrane'){arch=k+'~'+(pv.updatedAt||Date.now());db[arch]=pv;pv={}}
  if(!force&&act==='sms_in'&&(pv.smsInSent||pv.smsInfo==='✉️ SMS Przyjęto')){askYN('SMS „przyjęto” już wysłano.\n\nWysłać ponownie z aktualnymi kwotami? Wiadomość zacznie się od „Aktualizacja zlecenia…”.',function(){procOrd(act,true)},'Wyślij ponownie');return}
  if(!force&&act==='sms_out'&&(pv.smsOutSent||(pv.status==='gotowe'&&pv.smsInfo==='✉️ SMS Gotowe'))){askYN('SMS „gotowe” już wysłano. Wysłać ponownie?',function(){procOrd(act,true)},'Wyślij ponownie');return}
  if(act==='sms_out'&&!ldKey&&!pv.cardNo&&!pv.phone){alert('To zlecenie nie jest jeszcze zapisane.\nNajpierw zapisz je jako przyjęte („SMS PRZYJĘTO” albo „Zapisz”). SMS „Gotowe” można wysłać dopiero potem.');return}
  if(!force&&act==='sms_out'){
    var rc=pv.updatedAt&&(Date.now()-pv.updatedAt)<600000;
    askYN('Wysłać klientowi SMS, że zlecenie'+(cn?' '+cn:'')+' jest GOTOWE do odbioru?'+(rc?'\n\n⚠️ To zlecenie zmieniono przed chwilą. Na pewno gotowe?':''),function(){procOrd(act,true)},'Wyślij SMS');return}
  var isNew=!pv.cardNo&&!pv.phone,upd=!!(act==='sms_in'&&(pv.smsInSent||pv.smsInfo==='✉️ SMS Przyjęto'));
  var rdy=(act==='sms_out')||(act!=='sms_in'&&pv.status==='gotowe'),nst=act==='sms_in'?'przyjeto':(rdy?'gotowe':(pv.status||'przyjeto')),slg=pv.smsInfo||'📵 Bez SMS';
  var rec={cardNo:cn||pv.cardNo||'Brak nr',phone:ph||pv.phone||'',dateIn:di||ensYr(pv.dateIn)||'',dateOut:doU||ensYr(pv.dateOut)||'',price:pr,deposit:dp,desc:ds,svc:sv,notes:nt,status:nst,smsInfo:slg,smsInSent:Boolean(pv.smsInSent),smsOutSent:Boolean(pv.smsOutSent),smsInAt:pv.smsInAt||0,smsOutAt:pv.smsOutAt||0,readyAt:nst==='gotowe'?((pv.status==='gotowe'&&pv.readyAt)||Date.now()):0,timeIn:pv.timeIn||((pv.cardNo||pv.phone)?'':nowHM()),outAt:pv.outAt||0,payOut:pv.payOut||'',updatedAt:Date.now()};
  var archOld=arch?db[arch]:null;
  db[k]=rec;saveDB(db);
  if(rec.phone&&cnm)saveClientName(rec.phone,cnm);
  if(arch)qChg('upsert',{item:Object.assign({},archOld,{key:arch}),base:0});
  qChg('upsert',{item:Object.assign({},rec,{key:k}),base:arch?(archOld.updatedAt||0):base});
  if(isNew)useCat(ds,selSvc.slice());
  loadRec(k,rec);updCnt();refUrg();
  if(act==='no_sms'){toastSaved(k,undoSnap,arch);return}
  smsAsk(k,act==='sms_in'?'in':'out');
  window.location.href='sms:'+ph+'?body='+encodeURIComponent(buildSms(act==='sms_in'?'in':'out',rec,upd));
}
function setFlt(f){curFlt=f;['fAll','fUrg','fAct','fRdy','fPck','fNos'].forEach(function(id,i){document.getElementById(id).classList.toggle('active',['all','urgent','active','ready','picked','nosms'][i]===f)});rndList()}
function rndList(){
  var ro=false;
  var its=Object.entries(getDB()).map(function(e){return Object.assign({},e[1],{key:e[0]})}).sort(function(a,b){return(b.updatedAt||0)-(a.updatedAt||0)});
  var flt=its.filter(function(i){if(curFlt==='all'&&i.status==='odebrane')return false;if(curFlt==='urgent'&&!isUrg(i))return false;if(curFlt==='active'&&(i.status==='gotowe'||i.status==='odebrane'))return false;if(curFlt==='ready'&&i.status!=='gotowe')return false;if(curFlt==='picked'&&i.status!=='odebrane')return false;if(curFlt==='nosms'&&(i.status==='odebrane'||!i.phone||i.smsInSent||i.smsOutSent))return false;return true});
  var c=document.getElementById('oListC');
  if(!flt.length){c.innerHTML='<div style="text-align:center;color:#64748b;padding:24px">Brak zleceń.</div>';return}
  c.innerHTML=flt.map(cardHtml).join('');
}
// jedna karta zlecenia (lista i wyszukiwarka)
function cardHtml(i){
  var ro=false;
    var rdy=i.status==='gotowe',pck=i.status==='odebrane',urg=isUrg(i),co=ensYr(i.dateOut),df=diffDays(co);
    var st=pck?'🤝 ODEBRANE':rdy?'✅ GOTOWE':'📥 PRZYJĘTE';
    if(urg)st=df<0?'⚠️ PO TERMINIE':df===0?'⏰ DZIŚ':'⏰ ZA '+df+' DNI';
    var cc=pck?'picked':rdy?'ready':(urg?'urgent':''),sm=i.smsInfo||(rdy?'✉️ SMS Gotowe':'✉️ SMS Przyjęto');if(!i.smsInSent&&!i.smsOutSent&&/Bez SMS/.test(sm))sm='<span class="no-sms">📵 Bez SMS</span>';
    var p=numVal(i.price),d=numVal(i.deposit),due=calcDue(i.price,i.deposit);
    var payHtml='';
    if(i.price){
      var left=d>0?('Cena: <b>'+p+' zł</b> • Zadatek: <b>'+d+' zł</b>'):('Cena: <b>'+p+' zł</b>');if(pck&&numVal(i.payOut)>0)left+=' • Dopłata: <b>'+numVal(i.payOut)+' zł</b>';
      var right=(due===0||pck)?'<span class="oc-due zero">OPŁACONE</span>':'<span class="oc-due">Do '+(d>0?'dopłaty':'zapłaty')+': '+due+' zł</span>';
      payHtml='<div class="oc-pay"><span>'+left+'</span>'+right+'</div>';
    }
    var k=esc(i.key);
    var act=ro?'':'<div class="oc-a">'+
      (i.phone?'<a href="tel:'+esc(i.phone)+'" data-k="'+k+'" onclick="mkCall(this.dataset.k)" class="oc-b oc-call">📞</a>':'')+
      (!pck&&i.phone?'<button class="oc-b oc-ready" data-k="'+k+'" onclick="qRdy(this.dataset.k)">✅ SMS</button>':'')+
      (!rdy&&!pck&&!i.phone?'<button class="oc-b oc-rdy0" data-k="'+k+'" onclick="mkRdy0(this.dataset.k)">✅ Gotowe</button>':'')+
      (rdy?'<button class="oc-b oc-pick" data-k="'+k+'" onclick="mkPck(this.dataset.k)">🤝 Odebrane</button>':'')+
      '<button class="oc-b oc-edit" data-k="'+k+'" onclick="edOrd(this.dataset.k)">✏️</button>'+
      '<button class="oc-b oc-del" data-k="'+k+'" onclick="delOrd(this.dataset.k)">🗑️</button></div>';
    return'<div class="o-card '+cc+'">'+'<div class="oc-body" data-k="'+k+'" onclick="openDet(this.dataset.k)">'+
      '<div class="oc-t"><span class="oc-n">'+esc(i.cardNo||'Brak nr')+'</span><span class="oc-s">'+st+'</span></div>'+((pck||i.timeIn)?'<div class="oc-hm">'+inOutLine(i)+'</div>':'')+
      (cliName(i.phone)?'<div class="oc-nm">👤 '+esc(cliName(i.phone))+'</div>':'')+
      '<div class="oc-row"><b>'+esc(i.desc||'Zlecenie krawieckie')+'</b><span>'+(i.phone?'📞 '+esc(i.phone):'')+'</span></div>'+
      (i.svc?'<div class="oc-svc">🧵 '+esc(i.svc)+'</div>':'')+
      (i.notes?'<div class="oc-no">📝 '+esc(i.notes)+'</div>':'')+
      payHtml+
      '<div class="oc-dt"><span>'+(i.dateIn?'Przyjęto: '+ensYr(i.dateIn):'')+'</span><span>'+(co?'Odbiór: <b>'+co+'</b>':'')+' • '+sm+'</span></div>'+
      '</div>'+act+'</div>';
}
function mkCall(k){var db=getDB();if(db[k]){var b=db[k].updatedAt||0;db[k].smsInfo='📞 Dzwoniono';db[k].updatedAt=Date.now();saveDB(db);qChg('upsert',{item:Object.assign({},db[k],{key:k}),base:b})}}
function mkRdy0(k){setStatus(k,'gotowe')}
function mkPck(k){pickAsk(k,function(){setStatus(k,'odebrane')})}
function qRdy(k,force){var db=getDB(),i=db[k];if(!i||!i.phone)return;if(!force&&(i.smsOutSent||(i.status==='gotowe'&&i.smsInfo==='✉️ SMS Gotowe'))){askYN('SMS „gotowe” już wysłano. Wysłać ponownie?',function(){qRdy(k,true)},'Wyślij ponownie');return}if(!force){var rc=i.updatedAt&&(Date.now()-i.updatedAt)<600000;askYN('Wysłać klientowi SMS, że zlecenie'+(i.cardNo&&i.cardNo!=='Brak nr'?' '+i.cardNo:'')+' jest GOTOWE do odbioru?'+(rc?'\n\n⚠️ To zlecenie zmieniono przed chwilą. Na pewno gotowe?':''),function(){qRdy(k,true)},'Wyślij SMS');return}
var b=i.updatedAt||0;if(i.status!=='gotowe')i.readyAt=Date.now();i.status='gotowe';i.dateIn=ensYr(i.dateIn);i.dateOut=ensYr(i.dateOut);i.updatedAt=Date.now();saveDB(db);qChg('upsert',{item:Object.assign({},i,{key:k}),base:b});rndAll();if(ldKey===k)refreshStatusUI(k);smsAsk(k,'out');window.location.href='sms:'+i.phone+'?body='+encodeURIComponent(buildSms('out',i))}
function edOrd(k){var i=getDB()[k];if(!i)return;loadRec(k,i);swTab('form')}
function delOrd(k){askYN('Zlecenie trafi do kosza (na 30 dni) i będzie można je przywrócić. Usunąć?',function(){delNow(k,true)},'Usuń')}
function delNow(k,withUndo){var db=getDB(),snap=db[k];if(!snap)return;delete db[k];saveDB(db);qChg('delete',{key:k});if(ldKey===k)clrForm();updCnt();refUrg();rndAll();if(withUndo)toast('Zlecenie '+(snap.cardNo||'')+' usunięte',function(){undoDel(k,snap)})}
function undoDel(k,snap){var db=getDB();snap=JSON.parse(JSON.stringify(snap));snap.updatedAt=Date.now();db[k]=snap;saveDB(db);qChg('restore',{key:k,updatedAt:snap.updatedAt});updCnt();refUrg();rndAll()}
function clrForm(){stpScan();document.getElementById('cardNo').value='';rstFlds();document.getElementById('cInfo').innerText='Zeskanuj QR lub wpisz numer karty';document.getElementById('sBadge').innerText='Nowa karta';document.getElementById('sBadge').classList.remove('active');if(window.history.replaceState)window.history.replaceState({},'',window.location.pathname)}

// ---- potwierdzenie wysłania SMS (aplikacja nie wie, czy wiadomość faktycznie poszła) ----
function smsAsk(k,kind){try{localStorage.setItem('pracownia_sms_pending',JSON.stringify({k:k,kind:kind,t:Date.now()}))}catch(e){}}
function smsDone(k,kind){
  mutRec(k,function(r){
    if(kind==='in'){r.smsInSent=true;r.smsInAt=Date.now();if(!r.smsOutSent)r.smsInfo='✉️ SMS Przyjęto'}
    else{r.smsOutSent=true;r.smsOutAt=Date.now();r.smsInfo='✉️ SMS Gotowe'}
  });
  updCnt();refUrg();rndAll();if(ldKey===k)refreshStatusUI(k);
}
function smsPendingCheck(){
  var s;try{s=JSON.parse(localStorage.getItem('pracownia_sms_pending')||'null')}catch(e){s=null}
  if(!s)return;
  if(Date.now()-s.t<2000)return;
  try{localStorage.removeItem('pracownia_sms_pending')}catch(e){}
  if(Date.now()-s.t>43200000)return;
  var i=getDB()[s.k];if(!i)return;
  var nm=(i.cardNo&&i.cardNo!=='Brak nr')?' '+i.cardNo:'';
  askYN('Czy SMS „'+(s.kind==='in'?'przyjęto':'gotowe')+'” do klienta (zlecenie'+nm+') został wysłany?\n\nTak = oznaczę jako wysłany.\nNie = zlecenie zostaje bez SMS (zobaczysz je w filtrze „Bez SMS”).',function(){smsDone(s.k,s.kind)},'Tak, wysłany');
}
document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(smsPendingCheck,500)});
window.addEventListener('focus',function(){setTimeout(smsPendingCheck,500)});
window.addEventListener('pageshow',function(){setTimeout(smsPendingCheck,500)});
// gdy aplikacja SMS otworzyła się „nad” programem (strona nie została ukryta), pytamy przy pierwszym dotknięciu ekranu
document.addEventListener('pointerdown',function(ev){if(ev.target&&ev.target.closest&&ev.target.closest('#uiDlg'))return;smsPendingCheck()},true);
setTimeout(smsPendingCheck,1200);

// ---- karta podglądu zlecenia (po kliknięciu na liście) ----
function detT(label,ts,fallback){return'<div class="det-ev'+(ts||fallback?'':' off')+'"><span>'+label+'</span><b>'+(ts?esc(fmtHM(ts)):(fallback||'—'))+'</b></div>'}
function openDet(k){
  var i=getDB()[k];if(!i)return;
  var m=document.getElementById('detMod');if(!m)return;
  var nm=cliName(i.phone),p=numVal(i.price),d=numVal(i.deposit),po=numVal(i.payOut),out=i.status==='odebrane',due=calcDue(i.price,i.deposit);
  var stl=out?'🤝 ODEBRANE':i.status==='gotowe'?'✅ GOTOWE':'📥 PRZYJĘTE',ek=esc(k);
  var h='<div class="det-h"><div><div class="det-n">'+esc((i.cardNo&&i.cardNo!=='Brak nr')?i.cardNo:'Brak numeru')+'</div>'+(nm?'<div class="det-nm">👤 '+esc(nm)+'</div>':'')+(i.phone?'<div class="det-ph">📞 '+esc(i.phone)+'</div>':'')+'</div><span class="det-st '+(out?'picked':i.status==='gotowe'?'ready':'new')+'">'+stl+'</span></div>';
  h+='<div class="det-sec"><div class="det-l">Rzecz</div><div class="det-v">'+esc(i.desc||'—')+'</div></div>';
  if(i.notes)h+='<div class="det-sec det-note"><div class="det-l">📝 Opis rzeczy (tylko dla mnie)</div><div class="det-v">'+esc(i.notes)+'</div></div>';
  h+='<div class="det-sec det-svc"><div class="det-l">Usługi — co ma być zrobione</div><div class="det-v">'+(i.svc?esc(i.svc):'—')+'</div></div>';
  if(p>0){
    h+='<div class="det-sec"><div class="det-l">Rozliczenie</div><div class="pay-br"><div><span>Cena całkowita</span><b>'+p+' zł</b></div>'+(d>0?'<div><span>Zadatek</span><b>'+d+' zł</b></div>':'')+(out&&po>0?'<div><span>Dopłata przy odbiorze</span><b>'+po+' zł</b></div>':'')+(out||due===0?'<div><span>Status</span><b style="color:#15803d">✓ Opłacone</b></div>':'<div><span>Do '+(d>0?'dopłaty':'zapłaty')+'</span><b style="color:#b45309">'+due+' zł</b></div>')+'</div></div>';
  }
  h+='<div class="det-sec"><div class="det-l">Historia zlecenia</div>';
  var inAt=ensYr(i.dateIn)+(i.timeIn?', '+i.timeIn:'');
  h+='<div class="det-ev"><span>🕐 Przyjęto</span><b>'+esc(inAt||'—')+'</b></div>';
  h+=detT('✉️ SMS „przyjęto”',i.smsInAt,i.smsInSent?'wysłano':'📵 nie wysłano');
  if(i.status==='gotowe'||out||i.readyAt)h+=detT('✅ Gotowe',i.readyAt,'—');
  if(i.status==='gotowe'||out||i.smsOutSent)h+=detT('✉️ SMS „gotowe”',i.smsOutAt,i.smsOutSent?'wysłano':'📵 nie wysłano');
  if(out)h+=detT('🤝 Odebrano',i.outAt,'—');
  if(i.dateOut)h+='<div class="det-ev"><span>📅 Umówiony odbiór</span><b>'+esc(ensYr(i.dateOut))+'</b></div>';
  h+='</div>';
  h+='<div class="m-btns det-btns"><button class="act blue" data-k="'+ek+'" onclick="closeDet();edOrd(this.dataset.k)">✏️ Edytuj</button>'+(i.phone?'<a class="act call" style="text-align:center;text-decoration:none;padding-top:14px" href="tel:'+esc(String(i.phone).replace(/\s+/g,''))+'">📞 Zadzwoń</a>':'')+'</div>';
  h+='<div class="m-btns">'+(out?'<button class="act" style="background:#7c3aed" data-k="'+ek+'" onclick="closeDet();blkReopen(this.dataset.k)">↩️ Otwórz ponownie</button>':'')+'<button class="act" style="background:#b91c1c" data-k="'+ek+'" onclick="closeDet();delOrd(this.dataset.k)">🗑️ Usuń</button><button class="act" style="background:#64748b" onclick="closeDet()">Zamknij</button></div>';
  document.getElementById('detBody').innerHTML=h;m.style.display='flex';
}
function closeDet(){var m=document.getElementById('detMod');if(m)m.style.display='none'}
try{updSmsB(null)}catch(e){}
