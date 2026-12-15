(window.__v=window.__v||{})['klienci.js']=27;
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
    var hay=szPlain(c.name+' '+c.phone);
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
    return'<div class="kl-row" data-p="'+c.phone+'" onclick="kliOpen(this.dataset.p)"><div><span class="kl-n">'+(c.name?esc(c.name):'<i>bez imienia</i>')+'</span><br><small>📞 '+cliFmt(c.phone)+'</small></div><div style="text-align:right"><b>'+kliN(c)+'</b> '+plZl(kliN(c))+'<br><small>'+(s?s+' zł':'')+'</small></div></div>';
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
   '<div class="sz-info">📞 '+cliFmt(p)+'</div><div class="kl-sum"><div><span>Zleceń</span><b>'+kliN(c)+'</b></div><div><span>Łącznie</span><b>'+s+' zł</b></div><div><span>Pierwsza wizyta</span><b>'+(fst?dfmt(fst):'—')+'</b></div><div><span>Ostatnia</span><b>'+(lst?dfmt(lst):'—')+'</b></div></div>'+
   '<div class="m-btns" style="margin:6px 0"><button type="button" class="act green" onclick="kliNew()">➕ Nowe zlecenie</button><button type="button" class="act blue" onclick="kliXls()">📊 Excel</button><button type="button" class="act" onclick="openKlienci()">← Lista</button></div>'+
   '<div class="svc-list">'+(ord.map(function(o){
      var st=o.status==='anulowane'?'❌ anulowane':o.status==='odebrane'?'🤝 odebrane':o.status==='gotowe'?'✅ gotowe':'📥 przyjęte',cc=o.status==='anulowane'?'picked':o.status==='odebrane'?'picked':o.status==='gotowe'?'ready':'new';
      return'<div class="kl-ord '+cc+'"><b>'+esc(ensYr(o.dateIn)||'—')+'</b> · '+esc(o.cardNo||'Brak nr')+' · '+st+(o.extra&&o.extra.fix?' · <b>🔁 poprawka '+o.extra.fix+'</b>':'')+(String(o.key).indexOf('~')>-1?' · <small>(wcześniejsza runda)</small>':'')+'<br>'+esc(o.desc||'Zlecenie')+(o.svc?' — '+esc(o.svc):'')+(o.notes?'<br><small>📝 '+esc(o.notes)+'</small>':'')+'<br><small>'+inOutLine(o)+'</small>'+(o.price?'<br><b>'+esc(o.price)+' zł</b>'+(o.status==='odebrane'&&numVal(o.deposit)>0?' <small>(zadatek '+numVal(o.deposit)+(numVal(o.payOut)>0?' + dopłata '+numVal(o.payOut):'')+')</small>':''):'')+'</div>';
   }).join('')||'<div style="text-align:center;color:#64748b;padding:14px">Brak zleceń.</div>')+'</div>';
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
