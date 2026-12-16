(window.__v=window.__v||{})['orders.js']='1216-C';
function isUrg(i){if(i.status==='gotowe'||i.status==='odebrane'||i.status==='anulowane')return false;var d=diffDays(i.dateOut);return d!==null&&d<=2}
function refUrg(){var u=Object.values(getDB()).filter(isUrg);document.getElementById('uCnt').innerText=u.length;var b=document.getElementById('uBan');if(!u.length){b.style.display='none';return}b.classList.toggle('overdue',u.some(function(x){return diffDays(x.dateOut)<0}));document.getElementById('ubT').innerText='⏰ Pilne zlecenia: '+u.length+' (≤2 dni)';document.getElementById('ubL').innerHTML=u.slice(0,3).map(function(x){var c=ensYr(x.dateOut),d=diffDays(c),w=d<0?'po terminie ('+c+')':d===0?'DZISIAJ ('+c+')':d===1?'JUTRO ('+c+')':'za 2 dni ('+c+')';return'• <b>'+esc(x.cardNo)+'</b>'+(x.desc?' ('+esc(x.desc)+')':'')+' — '+w}).join('<br>');b.style.display='block'}
function openUrgent(){swTab('list');setFlt('urgent')}
function updCnt(){document.getElementById('oCnt').innerText=Object.values(getDB()).filter(function(i){return i.status!=='odebrane'&&i.status!=='anulowane'}).length}
function swTab(t){
  stpScan();
  var V={form:'vForm',list:'vList',szuk:'vSzuk'},T={form:'tForm',list:'tList',szuk:'tSzuk'};
  Object.keys(V).forEach(function(k){document.getElementById(V[k]).style.display=(k===t)?'block':'none';document.getElementById(T[k]).classList.toggle('active',k===t)});
  if(t==='list')rndList();if(t==='szuk')rndSzuk();
  if(t!=='form')syncCloud(false);
}
function rstFlds(){['phone','cname','desc','notes','dateOut','price','deposit'].forEach(function(id){document.getElementById(id).value=''});cnAuto='';document.getElementById('dateIn').value=fmtPL(new Date());selSvc=[];priceTouched=false;renderSvc();rndItemQuick();updDue();ldKey=null;reuseKey=null;updSmsB(null);chkClient();renderStBox(null)}
function updSmsB(r){var bi=document.getElementById('bIn'),bo=document.getElementById('bOut');if(r&&(r.smsInSent||r.smsInfo==='✉️ SMS Przyjęto')){bi.innerHTML='<i>'+ico('mail')+'</i>SMS przyjęto<small style="font-size:11px;display:block">(wysłano)</small>';bi.classList.add('sent')}else{bi.innerHTML='<i>'+ico('mail')+'</i>SMS przyjęto';bi.classList.remove('sent')}if(r&&(r.smsOutSent||(r.status==='gotowe'&&r.smsInfo==='✉️ SMS Gotowe'))){bo.innerHTML='<i>'+ico('mail')+'</i>SMS gotowe<small style="font-size:11px;display:block">(wysłano)</small>';bo.classList.add('sent')}else if(!r){bo.innerHTML='<i>'+ico('mail')+'</i>SMS gotowe';bo.classList.remove('sent');bo.style.opacity='.45'}else{bo.innerHTML='<i>'+ico('mail')+'</i>SMS gotowe';bo.classList.remove('sent')}if(r)bo.style.opacity='';if(typeof phBtns==='function')phBtns()}
function loadRec(k,i){ldKey=k;document.getElementById('cardNo').value=(i.cardNo&&i.cardNo!=='Brak nr')?i.cardNo:'';document.getElementById('cInfo').innerText=detType(document.getElementById('cardNo').value);document.getElementById('phone').value=i.phone||'';cnAuto='';document.getElementById('cname').value=cliName(i.phone);cnAuto=document.getElementById('cname').value;document.getElementById('dateIn').value=ensYr(i.dateIn)||fmtPL(new Date());document.getElementById('dateOut').value=ensYr(i.dateOut);document.getElementById('price').value=i.price||'';document.getElementById('deposit').value=i.deposit||'';document.getElementById('desc').value=i.desc||'';document.getElementById('notes').value=i.notes||'';selSvc=parseSvc(i.svc);priceTouched=true;renderSvc();rndItemQuick();updDue();chkClient();var b=document.getElementById('sBadge');b.innerText=stLabel(i.status);b.classList.add('active');updSmsB(i);renderStBox(k,i)}
var reuseKey=null;
function chkCard(v){
  document.getElementById('cInfo').innerText=detType(v);
  var k=v.trim().toLowerCase(),b=document.getElementById('sBadge');reuseKey=null;
  if(!k){var lr=ldKey!==null?getDB()[ldKey]:null;if(ldKey!==null&&!(lr&&(!lr.cardNo||lr.cardNo==='Brak nr')))rstFlds();b.innerText='Nowa karta';b.classList.remove('active');updSmsB(null);return}
  var db=getDB(),r=db[k];
  var qb=document.getElementById('qaBox');
  var blk=!!(r&&(r.status==='odebrane'||r.status==='anulowane'));
  if(qb&&blk&&ldKey!==k&&qb.getAttribute('data-blk')===k)return;   // ten sam panel już pokazany - nie przerysowuj (zgubiłby kliknięcie)
  if(qb&&qb.getAttribute('data-blk')){qb.removeAttribute('data-blk');qb.className='qa-box';qb.style.display='none';qb.innerHTML=''}
  if(blk&&ldKey!==k){
    var can=r.status==='anulowane',ek=esc(k),vd=isVoid(r);
    if(ldKey!==null)rstFlds();
    reuseKey=k;b.innerText=vd?'Wycofana':can?'Anulowane':'Odebrane';b.classList.remove('active');updSmsB(null);
    document.getElementById('cInfo').innerText=vd?'⛔ Karta wycofana':can?'⛔ Karta anulowana':'⛔ Karta już wydana';
    qb.setAttribute('data-blk',k);qb.className='qa-box qa-block';qb.style.display='block';
    var who=(cliName(r.phone)?', '+esc(cliName(r.phone)):'')+(r.desc?', '+esc(r.desc):'');
    if(vd){
      qb.innerHTML='<div class="qa-t">⛔ Ta karta została WYCOFANA'+(r.extra.voidAt?' <b>'+esc(fmtHM(r.extra.voidAt))+'</b>':'')+'.<br>Wyrzuć ją i nie używaj.</div>'+
        '<button type="button" class="qa-btn" data-k="'+ek+'" onclick="voidFree(this.dataset.k)">♻️ Zwolnij numer (użyję ponownie)</button>'+
        '<button type="button" class="qa-btn" onclick="clrForm()">✖ Zamknij</button>';
      return}
    qb.innerHTML=(can
      ?'<div class="qa-t">⛔ Ta karta została ANULOWANA'+(r.extra&&r.extra.cancelAt?' <b>'+esc(fmtHM(r.extra.cancelAt))+'</b>':'')+who+'.<br>Wyrzuć ją i nie używaj. Nie można założyć na niej nowego zlecenia.</div>'
      :'<div class="qa-t">⛔ Ta karta została już wydana klientowi'+(r.outAt?': <b>'+esc(fmtHM(r.outAt))+'</b>':'')+' ('+esc('przyjęto '+ensYr(r.dateIn)+(r.timeIn?', '+r.timeIn:''))+who+').<br>Nie można założyć na niej nowego zlecenia.</div>')+
      '<button type="button" class="qa-btn" data-k="'+ek+'" onclick="blkShow(this.dataset.k)">📄 Pokaż zlecenie</button>'+
      (can?'<button type="button" class="qa-btn" data-k="'+ek+'" onclick="blkUncancel(this.dataset.k)">↩️ Cofnij anulowanie</button>':'<button type="button" class="qa-btn" data-k="'+ek+'" onclick="blkReopen(this.dataset.k)">🔁 Poprawka (otwórz ponownie)</button>')+
      '<button type="button" class="qa-btn" onclick="clrForm()">✖ Zamknij</button>';
    return}
  if(r)loadRec(k,r);
  else{var lr2=ldKey!==null?getDB()[ldKey]:null;if(ldKey!==null&&!(lr2&&(!lr2.cardNo||lr2.cardNo==='Brak nr')))rstFlds();b.innerText='Nowa karta';b.classList.remove('active');updSmsB(null)}
}
function blkShow(k){var r=getDB()[k];if(r)loadRec(k,r)}
// ---- poprawka po wydaniu: stare zlecenie zostaje zamrożone w historii, na tym samym numerze karty powstaje nowe ----
var fixKey=null;
function blkReopen(k){
  var r=getDB()[k];if(!r||r.status!=='odebrane')return;
  fixKey=k;document.getElementById('fixNr').innerText=(r.cardNo&&r.cardNo!=='Brak nr')?r.cardNo:'';
  document.getElementById('fixWhat').value='';document.getElementById('fixAdd').value='';
  document.getElementById('fixMod').style.display='flex';
}
function closeFix(){document.getElementById('fixMod').style.display='none';fixKey=null}
function fixGo(){
  var k=fixKey,db=getDB(),old=db[k];if(!old||old.status!=='odebrane'){closeFix();return}
  var what=document.getElementById('fixWhat').value.trim().replace(/\s+/g,' '),add=numVal(document.getElementById('fixAdd').value);
  if(!what){alert('Wpisz, co poprawiamy (np. „nogawki za krótkie”).');return}
  closeFix();
  var arch=k+'~'+(old.outAt||old.updatedAt||Date.now());while(db[arch])arch+='x';
  var frozen=cloneRec(old),now=Date.now(),n=((old.extra&&old.extra.fix)||0)+1;
  var nrec={cardNo:old.cardNo,phone:old.phone,dateIn:fmtPL(new Date()),dateOut:'',price:add>0?String(add):'',deposit:'',desc:old.desc||'',svc:old.svc||'',
    notes:'🔁 Poprawka: '+what+(old.notes?' · '+old.notes:''),status:'przyjeto',smsInfo:'📵 Bez SMS',smsInSent:false,smsOutSent:false,smsInAt:0,smsOutAt:0,readyAt:0,
    timeIn:nowHM(),outAt:0,payOut:'',extra:{fix:n,fixWhat:what,fixFromIn:ensYr(old.dateIn),fixFromOut:old.outAt||0},updatedAt:now};
  db[arch]=frozen;db[k]=nrec;saveDB(db);
  qChg('upsert',{item:Object.assign({},frozen,{key:arch}),base:0});
  qChg('upsert',{item:Object.assign({},nrec,{key:k}),base:old.updatedAt||0});
  if(typeof clrForm==='function'&&ldKey&&ldKey!==k)clrForm();
  swTab('form');loadRec(k,nrec);updCnt();refUrg();rndAll();
  toast('Otwarto poprawkę nr '+n+' — zlecenie '+(old.cardNo||''),function(){
    var d=getDB();delete d[arch];d[k]=Object.assign(cloneRec(old),{updatedAt:Date.now()});saveDB(d);
    qChg('delete',{key:arch});qChg('upsert',{item:Object.assign({},d[k],{key:k}),base:nrec.updatedAt});
    updCnt();refUrg();rndAll();if(ldKey===k)clrForm();
  },12000);
}
function roundsOf(k){
  var b=String(k).split('~')[0],db=getDB(),l=[];
  Object.keys(db).forEach(function(x){if(x.split('~')[0]===b)l.push(Object.assign({},db[x],{key:x}))});
  l.sort(function(a,c){var pa=a.key.indexOf('~')>-1?0:1,pc=c.key.indexOf('~')>-1?0:1;if(pa!==pc)return pa-pc;return(a.outAt||a.updatedAt||0)-(c.outAt||c.updatedAt||0)});
  return l;
}
// ---- anulowanie zlecenia (klient zabiera rzecz bez usługi); numer karty zostaje „spalony” ----
function cancelOrd(k){
  var i=getDB()[k];if(!i)return;
  var nr=(i.cardNo&&i.cardNo!=='Brak nr')?' '+i.cardNo:'';
  if(i.status==='odebrane'){alert('To zlecenie zostało już wydane klientowi, więc nie da się go anulować.\nJeśli klient przyniósł rzecz do poprawki, użyj „Poprawka (otwórz ponownie)”.');return}
  if(i.status==='anulowane'){alert('To zlecenie jest już anulowane.');return}
  var dep=numVal(i.deposit);
  if(dep>0)uiShow('Anulować zlecenie'+nr+'?\nKlient zabiera rzecz bez wykonania usługi.\n\nCo z zadatkiem '+dep+' zł?',[{label:'Wróć',cls:'ui-no'},{label:'Oddaję cały zadatek ('+dep+' zł)',cls:'ui-yes',fn:function(){cancelDo(k,dep)}},{label:'Oddaję część zadatku…',cls:'ui-yes',fn:function(){refAsk(k)}},{label:'Zadatek zostaje u mnie',cls:'ui-yes',fn:function(){cancelDo(k,0)}}]);
  else askYN('Anulować zlecenie'+nr+'?\nKlient zabiera rzecz bez wykonania usługi.\nNumer karty zostaje „spalony” — nie da się go użyć drugi raz.',function(){cancelDo(k,0)},'Tak, anuluj');
}
var refKey=null;
function refAsk(k){var i=getDB()[k];if(!i)return;refKey=k;var d=numVal(i.deposit);document.getElementById('refInfo').innerText='Zadatek: '+d+' zł. Ile oddajesz klientowi?';var e=document.getElementById('refAmt');e.value='';e.setAttribute('max',d);document.getElementById('refMod').style.display='flex'}
function refClose(){document.getElementById('refMod').style.display='none';refKey=null}
function refGo(){
  var k=refKey,i=getDB()[k];if(!i){refClose();return}
  var d=numVal(i.deposit),v=numVal(document.getElementById('refAmt').value);
  if(!(v>0)||v>d){alert('Wpisz kwotę od 1 do '+d+' zł.');return}
  refClose();cancelDo(k,v);
}
function cancelDo(k,refund){
  var i0=getDB()[k];if(!i0)return;
  var dep=numVal(i0.deposit),rf=Math.min(dep,Math.max(0,Number(refund)||0));
  var old=mutRec(k,function(r){r.status='anulowane';r.extra=Object.assign({},r.extra||{},{cancelAt:Date.now(),refund:rf,cancelKeep:rf<dep})});
  updCnt();refUrg();rndAll();if(ldKey===k)clrForm();
  toast('Zlecenie '+(i0.cardNo||'')+' anulowane',function(){
    mutRec(k,function(r){r.status=old.status;r.extra=old.extra||{}});updCnt();refUrg();rndAll();
  },12000);
  var after=function(){if(i0.phone)askYN('Wysłać klientowi SMS o anulowaniu zlecenia?',function(){cancSms(k)},'Wyślij SMS')};
  if(rf>0)uiShow('💸 ODDAJ KLIENTOWI '+rf+' zł\n\nZlecenie '+(i0.cardNo||'')+' jest anulowane.'+(dep-rf>0?'\nPozostałe '+(dep-rf)+' zł zostaje u Ciebie.':''),[{label:'Oddałem',cls:'ui-yes',fn:after}]);
  else after();
}
function voidFree(k){askYN('Zwolnić numer tej karty? Będzie można zakładać na niej nowe zlecenia.',function(){var db=getDB();delete db[k];saveDB(db);qChg('delete',{key:k});clrForm();rndAll()},'Tak, zwolnij')}
function blkUncancel(k){
  askYN('Cofnąć anulowanie? Zlecenie wróci jako „Przyjęte”.',function(){
    mutRec(k,function(r){r.status='przyjeto';var e=Object.assign({},r.extra||{});delete e.cancelAt;delete e.cancelKeep;delete e.refund;r.extra=e});
    updCnt();refUrg();rndAll();var r=getDB()[k];if(r)loadRec(k,r);
  },'Tak, cofnij');
}
function sendKindSms(k,kind){var i=getDB()[k];if(!i||!i.phone){alert('Brak telefonu klienta.');return}smsAsk(k,kind);window.location.href='sms:'+i.phone+'?body='+encodeURIComponent(buildSms(kind,i))}
function pickSms(k){sendKindSms(k,'pick')}
function cancSms(k){sendKindSms(k,'canc')}
function procOrd(act,force){
  stpScan();
  var cn=document.getElementById('cardNo').value.trim(),ph=document.getElementById('phone').value.trim().replace(/\s+/g,''),di=ensYr(document.getElementById('dateIn').value.trim()),doU=ensYr(document.getElementById('dateOut').value.trim()),pr=document.getElementById('price').value.trim(),dp=document.getElementById('deposit').value.trim(),ds=document.getElementById('desc').value.trim(),nt=document.getElementById('notes').value.trim(),sv=selSvc.join(', '),cnm=document.getElementById('cname').value.trim();
  if(!ph&&!cn){alert('Wpisz nr karty lub telefon!');return}
  if((act==='sms_in'||act==='sms_out')&&!ph){alert('Wpisz telefon klienta!');return}
  var db=getDB(),k=(ldKey||cn||(ph+'-'+Date.now())).toLowerCase(),pv=db[k]||{},arch=null;
  if(!ldKey&&(pv.status==='odebrane'||pv.status==='anulowane')){alert(pv.status==='anulowane'?'Ta karta została anulowana.\nWyrzuć ją i nie używaj.':'Ta karta została już wydana klientowi.\nNie można założyć na niej nowego zlecenia.\nUżyj „Pokaż zlecenie” albo „Poprawka”.');return}
  var base=pv.updatedAt||0,undoSnap=pv.cardNo||pv.phone?JSON.parse(JSON.stringify(pv)):null;
  // ta sama karta użyta ponownie po odebraniu: stare zlecenie zostaje w historii
  if(!ldKey&&pv.status==='odebrane'){arch=k+'~'+(pv.updatedAt||Date.now());db[arch]=pv;pv={}}
  if(!force&&act==='sms_in'&&(pv.smsInSent||pv.smsInfo==='✉️ SMS Przyjęto')){askYN('SMS „przyjęto” już wysłano.\n\nWysłać ponownie z aktualnymi kwotami? Wiadomość zacznie się od „Aktualizacja zlecenia…”.',function(){procOrd(act,true)},'Wyślij ponownie');return}
  if(!force&&act==='sms_out'&&(pv.smsOutSent||(pv.status==='gotowe'&&pv.smsInfo==='✉️ SMS Gotowe'))){askYN('SMS „gotowe” już wysłano. Wysłać ponownie?',function(){procOrd(act,true)},'Wyślij ponownie');return}
  if(act==='sms_out'&&!ldKey&&!pv.cardNo&&!pv.phone){alert('To zlecenie nie jest jeszcze zapisane.\nNajpierw zapisz je jako przyjęte („SMS przyjęto” albo „Zapisz bez SMS”). SMS „Gotowe” można wysłać dopiero potem.');return}
  if(!force&&act==='sms_out'){
    var rc=pv.updatedAt&&(Date.now()-pv.updatedAt)<600000;
    askYN('Wysłać klientowi SMS, że zlecenie'+(cn?' '+cn:'')+' jest GOTOWE do odbioru?'+(rc?'\n\n⚠️ To zlecenie zmieniono przed chwilą. Na pewno gotowe?':''),function(){procOrd(act,true)},'Wyślij SMS');return}
  var isNew=!pv.cardNo&&!pv.phone,upd=!!(act==='sms_in'&&(pv.smsInSent||pv.smsInfo==='✉️ SMS Przyjęto'));
  var rdy=(act==='sms_out')||(act!=='sms_in'&&pv.status==='gotowe'),nst=act==='sms_in'?'przyjeto':(rdy?'gotowe':(pv.status||'przyjeto')),slg=pv.smsInfo||'📵 Bez SMS';
  var rec={cardNo:cn||pv.cardNo||'Brak nr',phone:ph||pv.phone||'',dateIn:di||ensYr(pv.dateIn)||'',dateOut:doU||ensYr(pv.dateOut)||'',price:pr,deposit:dp,desc:ds,svc:sv,notes:nt,status:nst,smsInfo:slg,smsInSent:Boolean(pv.smsInSent),smsOutSent:Boolean(pv.smsOutSent),smsInAt:pv.smsInAt||0,smsOutAt:pv.smsOutAt||0,readyAt:nst==='gotowe'?((pv.status==='gotowe'&&pv.readyAt)||Date.now()):0,timeIn:pv.timeIn||((pv.cardNo||pv.phone)?'':nowHM()),outAt:pv.outAt||0,payOut:pv.payOut||'',extra:priceExtra(pv,pr),updatedAt:Date.now()};
  var archOld=arch?db[arch]:null;
  db[k]=rec;saveDB(db);
  if(rec.phone&&cnm)saveClientName(rec.phone,cnm);
  if(arch)qChg('upsert',{item:Object.assign({},archOld,{key:arch}),base:0});
  qChg('upsert',{item:Object.assign({},rec,{key:k}),base:arch?(archOld.updatedAt||0):base});
  if(isNew)useCat(ds,selSvc.slice());
  loadRec(k,rec);updCnt();refUrg();if(typeof focusCard==='function')focusCard(true);
  if(act==='no_sms'){toastSaved(k,undoSnap,arch);return}
  var goSms=function(){smsAsk(k,act==='sms_in'?'in':'out');window.location.href='sms:'+ph+'?body='+encodeURIComponent(buildSms(act==='sms_in'?'in':'out',rec,upd))};
  phGuard(ph,goSms);
}
function setFlt(f){curFlt=f;['fAll','fUrg','fAct','fRdy','fPck','fNos'].forEach(function(id,i){document.getElementById(id).classList.toggle('active',['all','urgent','active','ready','picked','nosms'][i]===f)});rndList()}
function rndList(){
  var ro=false;
  var its=Object.entries(getDB()).map(function(e){return Object.assign({},e[1],{key:e[0]})}).sort(function(a,b){return(b.updatedAt||0)-(a.updatedAt||0)});
  var flt=its.filter(function(i){if(isVoid(i))return false;if(curFlt==='all'&&(i.status==='odebrane'||i.status==='anulowane'))return false;if(curFlt==='urgent'&&!isUrg(i))return false;if(curFlt==='active'&&(i.status==='gotowe'||i.status==='odebrane'||i.status==='anulowane'))return false;if(curFlt==='ready'&&i.status!=='gotowe')return false;if(curFlt==='picked'&&i.status!=='odebrane'&&i.status!=='anulowane')return false;if(curFlt==='nosms'&&(i.status==='odebrane'||i.status==='anulowane'||!i.phone||i.smsInSent||i.smsOutSent||(i.extra&&i.extra.callAt)))return false;return true});
  var c=document.getElementById('oListC');
  if(!flt.length){c.innerHTML='<div style="text-align:center;color:#64748b;padding:24px">Brak zleceń.</div>';return}
  c.innerHTML=flt.map(cardHtml).join('');
}
// jedna karta zlecenia (lista i wyszukiwarka)
function cardHtml(i){
  var ro=false;
    var rdy=i.status==='gotowe',pck=i.status==='odebrane',can=i.status==='anulowane',urg=isUrg(i),co=ensYr(i.dateOut),df=diffDays(co);
    var st=can?'❌ ANULOWANE':pck?'🤝 ODEBRANE':rdy?'✅ GOTOWE':'📥 PRZYJĘTE';
    if(urg)st=df<0?'⚠️ PO TERMINIE':df===0?'⏰ DZIŚ':'⏰ ZA '+df+' DNI';
    var cc=(can?'canceled':pck?'picked':rdy?'ready':(urg?'urgent':''))+(i.extra&&i.extra.fix?' fixc':''),sm=i.smsInfo||(rdy?'✉️ SMS Gotowe':'✉️ SMS Przyjęto');if(!i.smsInSent&&!i.smsOutSent&&i.extra&&i.extra.callAt)sm='<span class="call-ok">'+ico('phone','s')+' Zadzwoniono '+fmtHM(i.extra.callAt)+'</span>';else if(!i.smsInSent&&!i.smsOutSent&&/Bez SMS/.test(sm))sm='<span class="no-sms">📵 Bez SMS</span>';
    var p=numVal(i.price),d=numVal(i.deposit),due=calcDue(i.price,i.deposit);
    var payHtml='';
    if(can){if(numVal(i.deposit)>0)payHtml='<div class="oc-pay"><span>Zadatek: <b>'+numVal(i.deposit)+' zł</b></span><span class="oc-due zero">'+esc(cancTxt(i))+'</span></div>'}
    else if(i.price){
      var left=d>0?('Cena: <b>'+p+' zł</b> • Zadatek: <b>'+d+' zł</b>'):('Cena: <b>'+p+' zł</b>');if(pck&&numVal(i.payOut)>0)left+=' • Dopłata: <b>'+numVal(i.payOut)+' zł</b>';
      var right=(due===0||pck)?'<span class="oc-due zero">OPŁACONE</span>':'<span class="oc-due">Do '+(d>0?'dopłaty':'zapłaty')+': '+due+' zł</span>';
      payHtml='<div class="oc-pay"><span>'+left+'</span>'+right+'</div>';
    }
    var k=esc(i.key);
    var act=ro?'':'<div class="oc-a">'+
      '<button class="oc-b oc-edit ib" data-k="'+k+'" onclick="edOrd(this.dataset.k)"><i>'+ico('pencil')+'</i>Edytuj</button>'+
      ((pck||can)?'':'<button class="oc-b oc-del ib" data-k="'+k+'" onclick="cancelOrd(this.dataset.k)"><i>'+ico('x')+'</i>Anuluj</button>')+'</div>';
    return'<div class="o-card '+cc+'">'+'<div class="oc-body" data-k="'+k+'" onclick="openDet(this.dataset.k)">'+
      '<div class="oc-t"><span class="oc-n">'+esc(i.cardNo||'Brak nr')+(i.extra&&i.extra.fix?' <small class="fix-tag">🔁 Poprawka '+i.extra.fix+'</small>':'')+(String(i.key).indexOf('~')>-1?' <small class="fix-tag old">📁 wcześniejsza runda</small>':'')+'</span><span class="oc-s">'+st+'</span></div>'+((pck||i.timeIn)?'<div class="oc-hm">'+inOutLine(i)+'</div>':'')+
      (cliName(i.phone)?'<div class="oc-nm">👤 '+esc(cliName(i.phone))+'</div>':(i.extra&&i.extra.prevPhone?'<div class="oc-nm">👤 '+esc(i.extra.prevName||'')+' <small>(dawny numer '+esc(cliFmt(i.extra.prevPhone))+')</small></div>':''))+
      '<div class="oc-row"><b>'+esc(i.desc||'Zlecenie krawieckie')+'</b><span>'+(i.phone?''+ico('phone','s')+' '+esc(i.phone):'')+'</span></div>'+
      (i.svc?'<div class="oc-svc">🧵 '+esc(i.svc)+'</div>':'')+
      (i.notes?'<div class="oc-no">📝 '+esc(i.notes)+'</div>':'')+
      payHtml+
      '<div class="oc-dt"><span>'+(i.dateIn?'Przyjęto: '+ensYr(i.dateIn):'')+'</span><span>'+(co?'Odbiór: <b>'+co+'</b>':'')+' • '+sm+'</span></div>'+
      '</div>'+(ro?'':pgBar(i))+act+'</div>';
}
// ---- pasek postępu na karcie ----
function pgBar(i){
  var st=i.status;if(st==='anulowane')return'';
  var k=esc(i.key),rdy=st==='gotowe',pck=st==='odebrane',x=i.extra||{},ph=!!i.phone,fx=!!x.fix;
  var inOk=!!(i.smsInSent||i.smsInfo==='✉️ SMS Przyjęto');
  var outOk=!!(i.smsOutSent||(rdy&&i.smsInfo==='✉️ SMS Gotowe'));
  var callOk=!!(x.callAt&&(!i.readyAt||x.callAt>=i.readyAt));
  var nOn=pck?true:rdy?(outOk||callOk):inOk;
  var nLab=pck?'Powiadom.':rdy?(outOk?'SMS wysł.':callOk?'Telefon':'Powiadom.'):(inOk?'SMS wysł.':'Powiadom.');
  var gOn=rdy||pck,oOn=pck;
  var nAct=!pck&&ph&&!nOn,gAct=st==='przyjeto'&&(nOn||!ph),oAct=rdy;
  function seg(on,act,lab,step,click){
    return'<div class="pg-s'+(on?' on':'')+(act?' act':'')+(click?' clk':'')+'"'+(click?' data-k="'+k+'" data-s="'+step+'" onclick="pgTap(this.dataset.k,this.dataset.s)"':'')+'><i></i><span>'+lab+'</span></div>';
  }
  var h='';
  if(fx&&x.fixFromOut){var d=new Date(x.fixFromOut);h+='<div class="pg-old"><span>Wcześniej: odebrane '+String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')+'</span><b></b><span>✓</span></div>'}
  h+='<div class="pg'+(pck?' pg-done':'')+(fx?' pg-fix':'')+'">'+seg(true,false,'Przyjęte','p',false)+seg(nOn,nAct,nLab,'n',ph&&!pck)+seg(gOn,gAct,'Gotowe','g',st==='przyjeto')+seg(oOn,oAct,'Odebrane','o',rdy)+'</div>';
  return h;
}
function pgTap(k,s){
  var i=getDB()[k];if(!i)return;
  if(s==='g'){pillStatus(k,'gotowe');return}
  if(s==='o'){mkPck(k);return}
  if(s!=='n'||!i.phone)return;
  var rdy=i.status==='gotowe',nr=(i.cardNo&&i.cardNo!=='Brak nr')?' '+i.cardNo:'';
  var sent=rdy?(i.smsOutSent||i.smsInfo==='✉️ SMS Gotowe'):(i.smsInSent||i.smsInfo==='✉️ SMS Przyjęto');
  var at=rdy?i.smsOutAt:i.smsInAt;
  var info=sent?('SMS „'+(rdy?'gotowe':'przyjęto')+'” już wysłano'+(at?' '+fmtHM(at):'')+'.\n\n'):'';
  uiShow('Powiadomić klienta'+nr+'?\n\n'+info+(sent?'Możesz wysłać SMS jeszcze raz albo zadzwonić.':'Wyślij SMS albo zadzwoń.'),[
    {label:sent?'Wyślij SMS ponownie':'Wyślij SMS',cls:'ui-yes',fn:function(){rdy?qRdy(k,true):qIn(k,true)}},
    {label:'Zadzwoń',cls:'ui-yes',fn:function(){if(rdy)smsAsk(k,'call');window.location.href='tel:'+i.phone}},
    {label:'Wróć',cls:'ui-no'}]);
}
function qIn(k,force){
  var i=getDB()[k];if(!i||!i.phone)return;
  if(!force&&(i.smsInSent||i.smsInfo==='✉️ SMS Przyjęto')){askYN('SMS „przyjęto” już wysłano. Wysłać ponownie z aktualnymi kwotami?',function(){qIn(k,true)},'Wyślij ponownie');return}
  phGuard(i.phone,function(){smsAsk(k,'in');window.location.href='sms:'+i.phone+'?body='+encodeURIComponent(buildSms('in',i,!!(i.smsInSent||i.smsInfo==='✉️ SMS Przyjęto')))});
}
function mkCall(k){var i=getDB()[k];if(i&&i.status==='gotowe')smsAsk(k,'call')}
function mkRdy0(k){setStatus(k,'gotowe')}
function mkPck(k){pickAsk(k,function(){setStatus(k,'odebrane')})}
function qRdy(k,force){var db=getDB(),i=db[k];if(!i||!i.phone)return;if(!force&&(i.smsOutSent||(i.status==='gotowe'&&i.smsInfo==='✉️ SMS Gotowe'))){askYN('SMS „gotowe” już wysłano. Wysłać ponownie?',function(){qRdy(k,true)},'Wyślij ponownie');return}if(!force){var rc=i.updatedAt&&(Date.now()-i.updatedAt)<600000;askYN('Wysłać klientowi SMS, że zlecenie'+(i.cardNo&&i.cardNo!=='Brak nr'?' '+i.cardNo:'')+' jest GOTOWE do odbioru?'+(rc?'\n\n⚠️ To zlecenie zmieniono przed chwilą. Na pewno gotowe?':''),function(){qRdy(k,true)},'Wyślij SMS');return}
if(!phIsOk(i.phone)){phGuard(i.phone,function(){qRdy(k,true)});return}var b=i.updatedAt||0;if(i.status!=='gotowe')i.readyAt=Date.now();i.status='gotowe';i.dateIn=ensYr(i.dateIn);i.dateOut=ensYr(i.dateOut);i.updatedAt=Date.now();saveDB(db);qChg('upsert',{item:Object.assign({},i,{key:k}),base:b});rndAll();if(ldKey===k)refreshStatusUI(k);smsAsk(k,'out');window.location.href='sms:'+i.phone+'?body='+encodeURIComponent(buildSms('out',i))}
function priceExtra(pv,pr){
  var x=pv.extra||{},a=numVal(pv.price),b=numVal(pr);
  if((pv.cardNo||pv.phone)&&String(pv.price||'')!==''&&a!==b){x=Object.assign({},x);x.priceLog=(x.priceLog||[]).concat([{t:Date.now(),from:a,to:b}])}
  return x;
}
// ---- pytanie o numer przed pierwszym SMS-em na nowy numer ----
function phOkList(){try{return JSON.parse(localStorage.getItem('pracownia_ph_ok')||'[]')||[]}catch(e){return[]}}
function phIsOk(ph){
  try{if(localStorage.getItem('pracownia_ph_off')==='1')return true}catch(e){}
  var p=ph9(ph);if(p.length<9)return true;
  if(phOkList().indexOf(p)>-1)return true;
  return Object.values(getDB()).some(function(o){return ph9(o.phone)===p&&(o.smsInSent||o.smsOutSent)});
}
function phGuard(ph,go){
  if(phIsOk(ph)){go();return}
  var p=ph9(ph);
  uiShow('x',[{label:'Tak, wyślij SMS',cls:'ui-yes',fn:function(){var l=phOkList();l.push(p);try{localStorage.setItem('pracownia_ph_ok',JSON.stringify(l.slice(-500)))}catch(e){}go()}},{label:'Popraw numer',cls:'ui-no'}]);
  var t=document.getElementById('uiTxt');
  if(t)t.innerHTML='<b>Czy to na pewno ten numer?</b><div style="font-size:36px;font-weight:900;letter-spacing:1px;margin:12px 0 4px;color:#0f172a">'+esc(cliFmt(p))+'</div><div style="font-size:13px;color:#64748b">Pierwszy SMS na ten numer.<br>Sprawdź cyfry z klientem.</div>';
}
function formDirty(){
  var g=function(id){return document.getElementById(id).value.trim()},sv=ldKey?getDB()[ldKey]:null,dg=function(x){return String(x||'').replace(/\D/g,'')};
  if(sv)return dg(sv.phone)!==dg(g('phone'))||String(sv.desc||'').trim()!==g('desc')||String(sv.notes||'').trim()!==g('notes')||String(sv.price||'').trim()!==g('price')||String(sv.deposit||'').trim()!==g('deposit');
  return !!(g('phone')||g('desc')||g('notes')||g('price')||g('deposit'));
}
function edOrd(k){
  var i=getDB()[k];if(!i)return;
  var go=function(){if(typeof closeKlienci==='function')closeKlienci();loadRec(k,i);swTab('form')};
  if(ldKey!==k&&formDirty()){askYN('W formularzu są niezapisane zmiany.\n\nOtworzyć to zlecenie i je odrzucić?',go,'Otwórz mimo to');return}
  go();
}
function delOrd(k){
  var i=getDB()[k];if(!i)return;
  if(String(k).indexOf('~')>-1||!i.cardNo||i.cardNo==='Brak nr'){askYN('Zlecenie trafi do kosza (na 30 dni) i będzie można je przywrócić. Usunąć?',function(){delNow(k,true)},'Usuń');return}
  uiShow('Usunąć zlecenie '+i.cardNo+'?\nTrafi do kosza na 30 dni.\n\nCo z numerem karty?',[{label:'Wróć',cls:'ui-no'},{label:'Usuń — kartę mogę użyć ponownie',cls:'ui-yes',fn:function(){delNow(k,true)}},{label:'Usuń i zablokuj numer karty',cls:'ui-yes',fn:function(){voidNow(k)}}]);
}
// wycofana karta: zlecenie idzie do kosza, a w bazie zostaje pusty ślad, który blokuje ponowne użycie numeru
function voidNow(k){
  var db=getDB(),snap=db[k];if(!snap)return;
  var now=Date.now(),v={cardNo:snap.cardNo,phone:'',dateIn:fmtPL(new Date()),dateOut:'',price:'',deposit:'',desc:'',svc:'',notes:'',status:'anulowane',smsInfo:'',smsInSent:false,smsOutSent:false,extra:{voided:true,voidAt:now},updatedAt:now};
  qChg('delete',{key:k});
  db[k]=v;saveDB(db);
  qChg('upsert',{item:Object.assign({},v,{key:k}),base:0});
  if(ldKey===k)clrForm();updCnt();refUrg();rndAll();
  toast('Zlecenie '+(snap.cardNo||'')+' usunięte, numer karty zablokowany',function(){
    var d=getDB(),r=JSON.parse(JSON.stringify(snap));r.updatedAt=Date.now();d[k]=r;saveDB(d);
    qChg('upsert',{item:Object.assign({},r,{key:k}),base:now});updCnt();refUrg();rndAll();
  });
}
function delNow(k,withUndo){var db=getDB(),snap=db[k];if(!snap)return;delete db[k];saveDB(db);qChg('delete',{key:k});if(ldKey===k)clrForm();updCnt();refUrg();rndAll();if(withUndo)toast('Zlecenie '+(snap.cardNo||'')+' usunięte',function(){undoDel(k,snap)})}
function undoDel(k,snap){var db=getDB();snap=JSON.parse(JSON.stringify(snap));snap.updatedAt=Date.now();db[k]=snap;saveDB(db);qChg('restore',{key:k,updatedAt:snap.updatedAt});updCnt();refUrg();rndAll()}
function clrForm(){stpScan();document.getElementById('cardNo').value='';rstFlds();document.getElementById('cInfo').innerText='Zeskanuj QR lub wpisz numer karty';document.getElementById('sBadge').innerText='Nowa karta';document.getElementById('sBadge').classList.remove('active');if(window.history.replaceState)window.history.replaceState({},'',window.location.pathname);if(typeof focusCard==='function')focusCard(false)}

// ---- potwierdzenie wysłania SMS (aplikacja nie wie, czy wiadomość faktycznie poszła) ----
function smsAsk(k,kind){try{localStorage.setItem('pracownia_sms_pending',JSON.stringify({k:k,kind:kind,t:Date.now()}))}catch(e){}}
function smsDone(k,kind){
  mutRec(k,function(r){
    if(kind==='in'){r.smsInSent=true;r.smsInAt=Date.now();if(!r.smsOutSent)r.smsInfo='✉️ SMS Przyjęto'}
    else if(kind==='out'){r.smsOutSent=true;r.smsOutAt=Date.now();r.smsInfo='✉️ SMS Gotowe'}
    else{r.extra=Object.assign({},r.extra||{});if(kind==='call')r.extra.callAt=Date.now();else if(kind==='pick')r.extra.smsPickAt=Date.now();else r.extra.smsCancAt=Date.now()}
  });
  updCnt();refUrg();rndAll();if(ldKey===k)refreshStatusUI(k);
}
var smsLater=0,smsAsking=false;
function smsPendingCheck(){
  if(smsAsking)return;
  var s;try{s=JSON.parse(localStorage.getItem('pracownia_sms_pending')||'null')}catch(e){s=null}
  if(!s)return;
  if(Date.now()-s.t<2000)return;
  if(Date.now()-s.t>43200000){try{localStorage.removeItem('pracownia_sms_pending')}catch(e){}return}
  if(smsLater===s.t)return;
  var i=getDB()[s.k];if(!i){try{localStorage.removeItem('pracownia_sms_pending')}catch(e){}return}
  var clr=function(){try{localStorage.removeItem('pracownia_sms_pending')}catch(e){}smsAsking=false};
  var nm=(i.cardNo&&i.cardNo!=='Brak nr')?' '+i.cardNo:'';
  smsAsking=true;
  var isC=s.kind==='call';
  uiShow(isC?('Czy klient został poinformowany telefonicznie, że zlecenie'+nm+' jest gotowe?\n\nTak = zapiszę godzinę rozmowy.\nNie = nic nie zapisuję (zlecenie zostanie w filtrze „Bez powiadomienia”).\nPóźniej = zapytam znowu przy następnym otwarciu programu.'):('Czy SMS „'+(s.kind==='in'?'przyjęto':s.kind==='out'?'gotowe':s.kind==='pick'?'potwierdzenie odbioru':'anulowanie')+'” do klienta (zlecenie'+nm+') został wysłany?\n\nTak = oznaczę jako wysłany.\n'+(s.kind==='in'||s.kind==='out'?'Nie = zlecenie zostaje bez SMS (zobaczysz je w filtrze „Bez powiadomienia”).':'Nie = nic nie zapisuję.')+'\nPóźniej = zapytam znowu przy następnym otwarciu programu.'),[    {label:isC?'Tak, poinformowany':'Tak, wysłany',cls:'ui-yes',fn:function(){clr();smsDone(s.k,s.kind)}},
    {label:isC?'Nie dodzwoniłem się':'Nie wysłałem',cls:'ui-no',fn:clr},
    {label:'Zapytaj później',cls:'ui-no',fn:function(){smsLater=s.t;smsAsking=false}}
  ]);
}
document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(smsPendingCheck,500)});
window.addEventListener('focus',function(){setTimeout(smsPendingCheck,500)});
window.addEventListener('pageshow',function(){setTimeout(smsPendingCheck,500)});
// gdy aplikacja SMS otworzyła się „nad” programem (strona nie została ukryta), pytamy przy pierwszym dotknięciu ekranu
document.addEventListener('pointerdown',function(ev){if(ev.target&&ev.target.closest&&ev.target.closest('#uiDlg'))return;smsPendingCheck()},true);
setTimeout(smsPendingCheck,1200);

