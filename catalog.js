(window.__v=window.__v||{})['catalog.js']='1215-B';
// zabezpieczenie: działa nawet gdy utils.js na telefonie jest starszą wersją
if(typeof esc!=='function'){window.esc=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}}
if(typeof plain!=='function'){window.plain=function(s){var m={'ą':'a','ć':'c','ę':'e','ł':'l','ń':'n','ó':'o','ś':'s','ź':'z','ż':'z','Ą':'A','Ć':'C','Ę':'E','Ł':'L','Ń':'N','Ó':'O','Ś':'S','Ź':'Z','Ż':'Z'};return String(s==null?'':s).replace(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/g,function(x){return m[x]})}}
var selSvc=[],priceTouched=false,catOpen=false,catTab='rzeczy',catDraft=null;
var DEF_RZECZY=['Spodnie','Sukienka','Spódnica','Koszula','Żakiet','Jeansy','Bluzka','Sweter','Marynarka','Garnitur','Kamizelka','Kurtka','Płaszcz','Zasłona','Firana'];
var DEF_USLUGI=['Skrócenie','Poszerzenie','Zwężenie','Wymiana zamka','Wymiana podszewki','Cerowanie','Łatanie','Przyszycie guzika','Wymiana gumki','Zaszewki','Podszycie','Podłożenie','Podłożenie podszywarką','Szycie na miarę','Usługa szycia'];

function getCat(){
  var c=null;try{c=JSON.parse(localStorage.getItem('pracownia_catalog')||'null')}catch(e){}
  if(!c)c={};
  // każda lista osobno: gdy któraś jest pusta, wracają listy startowe
  if(!Array.isArray(c.rzeczy)||!c.rzeczy.length)c.rzeczy=DEF_RZECZY.map(function(n){return{n:n,c:0}});
  if(!Array.isArray(c.uslugi)||!c.uslugi.length)c.uslugi=DEF_USLUGI.map(function(n){return{n:n,p:'',c:0}});
  return c;
}
function saveCat(c){localStorage.setItem('pracownia_catalog',JSON.stringify(c))}
function sortMode(t){return localStorage.getItem('pracownia_sort_'+t)==='use'?'use':'az'}
function setSortMode(t,m){localStorage.setItem('pracownia_sort_'+t,m);if(t==='rzeczy')renderItemList();else renderSvcList()}
function sortedFor(t){
  var l=getCat()[t].slice();
  if(sortMode(t)==='az')l.sort(function(a,b){return String(a.n).localeCompare(String(b.n),'pl',{sensitivity:'base'})});
  else l.sort(byUse);
  return l;
}
function sortPills(t){
  var m=sortMode(t);
  return'<button type="button" class="sort-pill'+(m==='az'?' on':'')+'" onclick="setSortMode(\''+t+'\',\'az\')">A–Z</button><button type="button" class="sort-pill'+(m==='use'?' on':'')+'" onclick="setSortMode(\''+t+'\',\'use\')">Najczęstsze</button>';
}
function byUse(a,b){return(b.c||0)-(a.c||0)}
function sortedCat(t){return getCat()[t].slice().sort(byUse)}
function cleanNm(v){return String(v||'').replace(/[,;|]/g,' ').replace(/\s+/g,' ').trim().slice(0,60)}
function findSvc(n){var k=String(n).toLowerCase();return getCat().uslugi.filter(function(u){return String(u.n).toLowerCase()===k})[0]}
function parseSvc(s){return String(s||'').split(',').map(function(x){return x.trim()}).filter(Boolean)}

// --- rzecz (pole z podpowiedziami) ---
function rndListIt(){document.getElementById('aList').innerHTML=sortedCat('rzeczy').map(function(i){return'<option value="'+esc(i.n)+'">'}).join('');try{rndItemQuick()}catch(e){}}
function rndItemQuick(){
  var el=document.getElementById('itemQuick');if(!el)return;
  var v=document.getElementById('desc').value,q=plain(v).toLowerCase().trim();
  var all=sortedCat('rzeczy'),exact=all.some(function(i){return plain(String(i.n)).toLowerCase()===q});
  var l=all.filter(function(i){return!q||exact||plain(String(i.n)).toLowerCase().indexOf(q)!==-1}).slice(0,5);
  el.innerHTML=l.map(function(i){var on=String(i.n).toLowerCase()===v.trim().toLowerCase();
    return'<button type="button" class="t-chip'+(on?' on':'')+'" data-n="'+esc(i.n)+'" onclick="pickItem(this.dataset.n)">'+esc(i.n)+'</button>'}).join('')+'<button type="button" class="t-chip more" onclick="openItem()">Więcej ▾</button>';
}
function pickItem(n){document.getElementById('desc').value=n;rndItemQuick()}
function openItem(){document.getElementById('itemSearch').value='';renderItemList();document.getElementById('itemMod').style.display='flex'}
function closeItem(){document.getElementById('itemMod').style.display='none'}
function renderItemList(){
  var q=plain(document.getElementById('itemSearch').value||'').toLowerCase().trim();
  var sp=document.getElementById('itemSort');if(sp)sp.innerHTML=sortPills('rzeczy');
  var l=sortedFor('rzeczy').filter(function(i){return!q||plain(String(i.n)).toLowerCase().indexOf(q)!==-1});
  document.getElementById('itemList').innerHTML=(l.length?'':'<p style="color:#64748b">Brak takiej rzeczy — wpisz ją w polu „Rzecz”, a dopisze się do listy.</p>')+l.map(function(i){
    return'<button type="button" class="svc-row" data-n="'+esc(i.n)+'" onclick="pickItem(this.dataset.n);closeItem()"><span>'+esc(i.n)+'</span></button>'}).join('');
}

