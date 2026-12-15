(window.__v=window.__v||{})['glos.js']='1215-A';
// Obsługa głosu: mikrofony przy polach, wyszukiwanie i komendy wydruku kart.
// Rozpoznawanie mowy wykonuje przeglądarka (Chrome na Androidzie, wymaga internetu).
(function(){
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;

// ---------- pomocnicze ----------
function P(s){return String(s==null?'':s).toLowerCase().replace(/ą/g,'a').replace(/ć/g,'c').replace(/ę/g,'e').replace(/ł/g,'l').replace(/ń/g,'n').replace(/ó/g,'o').replace(/ś/g,'s').replace(/[źż]/g,'z')}
function stem(s){return P(s).replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim()}
function E(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function cap(s){s=String(s||'').trim();return s?s.charAt(0).toUpperCase()+s.slice(1):s}
function lev(a,b){
  var m=a.length,n=b.length,d=[],i,j;
  for(i=0;i<=m;i++){d[i]=[i]}for(j=1;j<=n;j++)d[0][j]=j;
  for(i=1;i<=m;i++)for(j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a.charAt(i-1)===b.charAt(j-1)?0:1));
  return d[m][n];
}
function score(a,b){
  if(!a||!b)return 0;if(a===b)return 1;
  var m=Math.min(a.length,b.length),cp=0;while(cp<m&&a.charAt(cp)===b.charAt(cp))cp++;
  if(m>=4&&cp>=Math.max(4,Math.ceil(0.75*m))&&Math.abs(a.length-b.length)<=3)return 0.9;
  return 1-lev(a,b)/Math.max(a.length,b.length);
}
// najlepsze dopasowanie tekstu do listy pozycji {n:...}
function matchOne(text,list){
  var t=stem(text),best=null;
  (list||[]).forEach(function(it){var s=score(t,stem(it.n));if(!best||s>best.score)best={item:it,score:s}});
  return best;
}

// liczby słownie
var D1={zero:0,jeden:1,jedna:1,jedno:1,dwa:2,dwie:2,trzy:3,cztery:4,piec:5,szesc:6,siedem:7,osiem:8,dziewiec:9};
var D2={dziesiec:10,jedenascie:11,dwanascie:12,trzynascie:13,czternascie:14,pietnascie:15,szesnascie:16,siedemnascie:17,osiemnascie:18,dziewietnascie:19,dwadziescia:20,trzydziesci:30,czterdziesci:40,piecdziesiat:50,szescdziesiat:60,siedemdziesiat:70,osiemdziesiat:80,dziewiecdziesiat:90,sto:100};
function digitsOf(text){ // cyfry po kolei, np. "pięć zero pięć 123" -> "505123"
  var out='',toks=String(text||'').replace(/[,.\-]/g,' ').split(/\s+/);
  toks.forEach(function(t){
    if(/^\+?\d+$/.test(t)){out+=t.replace('+','')}
    else{var p=P(t);if(D1.hasOwnProperty(p))out+=D1[p]}
  });
  return out;
}
function digitish(text){
  var toks=String(text||'').trim().split(/\s+/).filter(Boolean);if(!toks.length)return false;
  var n=0;toks.forEach(function(t){if(/^\+?\d+$/.test(t)||D1.hasOwnProperty(P(t)))n++});
  return n/toks.length>=0.7;
}
function countOf(text){ // pierwsza liczba: "5", "pięć", "dwadzieścia pięć"
  var toks=String(text||'').split(/\s+/),sum=0,found=false;
  for(var i=0;i<toks.length;i++){
    var t=toks[i],p=P(t);
    if(/^\d+$/.test(t)){if(found)break;return parseInt(t,10)}
    if(D2.hasOwnProperty(p)){sum+=D2[p];found=true}
    else if(D1.hasOwnProperty(p)){sum+=D1[p];found=true}
    else if(found)break;
  }
  return found?sum:null;
}

// ---------- okno nagrywania ----------
var ov=null,rec=null,state=null;
var MICH='<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>Mów';
function css(){
  if(document.getElementById('gCss'))return;
  var s=document.createElement('style');s.id='gCss';
  s.textContent='.mic-w{position:relative;display:block;flex:1;min-width:0}.mic-w>input{width:100%;padding-right:84px!important;box-sizing:border-box}'+
  '.mic-b{position:absolute;right:5px;top:50%;transform:translateY(-50%);height:calc(100% - 10px);min-height:38px;border:2px solid #1d4ed8;border-radius:20px;background:#fff;color:#1d4ed8;font-size:13px;font-weight:800;cursor:pointer;padding:0 9px;display:flex;align-items:center;gap:3px;font-family:inherit}.mic-b svg,.mic-d svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.mic-d{background:#fff!important;color:#1d4ed8!important;border:2px solid #1d4ed8!important;border-radius:20px!important;padding:0 11px!important}'+
  '.g-bg{position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:99970;display:none;align-items:flex-end;justify-content:center}'+
  '.g-card{background:#fff;border-radius:20px 20px 0 0;padding:16px 16px 22px;width:100%;max-width:520px;box-shadow:0 -8px 30px rgba(0,0,0,.3);font-family:inherit}'+
  '.g-t{font-size:13px;font-weight:800;color:#475569;text-transform:uppercase;margin-bottom:6px}'+
  '.g-live{font-size:22px;font-weight:700;color:#0f172a;min-height:34px;margin-bottom:8px}'+
  '.g-listen{font-size:20px;font-weight:800;color:#b91c1c;margin-bottom:6px;animation:gp 1.1s ease-in-out infinite}@keyframes gp{50%{opacity:.35}}'+
  '.g-edit{width:100%;box-sizing:border-box;font-size:18px;padding:10px;border:1.5px solid #cbd5e1;border-radius:10px;margin-bottom:8px;display:none}'+
  '.g-res{font-size:18px;line-height:1.4;color:#0f172a;margin-bottom:12px}.g-res small{color:#64748b;font-size:14px}.g-res .g-bad{color:#b91c1c;font-weight:700}'+
  '.g-btns{display:flex;gap:8px;flex-wrap:wrap}.g-b{flex:1;min-width:92px;border:none;border-radius:12px;padding:15px 6px;font-size:17px;font-weight:800;color:#fff;background:#64748b;cursor:pointer}'+
  '.g-pick{border:1.5px solid #cbd5e1;border-radius:12px;padding:10px 12px;margin:6px 0;font-size:18px;cursor:pointer;background:#f8fafc}.g-pick:active{background:#dbeafe}.g-pick small{color:#475569;font-size:14px}'+
  '.g-svc{width:100%;margin:2px 0 6px;border:1.5px solid #1d4ed8;background:#fff;color:#1d4ed8;border-radius:12px;padding:12px;font-size:16px;font-weight:800;cursor:pointer}.g-ok{background:#15803d}.g-again{background:#1d4ed8}.g-x{background:#64748b}';
  document.head.appendChild(s);
}
function ensureOv(){
  css();
  if(ov)return ov;
  ov=document.createElement('div');ov.className='g-bg';ov.id='gOv';
  ov.innerHTML='<div class="g-card"><div class="g-t" id="gT"></div><div class="g-listen" id="gL"></div><div class="g-live" id="gLive"></div><input type="text" class="g-edit" id="gEdit" oninput="gEditChanged()"><div class="g-res" id="gRes"></div><div class="g-btns" id="gB"></div></div>';
  document.body.appendChild(ov);return ov;
}
function $(id){return document.getElementById(id)}
function btn(label,cls,fn){var b=document.createElement('button');b.type='button';b.className='g-b '+cls;b.innerText=label;b.onclick=fn;return b}
function closeOv(){if(rec){try{rec.onend=null;rec.abort()}catch(e){}rec=null}if(ov)ov.style.display='none';state=null}
window.gEditChanged=function(){if(!state)return;state.text=$('gEdit').value;render(state.text)};

// ---------- tryby ----------
var MODES={
  item:{title:'Rzecz',parse:parseItem},
  svc:{title:'Usługi',parse:parseSvc},
  notes:{title:'Uwagi',parse:function(t){var v=cap(t);return v?{ok:true,html:'Uwagi: <b>'+E(v)+'</b>',apply:function(){var el=$('notes');el.value=(el.value?el.value+' ':'')+v}}:null}},
  phone:{title:'Telefon (mów cyfry po kolei)',parse:parsePhone},
  print:{title:'Wydruk kart',parse:parsePrint}
};
function catalogLists(){return(typeof getCat==='function')?getCat():{rzeczy:[],uslugi:[]}}

function parseItem(text){
  var t=String(text||'').trim();if(!t)return null;
  var items=catalogLists().rzeczy,ts=stem(t);
  var whole=matchOne(t,items);
  if(whole&&whole.score>=0.74){
    var nm=whole.item.n;
    return{ok:true,html:'Rzecz: <b>'+E(nm)+'</b>',apply:function(){setDesc(nm)}};
  }
  // opis z nazwą z listy w środku, np. „zielone spodnie”: rzecz = Spodnie, reszta idzie do pola Uwagi/opis
  var words=ts.split(' '),orig=t.split(/\s+/),base=null;
  items.forEach(function(it){
    var iw=stem(it.n).split(' '),n=iw.length;
    for(var i=0;i+n<=words.length;i++){
      var ok=true;for(var j=0;j<n;j++){if(score(words[i+j],iw[j])<0.8){ok=false;break}}
      if(ok&&(!base||n>base.n))base={name:it.n,i:i,n:n};
    }
  });
  if(base&&words.length===orig.length){
    var rest=orig.filter(function(w,idx){return idx<base.i||idx>=base.i+base.n}).join(' ').trim();
    var nm2=base.name;
    return{ok:true,html:'Rzecz: <b>'+E(nm2)+'</b>'+(rest?'<br>Opis do Uwag: <b>'+E(rest)+'</b> <small>(żeby łatwiej znaleźć na wieszaku)</small>':''),
      apply:function(){setDesc(nm2);if(rest){var el=$('notes');el.value=(el.value?el.value+', ':'')+rest}}};
  }
  var v=cap(t);
  return{ok:true,html:'Rzecz: <b>'+E(v)+'</b> <small>nowa — zostanie dodana do listy</small>',apply:function(){setDesc(v)}};
}
function setDesc(v){var d=$('desc');d.value=v;if(typeof rndItemQuick==='function')rndItemQuick()}

var STOP={i:1,oraz:1,plus:1,a:1,jeszcze:1,tez:1,takze:1,do:0};
function parseSvc(text){
  var orig=String(text||'').replace(/[,.;]/g,' ').split(/\s+/).filter(Boolean);
  if(!orig.length)return null;
  var toks=orig.map(stem),uslugi=catalogLists().uslugi,out=[],buf=[];
  function flush(){
    var w=buf.filter(function(x){return!STOP[stem(x)]});buf=[];
    if(w.length){var n=cap(w.join(' '));if(!out.some(function(o){return o.name.toLowerCase()===n.toLowerCase()}))out.push({name:n,isNew:true})}
  }
  var i=0;
  while(i<toks.length){
    if(!toks[i]){i++;continue}
    var hit=null;
    for(var len=Math.min(4,toks.length-i);len>=1&&!hit;len--){
      var cand=toks.slice(i,i+len).join(' ');
      if(STOP[cand])continue;
      var m=matchOne(cand,uslugi);
      if(m&&m.score>=(len===1?0.74:0.8))hit={name:m.item.n,len:len};
    }
    if(hit){flush();if(!out.some(function(o){return o.name===hit.name}))out.push({name:hit.name,isNew:false});i+=hit.len}
    else{buf.push(orig[i]);i++}
  }
  flush();
  if(!out.length)return null;
  var html=out.map(function(o){return'• <b>'+E(o.name)+'</b>'+(o.isNew?' <small>nowa — zostanie dodana do listy</small>':'')}).join('<br>');
  return{ok:true,html:'Usługi:<br>'+html,apply:function(){out.forEach(function(o){addSvc(o.name)})}};
}
function parsePhone(text){
  var d=digitsOf(text);if(d.length===11&&d.indexOf('48')===0)d=d.slice(2);
  if(!d)return{ok:false,html:'<span class="g-bad">Nie usłyszałem cyfr.</span>'};
  var g=d.replace(/(\d{3})(?=\d)/g,'$1 ');
  var warn=d.length!==9?'<br><span class="g-bad">Uwaga: jest '+d.length+' cyfr (powinno być 9).</span>':'';
  return{ok:true,html:'Telefon: <b style="font-size:26px">'+E(g)+'</b>'+warn,apply:function(){var p=$('phone');p.value=d;if(typeof chkClient==='function')chkClient()}};
}
function parsePrint(text){
  var t=stem(text);if(!t)return null;
  var kind=/\b(mal|przerob)/.test(t)?'mala':(/\b(duz|miar)/.test(t)?'duza':null);
  var sex=/(kobiet|dam|pani|babk)/.test(t)?'k':(/(mezczyzn|meski|facet|\bpan\b)/.test(t)?'m':null);
  var n=countOf(text);
  if(!kind||!sex){
    return{ok:false,html:'<span class="g-bad">Powiedz: mała lub duża oraz kobieta lub mężczyzna, np. „mała kobieta, pięć kompletów”.</span>'};
  }
  var val=kind+'_'+sex,names={mala_k:'Przeróbki — kobieta',mala_m:'Przeróbki — mężczyzna',duza_k:'Miarowa — kobieta',duza_m:'Miarowa — mężczyzna'};
  var sheets=n||parseInt($('cardCount').value,10)||1;if(sheets>100)sheets=100;
  var per=kind==='mala'?2:1;
  return{ok:true,print:true,html:'Rodzaj: <b>'+E(names[val])+'</b><br>Kartek A4: <b>'+sheets+'</b> <small>(= '+sheets*per+' kart)</small>'+(n?'':'<br><small>Ilości nie podano — zostaje obecna.</small>'),
    apply:function(){var s=$('cardType');s.value=val;if(typeof userPicked!=='undefined')userPicked=true;onTypeChange();$('cardCount').value=sheets;renderPreview()}};
}

// ---------- działanie okna ----------
function render(text){
  var m=MODES[state.mode],res=$('gRes'),b=$('gB');
  b.innerHTML='';
  var p=null;try{p=m.parse(text)}catch(e){p=null}
  state.parsed=p;
  if(!p){res.innerHTML='<span class="g-bad">Nie rozpoznałem. Spróbuj jeszcze raz albo popraw tekst palcem.</span>'}
  else res.innerHTML=p.html;
  b.appendChild(btn('✖ Anuluj','g-x',closeOv));
  b.appendChild(btn('🎤 Jeszcze raz','g-again',function(){listen()}));
  if(p&&p.ok){
    if(p.print){
      b.appendChild(btn('Tylko ustaw','g-again',function(){var q=state.parsed;closeOv();q.apply()}));
      b.appendChild(btn('✔ Zatwierdź i drukuj','g-ok',function(){var q=state.parsed;closeOv();q.apply();if(typeof printCards==='function')printCards()}));
    }else b.appendChild(btn('✔ Zatwierdź','g-ok',function(){var q=state.parsed;closeOv();q.apply()}));
  }
}
function listen(){
  if(!state)return;
  $('gEdit').style.display='none';$('gRes').innerHTML='';$('gB').innerHTML='';$('gLive').innerText='';
  $('gL').innerText='🎤 Słucham… mów teraz';
  var b=$('gB');b.appendChild(btn('✖ Anuluj','g-x',closeOv));
  rec=new SR();rec.lang='pl-PL';rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=3;
  var finalTxt='',err=null;
  rec.onresult=function(ev){
    var interim='';
    for(var i=ev.resultIndex;i<ev.results.length;i++){
      var r=ev.results[i];
      if(r.isFinal)finalTxt+=r[0].transcript+' ';else interim+=r[0].transcript;
    }
    $('gLive').innerText=(finalTxt+interim).trim();
  };
  rec.onerror=function(ev){err=ev.error};
  rec.onend=function(){
    rec=null;if(!state)return;
    $('gL').innerText='';
    var txt=finalTxt.trim()||$('gLive').innerText.trim();
    if(!txt){
      var msg=err==='not-allowed'||err==='service-not-allowed'?'Brak zgody na mikrofon. Włącz ją w ustawieniach przeglądarki.':err==='network'?'Brak internetu — rozpoznawanie mowy go potrzebuje.':'Nie usłyszałem nic. Spróbuj jeszcze raz.';
      $('gRes').innerHTML='<span class="g-bad">'+msg+'</span>';
      var bb=$('gB');bb.innerHTML='';bb.appendChild(btn('✖ Zamknij','g-x',closeOv));bb.appendChild(btn('🎤 Jeszcze raz','g-again',function(){listen()}));
      return;
    }
    state.text=txt;
    if(state.mode==='search'){closeSearch(txt);return}
    var ed=$('gEdit');ed.value=txt;ed.style.display='block';
    $('gLive').innerText='';
    render(txt);
  };
  try{rec.start()}catch(e){$('gRes').innerHTML='<span class="g-bad">Nie udało się włączyć mikrofonu.</span>'}
}
function closeSearch(txt){
  var id=state.target,el=$(id);closeOv();
  if(!el)return;
  var v=digitish(txt)?digitsOf(txt):txt.trim();
  el.value=v;
  try{el.dispatchEvent(new Event('input',{bubbles:true}))}catch(e){}
}
window.gPickCard=function(k){closeOv();if(typeof edOrd==='function')edOrd(k)};
window.gStart=function(mode,target){
  if(!SR){alert('Rozpoznawanie mowy nie działa w tej przeglądarce. Użyj Chrome na telefonie z Androidem.');return}
  ensureOv();
  state={mode:mode,target:target,text:''};
  $('gT').innerText=(MODES[mode]?MODES[mode].title:'Szukaj');
  ov.style.display='flex';listen();
};

// ---------- mikrofony przy polach ----------
function attach(id,mode,target){
  var inp=$(id);if(!inp||inp.getAttribute('data-mic'))return;
  inp.setAttribute('data-mic','1');
  var w=document.createElement('span');w.className='mic-w';
  inp.parentNode.insertBefore(w,inp);w.appendChild(inp);
  var b=document.createElement('button');b.type='button';b.className='mic-b';b.innerHTML=MICH;b.title='Mów';
  b.onclick=function(){gStart(mode,target||id)};w.appendChild(b);
}
window.gAttachAll=function(){
  if(!SR)return;css();
  attach('cname','name');attach('desc','item');attach('notes','notes');attach('phone','phone');
  var sb=$('svcBox');if(sb&&!$('svcMic')){var mb=document.createElement('button');mb.type='button';mb.id='svcMic';mb.className='mic-b';mb.innerHTML=MICH;mb.title='Mów';mb.onclick=function(){gStart('svc')};sb.appendChild(mb)}
  var cm=$('cardMic');if(cm)cm.style.display='';
  attach('fixWhat','fix');attach('szIn','search','szIn');attach('svcCustom','svc');attach('itemSearch','search','itemSearch');
};
MODES.card={title:'Powiedz numer karty',parse:function(text){
  var d=digitsOf(text);if(!d)return{ok:false,html:'<span class="g-bad">Nie usłyszałem cyfr. Powiedz np. „P K trzy jeden dwa pięć”.</span>'};
  var db=(typeof getDB==='function')?getDB():{},list=Object.keys(db).map(function(k){var r=db[k];r.__k=k;return r}).filter(function(r){return String(r.cardNo||'').replace(/\D/g,'')});
  var dz=d.replace(/^0+/,'')||d;
  function tail(r){return String(r.cardNo||'').replace(/\D/g,'')}
  var ex=list.filter(function(r){var t=tail(r);return t.slice(-d.length)===d||t.replace(/^0+/,'').slice(-dz.length)===dz&&dz.length>=1&&t.replace(/^0+/,'').length>=dz.length});
  if(!ex.length&&d.length>=2)ex=list.filter(function(r){return tail(r).indexOf(d)===0});
  var near=[];
  if(!ex.length)near=list.filter(function(r){var t=tail(r).slice(-d.length);return t.length===d.length&&lev(t,d)<=1});
  var pool=(ex.length?ex:near).sort(function(a,b){return(b.updatedAt||0)-(a.updatedAt||0)}).slice(0,6);
  function row(r){var st=r.status==='odebrane'?' <small>odebrane</small>':'';return'<div class="g-pick" data-k="'+E(r.__k)+'" onclick="gPickCard(this.dataset.k)"><b>'+E(r.cardNo)+'</b>'+st+'<br><small>'+E([cap(typeof cliName==='function'?cliName(r.phone):''),r.desc,r.svc].filter(Boolean).join(' · '))+'</small></div>'}
  if(!pool.length)return{ok:false,html:'Usłyszałem cyfry: <b>'+E(d)+'</b><br><span class="g-bad">Nie ma karty z takim numerem.</span>'};
  if(ex.length===1)return{ok:true,html:'Znaleziono kartę:'+row(pool[0]),apply:function(){gPickCard(pool[0].__k)}};
  return{ok:false,html:'Usłyszałem cyfry: <b>'+E(d)+'</b><br>'+(ex.length?'Pasuje kilka kart — dotknij właściwej:':'Nie ma dokładnie takiej. Najbliższe — dotknij właściwej:')+pool.map(row).join('')};
}};
MODES.name={title:'Powiedz imię i nazwisko',parse:function(text){
  var t=String(text||'').replace(/[.,;!?]+/g,' ').replace(/\s+/g,' ').trim();if(!t)return null;
  var nm=t.split(' ').map(cap).join(' ');
  var l=cliFind(t,true);
  if(l.length===1){var c=l[0];return{ok:true,html:'Znaleziono: <b style="font-size:22px">'+E(c.name)+'</b><br>📞 '+E(cliFmt(c.phone)),apply:function(){cnPick(c.phone)}}}
  if(l.length>1)return{ok:true,html:'Pasuje kilka osób — wybierzesz palcem:<br>'+l.slice(0,6).map(function(c){return'• <b>'+E(c.name)+'</b> <small>'+E(cliFmt(c.phone))+'</small>'}).join('<br>'),apply:function(){var n=$('cname');n.value=nm;n.focus();cnInput()}};
  return{ok:true,html:'Nowa osoba: <b style="font-size:22px">'+E(nm)+'</b><br><small>Nie ma jej jeszcze w bazie.</small>',apply:function(){var n=$('cname');n.value=nm;cnInput()}};
}};
MODES.search={title:'Szukaj'};
MODES.fix={title:'Co poprawiamy?',parse:function(t){var v=cap(t);return v?{ok:true,html:'Poprawka: <b>'+E(v)+'</b>',apply:function(){var el=$('fixWhat');el.value=(el.value?el.value+' ':'')+v}}:null}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',window.gAttachAll);else window.gAttachAll();
})();