// ---- karta podglądu zlecenia (po kliknięciu na liście) ----
function smsMarkBtn(ek,kind){return'<button type="button" class="sms-mark" data-k="'+ek+'" onclick="detSmsMark(this.dataset.k,\''+kind+'\')">Oznacz jako wysłany</button>'}
function detSmsMark(k,kind){smsDone(k,kind);openDet(k)}
function detT(label,ts,fallback){return'<div class="det-ev'+(ts||fallback?'':' off')+'"><span>'+label+'</span><b>'+(ts?esc(fmtHM(ts)):(fallback||'—'))+'</b></div>'}
function openDet(k){
  var i=getDB()[k];if(!i)return;
  var m=document.getElementById('detMod');if(!m)return;
  var nm=cliName(i.phone),p=numVal(i.price),d=numVal(i.deposit),po=numVal(i.payOut),out=i.status==='odebrane',can=i.status==='anulowane',due=calcDue(i.price,i.deposit),x=i.extra||{},arch=String(k).indexOf('~')>-1;
  var stl=can?'❌ ANULOWANE':out?'🤝 ODEBRANE':i.status==='gotowe'?'✅ GOTOWE':'📥 PRZYJĘTE',ek=esc(k);
  var h='<div class="det-h"><div><div class="det-n">'+esc((i.cardNo&&i.cardNo!=='Brak nr')?i.cardNo:'Brak numeru')+(x.fix?' <small class="fix-tag">🔁 Poprawka '+x.fix+'</small>':'')+'</div>'+(nm?'<div class="det-nm">👤 '+esc(nm)+'</div>':'')+(i.phone?'<div class="det-ph">'+ico('phone','s')+' '+esc(i.phone)+'</div>':'')+'</div><span class="det-st '+(can?'canceled':out?'picked':i.status==='gotowe'?'ready':'new')+'">'+stl+'</span></div>';
  if(arch)h+='<div class="det-sec det-note"><div class="det-v">📁 To zamknięta, wcześniejsza runda tego zlecenia (nie zmienia się).</div></div>';
  if(x.priceLog&&x.priceLog.length)h+='<div class="det-sec det-cp"><div class="det-l">💰 Zmiany ceny</div><div class="det-v">'+x.priceLog.map(function(l){return esc(l.from+' → '+l.to+' zł')+' <small>· '+esc(fmtHM(l.t))+'</small>'}).join('<br>')+'</div></div>';
  if(out&&x.pickBy==='other')h+='<div class="det-sec"><div class="det-l">🤝 Odbiór</div><div class="det-v">odebrała inna osoba</div></div>';
  if(x.fix)h+='<div class="det-sec det-fix"><div class="det-l">🔁 Poprawka '+x.fix+' — co poprawiamy</div><div class="det-v">'+esc(x.fixWhat||'—')+'</div><div class="det-l" style="margin-top:4px">dotyczy zlecenia z '+esc(x.fixFromIn||'—')+'</div></div>';
  h+='<div class="det-sec"><div class="det-l">Rzecz</div><div class="det-v">'+esc(i.desc||'—')+'</div></div>';
  if(i.notes)h+='<div class="det-sec det-note"><div class="det-l">📝 Opis rzeczy (tylko dla mnie)</div><div class="det-v">'+esc(i.notes)+'</div></div>';
  h+='<div class="det-sec det-svc"><div class="det-l">Usługi — co ma być zrobione</div><div class="det-v">'+(i.svc?esc(i.svc):'—')+'</div></div>';
  if(can){
    if(d>0)h+='<div class="det-sec"><div class="det-l">Rozliczenie</div><div class="pay-br"><div><span>Zadatek</span><b>'+d+' zł</b></div><div><span>Oddano klientowi</span><b>'+refOf(i)+' zł</b></div><div><span>Zostaje u mnie</span><b>'+keptOf(i)+' zł</b></div></div></div>';
  }else if(p>0){
    h+='<div class="det-sec"><div class="det-l">Rozliczenie</div><div class="pay-br"><div><span>Cena całkowita</span><b>'+p+' zł</b></div>'+(d>0?'<div><span>Zadatek</span><b>'+d+' zł</b></div>':'')+(out&&po>0?'<div><span>Dopłata przy odbiorze</span><b>'+po+' zł</b></div>':'')+(out||due===0?'<div><span>Status</span><b style="color:#15803d">✓ Opłacone</b></div>':'<div><span>Do '+(d>0?'dopłaty':'zapłaty')+'</span><b style="color:#b45309">'+due+' zł</b></div>')+'</div></div>';
  }
  h+='<div class="det-sec"><div class="det-l">Historia zlecenia</div>';
  var rd=roundsOf(k);
  if(rd.length>1){
    var tot=0,parts=[];
    rd.forEach(function(o,n){
      var nx=rd[n+1],pr=(o.status==='anulowane')?0:numVal(o.price);if(pr>0){tot+=pr;parts.push(pr)}
      h+='<div class="det-rd'+(o.key===k?' cur':'')+'"><b>Runda '+(n+1)+(o.key===k?' (to zlecenie)':'')+'</b>'+(n>0&&o.extra&&o.extra.fixWhat?' — poprawka: '+esc(o.extra.fixWhat):'')+'<br><small>'+inOutLine(o)+(pr>0?' · '+pr+' zł':'')+'</small></div>';
    });
    h+='<div class="det-ev"><span>Razem za to zlecenie</span><b>'+tot+' zł'+(parts.length>1?' ('+parts.join(' + ')+')':'')+'</b></div><div style="height:6px"></div>';
  }
  var inAt=ensYr(i.dateIn)+(i.timeIn?', '+i.timeIn:'');
  h+='<div class="det-ev"><span>🕐 Przyjęto</span><b>'+esc(inAt||'—')+'</b></div>';
  var inOk=!!(i.smsInSent||i.smsInfo==='✉️ SMS Przyjęto');
  h+=detT('✉️ SMS „przyjęto”',i.smsInAt,inOk?'wysłano':'📵 nie wysłano')+(inOk||!i.phone?'':smsMarkBtn(ek,'in'));
  if(!can){
    if(i.status==='gotowe'||out||i.readyAt)h+=detT('✅ Gotowe',i.readyAt,'—');
    if(i.status==='gotowe'||out||i.smsOutSent){if(i.extra&&i.extra.callAt)h+=detT('📞 Telefon: klient poinformowany',i.extra.callAt,'zadzwoniono');var outOk=!!(i.smsOutSent||(i.status==='gotowe'&&i.smsInfo==='✉️ SMS Gotowe'));h+=detT('✉️ SMS „gotowe”',i.smsOutAt,outOk?'wysłano':'📵 nie wysłano')+(outOk||!i.phone?'':smsMarkBtn(ek,'out'));}
    if(out)h+=detT('🤝 Odebrano',i.outAt,'—');
    if(out&&x.smsPickAt)h+=detT('✉️ SMS „odbiór”',x.smsPickAt);
  }else{
    h+=detT('❌ Anulowano',x.cancelAt,'—');
    if(refOf(i)>0)h+=detT('💸 Zwrot zadatku '+refOf(i)+' zł',x.cancelAt,'—');
    if(x.smsCancAt)h+=detT('✉️ SMS „anulowanie”',x.smsCancAt);
  }
  if(i.dateOut&&!can)h+='<div class="det-ev"><span>📅 Umówiony odbiór</span><b>'+esc(ensYr(i.dateOut))+'</b></div>';
  h+='</div>';
  h+='<div class="m-btns det-btns"><button class="act blue ib" data-k="'+ek+'" onclick="closeDet();edOrd(this.dataset.k)"><i>'+ico('pencil')+'</i>Edytuj</button>'+(i.phone?'<a class="act call ib" style="text-decoration:none;margin:0" href="tel:'+esc(String(i.phone).replace(/\s+/g,''))+'"><i>'+ico('phone')+'</i>Zadzwoń</a>':'')+'</div>';
  var b2='';
  if(out&&i.phone)b2+='<button class="act" style="background:#0d9488" data-k="'+ek+'" onclick="closeDet();pickSms(this.dataset.k)">✉️ '+(x.smsPickAt?'Wyślij potwierdzenie odbioru ponownie':'Wyślij potwierdzenie odbioru')+'</button>';
  if(can&&i.phone)b2+='<button class="act" style="background:#0d9488" data-k="'+ek+'" onclick="closeDet();cancSms(this.dataset.k)">✉️ '+(x.smsCancAt?'Wyślij info o anulowaniu ponownie':'Wyślij informację o anulowaniu')+'</button>';
  if(out&&!arch)b2+='<button class="act" style="background:#7c3aed" data-k="'+ek+'" onclick="closeDet();blkReopen(this.dataset.k)">🔁 Poprawka (otwórz ponownie)</button>';
  if(can)b2+='<button class="act" style="background:#7c3aed" data-k="'+ek+'" onclick="closeDet();blkUncancel(this.dataset.k)">↩️ Cofnij anulowanie</button>';
  if(i.phone&&i.status==='przyjeto'&&!arch)b2+='<button class="act" style="background:#2563eb" data-k="'+ek+'" onclick="closeDet();qIn(this.dataset.k)">'+ico('mail','s')+' '+((i.smsInSent||i.smsInfo==='✉️ SMS Przyjęto')?'Wyślij SMS „przyjęto” ponownie':'SMS „przyjęto”')+'</button>';
  if(!out&&!can&&!arch&&(!i.cardNo||i.cardNo==='Brak nr'))b2+='<button class="act" style="background:#0f766e" data-k="'+ek+'" onclick="closeDet();addCard(this.dataset.k)">'+ico('qr','s')+' Dopisz kartę</button>';
  if(!out&&!can)b2+='<button class="act x-btn" data-k="'+ek+'" onclick="closeDet();cancelOrd(this.dataset.k)">✖ Anuluj zlecenie</button>';
  if(b2)h+='<div class="m-btns det-col">'+b2+'</div>';
  h+='<div class="m-btns"><button class="act ib" style="background:#b91c1c;flex:.8" data-k="'+ek+'" onclick="closeDet();delOrd(this.dataset.k)"><i>'+ico('trash')+'</i>Usuń (pomyłka)</button><button class="act ib" style="background:#64748b" onclick="closeDet()"><i>'+ico('x')+'</i>Zamknij</button></div>';
  document.getElementById('detBody').innerHTML=h;m.style.display='flex';
}
function closeDet(){var m=document.getElementById('detMod');if(m)m.style.display='none'}
try{updSmsB(null)}catch(e){}

