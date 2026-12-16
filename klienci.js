(window.__v=window.__v||{})['klienci.js']='1216-A';
function plZl(n){var a=n%10,b=n%100;return n===1?'zlecenie':(a>=2&&a<=4&&!(b>=12&&b<=14))?'zlecenia':'zleceń'}
// Kartoteka klientów: lista osób, historia ich zleceń, zmiana imienia, Excel
var kliCur=null;
function kliBox(){
  var b=document.getElementById('kliMod');
  if(!b){
    b=document.createElement('div');b.id='kliMod';b.className='m-bg';
    b.innerHTML='<div class="m-card tall"><h3 id="kliH">👥 Klienci</h3><div id="kliBody"></div><div class="m-btns"><button class="act blue" onclick="closeKlienci()">Zamknij</button></div></div>';
    document.body.appendChild(b);
  }
  return b;
}
function closeKlienci(){var b=document.getElementById('kliMod');if(b)b.style.display='none';kliCur=null}
function openKlienci(){
  kliBox().style.display='flex';kliCur=null;
  document.getElementById('kliH').innerText='👥 Klienci';
  document.getElementById('kliBody').innerHTML='<div class="kl-top"><input type="text" id="kliIn" placeholder="🔍 Szukaj: imię, nazwisko, telefon" autocomplete="off" oninput="kliList()"></div><div id="kliInfo" class="sz-info"></div><div class="svc-list" id="kliLst"></div>';
  if(typeof gAttachAll==='function'){var i=document.getElementById('kliIn');i.removeAttribute('data-mic');gAttachAll()}
  kliList();
}
function kliSum(c){var s=0;c.orders.forEach(function(o){if(o.status!=='anulowane')s+=numVal(o.price)});return s}
function kliN(c){return c.orders.filter(function(o){return String(o.key).indexOf('~')<0}).length}
function kliList(){
  var q=szPlain(document.getElementById('kliIn').value).trim(),toks=q?q.split(/\s+/):[];
  var all=cliAll().filter(function(c){
    var hay=szPlain(c.name+' '+(c.nums||[c.phone]).join(' '));
    for(var i=0;i<toks.length;i++)if(hay.indexOf(toks[i])===-1)return false;return true;
  });
  all.sort(function(a,b){
    if(!a.name!==!b.name)return a.name?-1:1;
    return(a.name||a.phone).localeCompare(b.name||b.phone,'pl');
  });
  var shown=all.slice(0,80);
  document.getElementById('kliInfo').innerText='Osób: '+all.length+(all.length>80?' (pokazuję 80 — wpisz fragment nazwiska)':'');
  document.getElementById('kliLst').innerHTML=shown.length?shown.map(function(c){
    var s=kliSum(c);
    return'<div class="kl-row" data-p="'+c.phone+'" onclick="kliOpen(this.dataset.p)"><div><span class="kl-n">'+(c.name?esc(c.name):'<i>bez imienia</i>')+'</span><br><small>'+ico('phone','s')+' '+cliFmt(c.phone)+((c.nums&&c.nums.length>1)?' <b>+'+(c.nums.length-1)+' '+(c.nums.length===2?'numer':'numery')+'</b>':'')+'</small></div><div style="text-align:right"><b>'+kliN(c)+'</b> '+plZl(kliN(c))+'<br><small>'+(s?s+' zł':'')+'</small></div></div>';
  }).join(''):'<div style="text-align:center;color:#64748b;padding:18px">Brak klientów. Imię zapisuje się razem ze zleceniem (potrzebny numer telefonu).</div>';
}
function kliOpen(p){
  var c=cliAll().filter(function(x){return x.phone===p})[0];if(!c)return;
  kliCur=p;
  document.getElementById('kliH').innerText='👤 '+(c.name||cliFmt(p));
  var ord=c.orders.sort(function(a,b){return(dNum(ensYr(b.dateIn))||0)-(dNum(ensYr(a.dateIn))||0)||(b.updatedAt||0)-(a.updatedAt||0)});
  var s=kliSum(c),dts=ord.map(function(o){return dNum(ensYr(o.dateIn))}).filter(Boolean),fst=dts.length?Math.min.apply(null,dts):0,lst=dts.length?Math.max.apply(null,dts):0;
  var dfmt=function(n){var t=String(n);return t.slice(6,8)+'.'+t.slice(4,6)+'.'+t.slice(0,4)};
  document.getElementById('kliBody').innerHTML=
   '<div class="kl-ed"><input type="text" id="kliNm" value="'+esc(c.name)+'" placeholder="Imię i nazwisko"><button type="button" class="k-btn" onclick="kliRename()">💾 Zapisz</button></div>'+
   '<div class="kl-nums"><div class="cl-t">Numery telefonu</div>'+cliNumsHtml(p)+'<button type="button" class="act" style="background:#0d9488;width:100%;margin-top:6px" onclick="cliNumOpen()">➕ Dodaj numer telefonu</button></div><div class="kl-sum"><div><span>Zleceń</span><b>'+kliN(c)+'</b></div><div><span>Łącznie</span><b>'+s+' zł</b></div><div><span>Pierwsza wizyta</span><b>'+(fst?dfmt(fst):'—')+'</b></div><div><span>Ostatnia</span><b>'+(lst?dfmt(lst):'—')+'</b></div></div>'+
   '<div class="m-btns" style="margin:6px 0"><button type="button" class="act green" onclick="kliNew()">➕ Nowe zlecenie</button><button type="button" class="act blue" onclick="kliXls()">📊 Excel</button><button type="button" class="act" onclick="openKlienci()">← Lista</button></div>'+
   '<div class="svc-list">'+(ord.length?(function(){
      var g=cliSort(ord);
      return(g.act.length?'<div class="cl-t">W toku ('+g.act.length+')</div>'+g.act.map(cliRowHtml).join(''):'<div class="cl-t">Nic nie jest teraz w toku</div>')+
        (g.cl.length?'<div class="cl-t">Zakończone ('+g.cl.length+')</div>'+g.cl.map(cliRowHtml).join(''):'');
    })():'<div style="text-align:center;color:#64748b;padding:14px">Brak zleceń.</div>')+'</div>';
}
function cliNumsHtml(main){
  var h='<div class="kl-num"><span>'+ico('phone','s')+' <b>'+cliFmt(main)+'</b> <small>(główny)</small></span></div>';
  parseAlts(cliAltsMap()[main]).forEach(function(a){
    h+='<div class="kl-num'+(a.un?' un':'')+'"><span>'+ico('phone','s')+' <b>'+cliFmt(a.p)+'</b>'+(a.un?' <small>(nieużywany)</small>':'')+'</span><span class="kl-nb"><button type="button" class="k-btn" data-n="'+a.p+'" onclick="cliToggleUn(this.dataset.n)">'+(a.un?'Używany':'Nieużywany')+'</button><button type="button" class="k-btn" data-n="'+a.p+'" onclick="cliMakeMain(this.dataset.n)">★ Główny</button><button type="button" class="k-btn" data-n="'+a.p+'" onclick="cliDelNum(this.dataset.n)">✖</button></span></div>';
  });
  return h;
}
function cliAltsSave(main,list){
  var am=cliAltsMap();if(list.length)am[main]=altsStr(list);else delete am[main];cliAltsSet(am);
  qChg('client_save',{phone:main,name:cliMap()[main]||'',alts:altsStr(list)});
}
function cliToggleUn(n){
  var l=parseAlts(cliAltsMap()[kliCur]);l.forEach(function(a){if(a.p===n)a.un=!a.un});
  cliAltsSave(kliCur,l);kliOpen(kliCur);
}
function cliDelNum(n){
  askYN('Usunąć numer '+cliFmt(n)+' z kartoteki tego klienta?\n\nZlecenia z tym numerem zostaną, ale pokażą się jako osobny klient.',function(){
    var l=parseAlts(cliAltsMap()[kliCur]).filter(function(a){return a.p!==n});
    cliAltsSave(kliCur,l);kliOpen(kliCur);rndAll();
  },'Usuń numer');
}
// ustaw numer z listy jako główny (stary główny zostaje jako „inny numer”)
function cliMakeMain(n){
  var old=kliCur,names=cliMap(),am=cliAltsMap(),nm=names[old]||'';
  var list=[{p:old,un:false}].concat(parseAlts(am[old]).filter(function(a){return a.p!==n}));
  delete am[old];delete names[old];am[n]=altsStr(list);if(nm)names[n]=nm;
  cliSet(names);cliAltsSet(am);
  qChg('client_save',{phone:old,name:'',alts:''});
  qChg('client_save',{phone:n,name:nm,alts:altsStr(list)});
  kliCur=n;kliOpen(n);rndAll();
}
function cliNumOpen(){document.getElementById('numIn').value='';document.getElementById('numWho').innerText='Klient: '+(cliName(kliCur)||cliFmt(kliCur));document.getElementById('numMod').style.display='flex';setTimeout(function(){try{document.getElementById('numIn').focus()}catch(e){}},50)}
function cliNumClose(){document.getElementById('numMod').style.display='none'}
function cliNumGo(){
  var n=ph9(document.getElementById('numIn').value),main=kliCur;
  if(n.length<9){alert('Wpisz pełny, 9-cyfrowy numer telefonu.');return}
  if(cliNums(main).indexOf(n)>-1){alert('Ten numer jest już przy tym kliencie.');return}
  var rev=cliRev();
  if(rev[n]){alert('Ten numer należy już do innego klienta ('+(cliName(rev[n])||cliFmt(rev[n]))+'). Najpierw usuń go tam.');return}
  cliNumClose();
  var other=cliAll().filter(function(c){return c.phone===n})[0];
  var add=function(merge){
    var names=cliMap(),am=cliAltsMap(),list=parseAlts(am[main]);
    list.push({p:n,un:false});
    if(merge&&other){
      parseAlts(am[n]).forEach(function(a){if(a.p!==main&&!list.some(function(x){return x.p===a.p}))list.push(a)});
      if(!names[main]&&names[n])names[main]=names[n];
      delete names[n];delete am[n];cliSet(names);cliAltsSet(am);
      qChg('client_save',{phone:n,name:'',alts:''});
      qChg('client_save',{phone:main,name:names[main]||'',alts:altsStr(list)});
      am=cliAltsMap();am[main]=altsStr(list);cliAltsSet(am);
    }else cliAltsSave(main,list);
    kliOpen(main);rndAll();
  };
  var on=other?other.orders.filter(function(o){return String(o.key).indexOf('~')<0}).length:0;
  if(other&&(on>0||other.name))askYN('Numer '+cliFmt(n)+' ma już '+on+' '+plZl(on)+(other.name?' ('+other.name+')':'')+'.\n\nPołączyć z tym klientem? Zlecenia z obu numerów będą razem.',function(){add(true)},'Połącz');
  else add(false);
}
function kliRename(){
  if(!kliCur)return;
  var v=document.getElementById('kliNm').value;
  saveClientName(kliCur,v);
  toast(v.trim()?'Zapisano imię':'Usunięto imię');
  kliOpen(kliCur);rndAll();
}
function kliNew(){
  var p=kliCur;if(!p)return;
  var nm=cliMap()[p]||'';
  closeKlienci();swTab('form');
  if(typeof clrForm==='function')clrForm();
  document.getElementById('phone').value=cliFmt(p);
  document.getElementById('cname').value=nm;cnAuto=nm;
  chkClient();
}
function kliXls(){
  var c=cliAll().filter(function(x){return x.phone===kliCur})[0];
  if(!c||!c.orders.length){alert('Brak zleceń.');return}
  expCSV(c.orders);
}