// --- usługi wybrane w zleceniu ---
function renderSvc(){
  var ch=document.getElementById('svcChips'),q=document.getElementById('svcQuick');
  ch.innerHTML=!selSvc.length?'<span class="svc-ph">Wybierz usługę…</span>':selSvc.map(function(n){return'<span class="svc-chip" data-n="'+esc(n)+'" onclick="rmSvc(this.dataset.n)">'+esc(n)+' ✕</span>'}).join('');
  var sel=selSvc.map(function(x){return x.toLowerCase()});
  q.innerHTML=sortedCat('uslugi').filter(function(u){return sel.indexOf(String(u.n).toLowerCase())===-1}).slice(0,5).map(function(u){return'<button type="button" class="t-chip" data-n="'+esc(u.n)+'" onclick="addSvc(this.dataset.n)">+ '+esc(u.n)+'</button>'}).join('')+'<button type="button" class="t-chip more" onclick="openSvc()">Więcej ▾</button>';
}
function addSvc(n){n=cleanNm(n);if(!n)return;if(selSvc.some(function(x){return x.toLowerCase()===n.toLowerCase()}))return;selSvc.push(n);renderSvc();autoPrice();if(document.getElementById('svcMod').style.display==='flex')renderSvcList()}
function rmSvc(n){selSvc=selSvc.filter(function(x){return x!==n});renderSvc();autoPrice();if(document.getElementById('svcMod').style.display==='flex')renderSvcList()}
function togSvc(n){selSvc.some(function(x){return x.toLowerCase()===String(n).toLowerCase()})?rmSvc(selSvc.filter(function(x){return x.toLowerCase()===String(n).toLowerCase()})[0]):addSvc(n)}

// --- cena z cennika ---
function autoPrice(){
  if(priceTouched)return;
  var sum=0;selSvc.forEach(function(s){var u=findSvc(s);if(u&&numVal(u.p)>0)sum+=numVal(u.p)});
  var el=document.getElementById('price');
  if(sum>0)el.value=String(Math.round(sum*100)/100);else if(!selSvc.length)el.value='';
  updDue();
}
function onPrice(){priceTouched=document.getElementById('price').value.trim()!=='';updDue()}

// --- okno wyboru usług ---
function openSvc(){document.getElementById('svcCustom').value='';renderSvcList();document.getElementById('svcMod').style.display='flex'}
function closeSvc(){document.getElementById('svcMod').style.display='none'}
function renderSvcList(){
  var sel=selSvc.map(function(x){return x.toLowerCase()});
  var q=plain(document.getElementById('svcCustom').value||'').toLowerCase().trim();
  var sp=document.getElementById('svcSort');if(sp)sp.innerHTML=sortPills('uslugi');
  var lst=sortedFor('uslugi').filter(function(u){return!q||plain(String(u.n)).toLowerCase().indexOf(q)!==-1});
  document.getElementById('svcList').innerHTML=(lst.length?'':'<p style="color:#64748b">Brak takiej usługi na liście — naciśnij „Dodaj”, żeby dopisać.</p>')+lst.map(function(u){
    var on=sel.indexOf(String(u.n).toLowerCase())!==-1;
    return'<button type="button" class="svc-row'+(on?' on':'')+'" data-n="'+esc(u.n)+'" onclick="togSvc(this.dataset.n)"><span>'+(on?'✓ ':'')+esc(u.n)+'</span><span class="svc-pr">'+(numVal(u.p)>0?numVal(u.p)+' zł':'')+'</span></button>';
  }).join('');
}
function addCustomSvc(){var el=document.getElementById('svcCustom');addSvc(el.value);el.value='';renderSvcList()}

