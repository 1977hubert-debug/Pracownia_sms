function getUrl(){return(localStorage.getItem('pracownia_cloud_url')||'').trim()}
function getQ(){return JSON.parse(localStorage.getItem('pracownia_pending_sync')||'[]')}
function saveQ(q){localStorage.setItem('pracownia_pending_sync',JSON.stringify(q))}
function qChg(act,obj){if(!getUrl())return;if(act==='delete'&&obj.key)recDel[String(obj.key).toLowerCase()]=Date.now();if(act==='upsert'&&obj.item&&obj.item.key)delete recDel[String(obj.item.key).toLowerCase()];var q=getQ();q.push(Object.assign({action:act,ts:Date.now()},obj));saveQ(q);syncCloud(false)}
async function syncCloud(al){
  var u=getUrl(),st=document.getElementById('cldSt'),sb=document.getElementById('syncBtn');
  if(!u){st.innerText='📱 Tylko ten telefon';st.classList.remove('ok');sb.style.display='none';return}
  if(isSync)return;isSync=true;sb.style.display='inline-block';st.innerText='☁️ Synchronizacja...';
  try{
    var q=getQ(),hp=q.length>0;
    while(q.length>0){var r=await fetch(u,{method:'POST',redirect:'follow',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(q[0])});if(!r.ok)throw 0;q.shift();saveQ(q)}
    if(hp)await new Promise(function(r){setTimeout(r,1500)});
    if(getQ().length>0){isSync=false;syncCloud(al);return}
    var gr=await fetch(u,{redirect:'follow'}),dt=await gr.json();
    if(dt&&dt.ok&&Array.isArray(dt.items)&&getQ().length===0){
      var now=Date.now(),mdb={};
      dt.items.forEach(function(it){if(it.key){var k=String(it.key).toLowerCase();if(recDel[k]&&(now-recDel[k])<25000)return;it.dateIn=ensYr(it.dateIn);it.dateOut=ensYr(it.dateOut);mdb[it.key]=it}});
      localStorage.setItem('pracownia_simple_db',JSON.stringify(mdb));
      updCnt();refUrg();
      if(document.getElementById('vList').style.display!=='none')rndList();
      var cur=document.getElementById('cardNo').value.trim();
      if(cur&&mdb[cur.toLowerCase()])chkCard(cur);
    }
    st.innerText='☁️ Wspólna baza OK';st.classList.add('ok');if(al)alert('Zsynchronizowano!');
  }catch(e){var pc=getQ().length;st.innerText=pc>0?'📴 Czeka: '+pc:'📴 Brak sieci';st.classList.remove('ok');if(al)alert('Brak sieci — zapisano w telefonie.')}
  finally{isSync=false}
}
function openCld(){document.getElementById('cldUrl').value=getUrl();document.getElementById('cldMod').style.display='flex'}
function closeCld(){document.getElementById('cldMod').style.display='none'}
function saveCld(){var v=document.getElementById('cldUrl').value.trim();if(!v||v.indexOf('http')!==0){alert('Wklej poprawny URL.');return}localStorage.setItem('pracownia_cloud_url',v);var li=Object.entries(getDB());if(li.length>0){var q=getQ();li.forEach(function(e){e[1].dateIn=ensYr(e[1].dateIn);e[1].dateOut=ensYr(e[1].dateOut);q.push({action:'upsert',item:Object.assign({key:e[0]},e[1])})});saveQ(q)}closeCld();syncCloud(true)}
function discCld(){if(!confirm('Odłączyć wspólną bazę?'))return;localStorage.removeItem('pracownia_cloud_url');localStorage.removeItem('pracownia_pending_sync');closeCld();syncCloud(false)}
function getIts(){var s=JSON.parse(localStorage.getItem('pracownia_asortyment_v1')||'null'),l=(s&&Array.isArray(s))?s:DEF_IT;return l.sort(function(a,b){return a.localeCompare(b,'pl',{sensitivity:'base'})})}
function addIt(t){var c=t.trim();if(!c)return;var f=c.charAt(0).toUpperCase()+c.slice(1),l=getIts();if(!l.some(function(i){return i.toLowerCase()===f.toLowerCase()})){l.push(f);localStorage.setItem('pracownia_asortyment_v1',JSON.stringify(l));rndListIt()}}
function rndListIt(){document.getElementById('aList').innerHTML=getIts().map(function(i){return'<option value="'+i+'">'}).join('')}
function getDB(){return JSON.parse(localStorage.getItem('pracownia_simple_db')||'{}')}
function saveDB(db){localStorage.setItem('pracownia_simple_db',JSON.stringify(db));updCnt();refUrg()}
