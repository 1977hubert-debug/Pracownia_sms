(window.__v=window.__v||{})['szukaj.js']='1216-C';
// Zakładka „Szukaj”: tekst + zakres dat + status
var szSt='all';
function szPlain(s){return String(s==null?'':s).toLowerCase().replace(/ą/g,'a').replace(/ć/g,'c').replace(/ę/g,'e').replace(/ł/g,'l').replace(/ń/g,'n').replace(/ó/g,'o').replace(/ś/g,'s').replace(/[źż]/g,'z')}
function dNum(s){ // 'dd.mm.rrrr' -> rrrrmmdd
  var m=String(s||'').match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);if(!m)return 0;
  return parseInt(m[3],10)*10000+parseInt(m[2],10)*100+parseInt(m[1],10);
}
function isoNum(v){var m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?parseInt(m[1],10)*10000+parseInt(m[2],10)*100+parseInt(m[3],10):0}
function isoOf(d){var p=function(n){return(n<10?'0':'')+n};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function szTs(d){var m=String(d||'').match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);return m?new Date(+m[3],+m[2]-1,+m[1]).getTime():0}
function szStatus(s){szSt=s;['szAll','szAct','szRdy','szPck','szOld'].forEach(function(id,i){var e=document.getElementById(id);if(e)e.classList.toggle('active',['all','active','ready','picked','old'][i]===s)});rndSzuk()}
function szRange(kind){
  var t=new Date(),f=new Date(),to=new Date();
  if(kind==='week'){var wd=(t.getDay()+6)%7;f.setDate(t.getDate()-wd)}
  else if(kind==='7'){f.setDate(t.getDate()-6)}
  else if(kind==='month'){f=new Date(t.getFullYear(),t.getMonth(),1)}
  else if(kind==='clear'){document.getElementById('szFrom').value='';document.getElementById('szTo').value='';rndSzuk();return}
  document.getElementById('szFrom').value=isoOf(f);document.getElementById('szTo').value=isoOf(to);rndSzuk();
}
function szFiltered(){
  var q=szPlain(document.getElementById('szIn').value).trim(),toks=q?q.split(/\s+/):[];
  var f=isoNum(document.getElementById('szFrom').value),t=isoNum(document.getElementById('szTo').value);
  var its=Object.entries(getDB()).map(function(e){return Object.assign({},e[1],{key:e[0]})});
  its=its.filter(function(i){
    if(isVoid(i))return false;
    if(szSt==='active'&&(i.status==='gotowe'||i.status==='odebrane'||i.status==='anulowane'))return false;
    if(szSt==='ready'&&i.status!=='gotowe')return false;
    if(szSt==='old'){if(i.status!=='przyjeto'&&i.status!=='gotowe')return false;var bs=(i.status==='gotowe'&&i.readyAt)?i.readyAt:szTs(ensYr(i.dateIn));if(!bs||(Date.now()-bs)<60*86400000)return false}
    if(szSt==='picked'&&i.status!=='odebrane'&&i.status!=='anulowane')return false;
    if(f||t){var d=dNum(ensYr(i.dateIn));if(!d)return false;if(f&&d<f)return false;if(t&&d>t)return false}
    if(toks.length){
      var hay=szPlain([i.cardNo,i.phone,cliName(i.phone),i.desc,i.svc,i.notes,i.extra&&i.extra.prevPhone,i.extra&&i.extra.prevName].join(' '));
      for(var x=0;x<toks.length;x++){if(hay.indexOf(toks[x])===-1)return false}
    }
    return true;
  });
  its.sort(function(a,b){return(dNum(ensYr(b.dateIn))-dNum(ensYr(a.dateIn)))||((b.updatedAt||0)-(a.updatedAt||0))});
  return its;
}
function rndSzuk(){
  var c=document.getElementById('szList');if(!c)return;
  var its=szFiltered(),f=document.getElementById('szFrom').value,t=document.getElementById('szTo').value;
  var fr=function(v){var m=v.match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?m[3]+'.'+m[2]+'.'+m[1]:''};
  var rng=(f||t)?' · '+(f?fr(f):'…')+' – '+(t?fr(t):'…'):'';
  var n=its.length,w=n===1?'zlecenie':(n%10>=2&&n%10<=4&&(n%100<10||n%100>=20))?'zlecenia':'zleceń';
  document.getElementById('szInfo').innerHTML='Znaleziono <b>'+n+'</b> '+w+rng+(n?' <span class="sz-exp" onclick="expCSV(szFiltered())">📤 Excel</span>':'');
  if(!n){c.innerHTML='<div style="text-align:center;color:#64748b;padding:24px">Nic nie znaleziono.</div>';return}
  c.innerHTML=its.slice(0,100).map(cardHtml).join('')+(n>100?'<div style="text-align:center;color:#64748b;padding:12px">Pokazano 100 z '+n+'. Zawęź wyszukiwanie.</div>':'');
}
function rndAll(){
  try{var km=document.getElementById('kliMod');if(km&&km.style.display==='flex'&&kliCur&&!(document.activeElement&&document.activeElement.id==='kliNm'))kliOpen(kliCur);if(typeof cliListRender==='function')cliListRender()}catch(e){}
  var l=document.getElementById('vList'),s=document.getElementById('vSzuk');
  if(l&&l.style.display!=='none')rndList();
  if(s&&s.style.display!=='none')rndSzuk();
}