// ---- 1216-C: data „Dziś”, przyciski zadatku
var dtForce=false;
function dtCmp(){try{var i=document.getElementById('dateIn'),c=document.getElementById('dtCmp');if(!i||!c)return;var today=fmtPL(new Date()),v=ensYr((i.value||'').trim());var comp=(!dtForce&&document.activeElement!==i&&v===today);c.style.display=comp?'flex':'none';i.style.display=comp?'none':'';if(comp)document.getElementById('dtCmpT').textContent='Dziś, '+today}catch(e){}}
function dtChg(){dtForce=true;var i=document.getElementById('dateIn');i.style.display='';document.getElementById('dtCmp').style.display='none';i.focus()}
document.addEventListener('focusout',function(e){if(e.target&&e.target.id==='dateIn')setTimeout(function(){dtForce=false;dtCmp()},200)});
setInterval(dtCmp,500);
function zadSet(v){var p=parseFloat(String(document.getElementById('price').value).replace(',','.'))||0;if(v==='half'){if(!p){toast('Najpierw wpisz cenę');return}v=Math.round(p/2)}if(p&&v>p)v=p;document.getElementById('deposit').value=v;updDue()}
function szDtTog(){var b=document.getElementById('szDtBody'),a=document.getElementById('szDtArr'),o=b.style.display==='none';b.style.display=o?'':'none';a.textContent=o?'▴':'▾'}

function addCard(k){var i=getDB()[k];if(!i)return;if(typeof swTab==='function')swTab('form');edOrd(k);setTimeout(function(){var c=document.getElementById('cardNo');if(c)c.value='';if(typeof togScan==='function')togScan()},350)}
