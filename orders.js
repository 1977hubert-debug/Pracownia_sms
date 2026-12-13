function isUrg(i){if(i.status==='gotowe'||i.status==='odebrane')return false;var d=diffDays(i.dateOut);return d!==null&&d<=2}
function refUrg(){var u=Object.values(getDB()).filter(isUrg);document.getElementById('uCnt').innerText=u.length;var b=document.getElementById('uBan');if(!u.length){b.style.display='none';return}b.classList.toggle('overdue',u.some(function(x){return diffDays(x.dateOut)<0}));document.getElementById('ubT').innerText='⏰ Pilne zlecenia: '+u.length+' (≤2 dni)';document.getElementById('ubL').innerHTML=u.slice(0,3).map(function(x){var c=ensYr(x.dateOut),d=diffDays(c),w=d<0?'po terminie ('+c+')':d===0?'DZISIAJ ('+c+')':d===1?'JUTRO ('+c+')':'za 2 dni ('+c+')';return'• <b>'+esc(x.cardNo)+'</b>'+(x.desc?' ('+esc(x.desc)+')':'')+' — '+w}).join('<br>');b.style.display='block'}
function openUrgent(){swTab('list');setFlt('urgent')}
function updCnt(){document.getElementById('oCnt').innerText=Object.values(getDB()).filter(function(i){return i.status!=='odebrane'}).length}
function swTab(t){stpScan();if(isRO()&&t==='form')t='list';var f=t==='form';document.getElementById('vForm').style.display=f?'block':'none';document.getElementById('vList').style.display=f?'none':'block';document.getElementById('tForm').classList.toggle('active',f);document.getElementById('tList').classList.toggle('active',!f);if(!f){rndList();syncCloud(false)}}
function rstFlds(){['phone','desc','notes','dateOut','price','deposit'].forEach(function(id){document.getElementById(id).value=''});document.getElementById('dateIn').value=fmtPL(new Date());selSvc=[];priceTouched=false;renderSvc();rndItemQuick();updDue();ldKey=null;reuseKey=null;updSmsB(null);chkClient()}
function updSmsB(r){var bi=document.getElementById('bIn'),bo=document.getElementById('bOut');if(r&&(r.smsInSent||r.smsInfo==='✉️ SMS Przyjęto')){bi.innerHTML='📥 SMS PRZYJĘTO<br><small style="font-size:10px">(wysłano)</small>';bi.classList.add('sent')}else{bi.innerHTML='📥 SMS PRZYJĘTO';bi.classList.remove('sent')}if(r&&(r.smsOutSent||(r.status==='gotowe'&&r.smsInfo==='✉️ SMS Gotowe'))){bo.innerHTML='✅ SMS GOTOWE<br><small style="font-size:10px">(wysłano)</small>';bo.classList.add('sent')}else{bo.innerHTML='✅ SMS GOTOWE';bo.classList.remove('sent')}}
function loadRec(k,i){ldKey=k;document.getElementById('cardNo').value=(i.cardNo&&i.cardNo!=='Brak nr')?i.cardNo:'';document.getElementById('cInfo').innerText=detType(document.getElementById('cardNo').value);document.getElementById('phone').value=i.phone||'';document.getElementById('dateIn').value=ensYr(i.dateIn)||fmtPL(new Date());document.getElementById('dateOut').value=ensYr(i.dateOut);document.getElementById('price').value=i.price||'';document.getElementById('deposit').value=i.deposit||'';document.getElementById('desc').value=i.desc||'';document.getElementById('notes').value=i.notes||'';selSvc=parseSvc(i.svc);priceTouched=true;renderSvc();rndItemQuick();updDue();chkClient();var b=document.getElementById('sBadge');b.innerText=i.status==='odebrane'?'Odebrane':i.status==='gotowe'?'Gotowe':'Przyjęte';b.classList.add('active');updSmsB(i)}
var reuseKey=null;
function chkCard(v){
  document.getElementById('cInfo').innerText=detType(v);
  var k=v.trim().toLowerCase(),b=document.getElementById('sBadge');reuseKey=null;
  if(!k){if(ldKey!==null)rstFlds();b.innerText='Nowa karta';b.classList.remove('active');updSmsB(null);return}
  var db=getDB(),r=db[k];
  if(r&&r.status==='odebrane'&&ldKey!==k){
    if(ldKey!==null)rstFlds();
    reuseKey=k;b.innerText='Nowa karta';b.classList.remove('active');updSmsB(null);
    document.getElementById('cInfo').innerText='♻️ Karta była już odebrana ('+ensYr(r.dateIn)+') — nowe zlecenie';return}
  if(r)loadRec(k,r);
  else{if(ldKey!==null)rstFlds();b.innerText='Nowa karta';b.classList.remove('active');updSmsB(null)}
}
function procOrd(act){
  stpScan();
  var cn=document.getElementById('cardNo').value.trim(),ph=document.getElementById('phone').value.trim().replace(/\s+/g,''),di=ensYr(document.getElementById('dateIn').value.trim()),doU=ensYr(document.getElementById('dateOut').value.trim()),pr=document.getElementById('price').value.trim(),dp=document.getElementById('deposit').value.trim(),ds=document.getElementById('desc').value.trim(),nt=document.getElementById('notes').value.trim(),sv=selSvc.join(', ');
  if(!ph&&!cn){alert('Wpisz nr karty lub telefon!');return}
  if((act==='sms_in'||act==='sms_out')&&!ph){alert('Wpisz telefon klienta!');return}
  var db=getDB(),k=(ldKey||cn||(ph+'-'+Date.now())).toLowerCase(),pv=db[k]||{},arch=null;
  // ta sama karta użyta ponownie po odebraniu: stare zlecenie zostaje w historii
  if(!ldKey&&pv.status==='odebrane'){arch=k+'~'+(pv.updatedAt||Date.now());db[arch]=pv;pv={}}
  if(act==='sms_in'&&(pv.smsInSent||pv.smsInfo==='✉️ SMS Przyjęto')&&!confirm('SMS już wysłano. Wysłać ponownie?'))return;
  if(act==='sms_out'&&(pv.smsOutSent||(pv.status==='gotowe'&&pv.smsInfo==='✉️ SMS Gotowe'))&&!confirm('SMS już wysłano. Wysłać ponownie?'))return;
  var isNew=!pv.cardNo&&!pv.phone;
  var rdy=(act==='sms_out')||(act!=='sms_in'&&pv.status==='gotowe'),nst=act==='sms_in'?'przyjeto':(rdy?'gotowe':(pv.status||'przyjeto')),slg=act==='sms_in'?'✉️ SMS Przyjęto':act==='sms_out'?'✉️ SMS Gotowe':(pv.smsInfo||'📵 Bez SMS');
  var rec={cardNo:cn||pv.cardNo||'Brak nr',phone:ph||pv.phone||'',dateIn:di||ensYr(pv.dateIn)||'',dateOut:doU||ensYr(pv.dateOut)||'',price:pr,deposit:dp,desc:ds,svc:sv,notes:nt,status:nst,smsInfo:slg,smsInSent:act==='sms_in'?true:Boolean(pv.smsInSent),smsOutSent:act==='sms_out'?true:Boolean(pv.smsOutSent),updatedAt:Date.now()};
  db[k]=rec;saveDB(db);
  if(arch)qChg('upsert',{item:Object.assign({},db[arch],{key:arch})});
  qChg('upsert',{item:Object.assign({},rec,{key:k})});
  if(isNew)useCat(ds,selSvc.slice());
  loadRec(k,rec);
  if(act==='no_sms'){alert('Zapisano w bazie.');return}
  window.location.href='sms:'+ph+'?body='+encodeURIComponent(buildSms(act==='sms_in'?'in':'out',rec));
}
function setFlt(f){curFlt=f;['fAll','fUrg','fAct','fRdy','fPck'].forEach(function(id,i){document.getElementById(id).classList.toggle('active',['all','urgent','active','ready','picked'][i]===f)});rndList()}
function rndList(){
  var q=document.getElementById('sBoxIn').value.trim().toLowerCase(),ro=isRO();
  var its=Object.entries(getDB()).map(function(e){return Object.assign({},e[1],{key:e[0]})}).sort(function(a,b){return(b.updatedAt||0)-(a.updatedAt||0)});
  var flt=its.filter(function(i){if(curFlt==='all'&&i.status==='odebrane')return false;if(curFlt==='urgent'&&!isUrg(i))return false;if(curFlt==='active'&&(i.status==='gotowe'||i.status==='odebrane'))return false;if(curFlt==='ready'&&i.status!=='gotowe')return false;if(curFlt==='picked'&&i.status!=='odebrane')return false;if(!q)return true;return(i.cardNo||'').toLowerCase().indexOf(q)!==-1||(i.phone||'').toLowerCase().indexOf(q)!==-1||(i.desc||'').toLowerCase().indexOf(q)!==-1||(i.svc||'').toLowerCase().indexOf(q)!==-1||(i.notes||'').toLowerCase().indexOf(q)!==-1});
  var c=document.getElementById('oListC');
  if(!flt.length){c.innerHTML='<div style="text-align:center;color:#64748b;padding:24px">Brak zleceń.</div>';return}
  c.innerHTML=flt.map(function(i){
    var rdy=i.status==='gotowe',pck=i.status==='odebrane',urg=isUrg(i),co=ensYr(i.dateOut),df=diffDays(co);
    var st=pck?'🤝 ODEBRANE':rdy?'✅ GOTOWE':'📥 PRZYJĘTE';
    if(urg)st=df<0?'⚠️ PO TERMINIE':df===0?'⏰ DZIŚ':'⏰ ZA '+df+' DNI';
    var cc=pck?'picked':rdy?'ready':(urg?'urgent':''),sm=i.smsInfo||(rdy?'✉️ SMS Gotowe':'✉️ SMS Przyjęto');
    var p=numVal(i.price),d=numVal(i.deposit),due=calcDue(i.price,i.deposit);
    var payHtml='';
    if(i.price){
      var left=d>0?('Cena: <b>'+p+' zł</b> • Zadatek: <b>'+d+' zł</b>'):('Cena: <b>'+p+' zł</b>');
      var right=due===0?'<span class="oc-due zero">OPŁACONE</span>':'<span class="oc-due">Do zapłaty: '+due+' zł</span>';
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
    return'<div class="o-card '+cc+'">'+
      '<div class="oc-t"><span class="oc-n">'+esc(i.cardNo||'Brak nr')+'</span><span class="oc-s">'+st+'</span></div>'+
      '<div class="oc-row"><b>'+esc(i.desc||'Zlecenie krawieckie')+'</b><span>'+(i.phone?'📞 '+esc(i.phone):'')+'</span></div>'+
      (i.svc?'<div class="oc-svc">🧵 '+esc(i.svc)+'</div>':'')+
      (i.notes?'<div class="oc-no">📝 '+esc(i.notes)+'</div>':'')+
      payHtml+
      '<div class="oc-dt"><span>'+(i.dateIn?'Przyj.: '+ensYr(i.dateIn):'')+'</span><span>'+(co?'Odb.: <b>'+co+'</b>':'')+' • '+sm+'</span></div>'+
      act+'</div>';
  }).join('');
}
function mkCall(k){var db=getDB();if(db[k]){db[k].smsInfo='📞 Dzwoniono';db[k].updatedAt=Date.now();saveDB(db);qChg('upsert',{item:Object.assign({},db[k],{key:k})})}}
function mkRdy0(k){var db=getDB(),i=db[k];if(!i)return;i.status='gotowe';i.updatedAt=Date.now();saveDB(db);qChg('upsert',{item:Object.assign({},i,{key:k})});rndList()}
function mkPck(k){var db=getDB(),i=db[k];if(!i)return;i.status='odebrane';i.updatedAt=Date.now();saveDB(db);qChg('upsert',{item:Object.assign({},i,{key:k})});if(ldKey===k)clrForm();rndList()}
function qRdy(k){var db=getDB(),i=db[k];if(!i||!i.phone)return;if((i.smsOutSent||(i.status==='gotowe'&&i.smsInfo==='✉️ SMS Gotowe'))&&!confirm('SMS już wysłano. Wysłać ponownie?'))return;i.status='gotowe';i.smsInfo='✉️ SMS Gotowe';i.smsOutSent=true;i.dateIn=ensYr(i.dateIn);i.dateOut=ensYr(i.dateOut);i.updatedAt=Date.now();saveDB(db);qChg('upsert',{item:Object.assign({},i,{key:k})});rndList();window.location.href='sms:'+i.phone+'?body='+encodeURIComponent(buildSms('out',i))}
function edOrd(k){var i=getDB()[k];if(!i)return;loadRec(k,i);swTab('form')}
function delOrd(k){if(!confirm('Usunąć zlecenie?'))return;var db=getDB();delete db[k];saveDB(db);qChg('delete',{key:k});if(ldKey===k)clrForm();rndList()}
function clrForm(){stpScan();document.getElementById('cardNo').value='';rstFlds();document.getElementById('cInfo').innerText='Zeskanuj QR lub wpisz numer karty';document.getElementById('sBadge').innerText='Nowa karta';document.getElementById('sBadge').classList.remove('active');if(window.history.replaceState)window.history.replaceState({},'',window.location.pathname)}
