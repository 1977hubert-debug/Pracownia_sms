(window.__v=window.__v||{})['storage.js']='1215-C';
function getUrl(){return(localStorage.getItem('pracownia_cloud_url')||'').trim()}
function getQ(){return JSON.parse(localStorage.getItem('pracownia_pending_sync')||'[]')}
function saveQ(q){localStorage.setItem('pracownia_pending_sync',JSON.stringify(q))}
function qChg(act,obj){if(!getUrl())return;if(act==='delete'&&obj.key)recDel[String(obj.key).toLowerCase()]=Date.now();if(act==='upsert'&&obj.item&&obj.item.key)delete recDel[String(obj.item.key).toLowerCase()];if(act==='restore'&&obj.key)delete recDel[String(obj.key).toLowerCase()];var q=getQ();q.push(Object.assign({action:act,ts:Date.now()},obj));saveQ(q);syncCloud(false)}
async function syncCloud(al){
  var u=getUrl(),st=document.getElementById('cldSt'),sb=document.getElementById('syncBtn');
  if(!u){st.innerText='📱 Tylko ten telefon';st.classList.remove('ok');sb.style.display='none';return}
  if(isSync)return;isSync=true;sb.style.display='inline-block';st.innerText='☁️ Synchronizacja...';
  try{
    var q=getQ(),hp=q.length>0;
    var confl=[];
    while((q=getQ()).length>0){var r=await fetch(u,{method:'POST',redirect:'follow',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(q[0])});if(!r.ok)throw 0;var rj=null;try{rj=await r.json()}catch(e){}if(rj&&rj.conflict&&q[0].item){var cn=q[0].item.cardNo||q[0].item.key;if(confl.indexOf(cn)===-1)confl.push(cn)}var cur=getQ();cur.shift();saveQ(cur)}
    if(hp)await new Promise(function(r){setTimeout(r,1500)});
    if(getQ().length>0){isSync=false;syncCloud(al);return}
    var gr=await fetch(u,{redirect:'follow'}),dt=await gr.json();
    if(dt&&dt.ok&&Array.isArray(dt.items)&&getQ().length===0){
      var now=Date.now(),mdb={};
      dt.items.forEach(function(it){if(it.key){var k=String(it.key).toLowerCase();if(recDel[k]&&(now-recDel[k])<25000)return;it.dateIn=ensYr(it.dateIn);it.dateOut=ensYr(it.dateOut);mdb[it.key]=it}});
      localStorage.setItem('pracownia_simple_db',JSON.stringify(mdb));
      updCnt();refUrg();
      rndAll();
      var cur=document.getElementById('cardNo').value.trim();
      if(cur&&mdb[cur.toLowerCase()])chkCard(cur);
      if(dt.catalog&&dt.catalog.rzeczy&&dt.catalog.uslugi&&(dt.catalog.rzeczy.length||dt.catalog.uslugi.length)&&!catOpen){saveCat(dt.catalog);rndListIt();renderSvc()}
      if(Array.isArray(dt.klienci)){var cm={},am={};dt.klienci.forEach(function(c){if(c.phone&&c.name)cm[c.phone]=c.name;if(c.phone&&c.alts)am[c.phone]=c.alts});cliSet(cm);cliAltsSet(am);cnFromPhone()}
      if(dt.stock){localStorage.setItem('pracownia_stock',JSON.stringify({stock:dt.stock,limit:dt.limit||10}));updDrukBadge()}
    }
    st.innerText='☁️ Wspólna baza OK';st.classList.add('ok');if(confl.length)alert('⚠️ Zlecenie '+confl.join(', ')+' zmieniono jednocześnie na dwóch telefonach. Nic nie zginęło: w arkuszu, w zakładce „Konflikty”, jest druga wersja.');else if(al)alert('Zsynchronizowano!');
  }catch(e){var pc=getQ().length;st.innerText=pc>0?'📴 Czeka: '+pc:'📴 Brak sieci';st.classList.remove('ok');if(al)alert('Brak sieci — zapisano w telefonie.')}
  finally{isSync=false}
}
function openCld(){document.getElementById('cldUrl').value=getUrl();document.getElementById('cldMod').style.display='flex'}
function closeCld(){document.getElementById('cldMod').style.display='none'}
function saveCld(){var v=document.getElementById('cldUrl').value.trim();if(!v||v.indexOf('http')!==0){alert('Wklej poprawny URL.');return}localStorage.setItem('pracownia_cloud_url',v);var li=Object.entries(getDB());if(li.length>0){var q=getQ();li.forEach(function(e){e[1].dateIn=ensYr(e[1].dateIn);e[1].dateOut=ensYr(e[1].dateOut);q.push({action:'upsert',item:Object.assign({},e[1],{key:e[0]})})});saveQ(q)}closeCld();syncCloud(true)}
function discCld(){askYN('Odłączyć wspólną bazę?',function(){localStorage.removeItem('pracownia_cloud_url');localStorage.removeItem('pracownia_pending_sync');closeCld();syncCloud(false)},'Odłącz')}
function getDB(){return JSON.parse(localStorage.getItem('pracownia_simple_db')||'{}')}
function saveDB(db){localStorage.setItem('pracownia_simple_db',JSON.stringify(db));updCnt();refUrg()}