// --- edycja list (wspólnych dla wszystkich telefonów) ---
function openCat(t){catTab=t||'rzeczy';var c=getCat();catDraft={rzeczy:c.rzeczy.map(function(x){return{n:x.n,c:x.c}}),uslugi:c.uslugi.map(function(x){return{n:x.n,p:x.p,c:x.c}})};catOpen=true;closeSvc();renderCat();document.getElementById('catMod').style.display='flex'}
function catTabSw(t){catTab=t;renderCat()}
function renderCat(){
  document.getElementById('catT1').classList.toggle('active',catTab==='rzeczy');
  document.getElementById('catT2').classList.toggle('active',catTab==='uslugi');
  var u=catTab==='uslugi';
  document.getElementById('catRows').innerHTML=catDraft[catTab].map(function(x,i){
    return'<div class="cat-row"><input type="text" value="'+esc(x.n)+'" oninput="catSet(\'n\','+i+',this.value)" placeholder="nazwa">'+(u?'<input type="number" class="cat-pr" value="'+esc(x.p)+'" oninput="catSet(\'p\','+i+',this.value)" placeholder="zł">':'')+'<button type="button" class="cat-del" onclick="catDel('+i+')">🗑️</button></div>';
  }).join('');
}
function catSet(f,i,v){catDraft[catTab][i][f]=v}
function catDel(i){catDraft[catTab].splice(i,1);renderCat()}
function catAdd(){catDraft[catTab].push(catTab==='uslugi'?{n:'',p:'',c:0}:{n:'',c:0});renderCat();var r=document.querySelectorAll('#catRows .cat-row');if(r.length)r[r.length-1].querySelector('input').focus()}
function closeCat(){catOpen=false;catDraft=null;document.getElementById('catMod').style.display='none'}
function saveCatalog(){
  var old=getCat(),cnt={};
  old.rzeczy.forEach(function(x){cnt['r|'+String(x.n).toLowerCase()]=x.c||0});
  old.uslugi.forEach(function(x){cnt['u|'+String(x.n).toLowerCase()]=x.c||0});
  var seen={},out={rzeczy:[],uslugi:[]};
  ['rzeczy','uslugi'].forEach(function(t){catDraft[t].forEach(function(x){
    var n=cleanNm(x.n),k=t[0]+'|'+n.toLowerCase();if(!n||seen[k])return;seen[k]=1;
    var it={n:n,c:cnt[k]||0};if(t==='uslugi'){var p=String(x.p==null?'':x.p).replace(',','.').trim();it.p=(p!==''&&!isNaN(Number(p))&&Number(p)>=0)?Number(p):''}
    out[t].push(it)})});
  if(!out.rzeczy.length&&!out.uslugi.length){alert('Lista nie może być pusta.');return}
  saveCat(out);
  qChg('catalog_save',{rzeczy:out.rzeczy.map(function(x){return{n:x.n}}),uslugi:out.uslugi.map(function(x){return{n:x.n,p:x.p}})});
  closeCat();rndListIt();renderSvc();autoPrice();
}

// --- licznik "najczęstsze" ---
function useCat(desc,svcArr){
  var c=getCat(),dn=cleanNm(desc),d=dn.toLowerCase(),sv=svcArr.map(cleanNm).filter(Boolean),ch=false,bumped=null;
  if(d){
    var dw=' '+plain(dn).toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim()+' ';
    // dokładna nazwa z listy albo opis zawierający nazwę z listy ("zielone spodnie" -> Spodnie)
    var best=null;
    c.rzeczy.forEach(function(x){
      var nn=plain(String(x.n)).toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
      if(!nn)return;
      if(dw.indexOf(' '+nn+' ')!==-1&&(!best||nn.length>best.len))best={item:x,len:nn.length};
    });
    if(best)bumped=best.item;
    else{c.rzeczy.push({n:dn,c:0});bumped=c.rzeczy[c.rzeczy.length-1]}
    bumped.c=(bumped.c||0)+1;ch=true;
  }
  sv.forEach(function(n){if(!c.uslugi.some(function(x){return String(x.n).toLowerCase()===n.toLowerCase()}))c.uslugi.push({n:n,p:'',c:0})});
  var sl=sv.map(function(x){return x.toLowerCase()});
  c.uslugi.forEach(function(x){if(sl.indexOf(String(x.n).toLowerCase())!==-1){x.c=(x.c||0)+1;ch=true}});
  if(ch){saveCat(c);rndListIt();renderSvc();qChg('catalog_use',{items:bumped?[bumped.n]:[],services:sv})}
}
