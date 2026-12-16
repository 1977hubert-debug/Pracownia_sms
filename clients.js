(window.__v=window.__v||{})['clients.js']='1216-C';
var cliMore=false;
// znacznik zamknięcia zlecenia (odebrane = godzina wydania, anulowane = godzina anulowania; starsze bez daty: ostatnia zmiana)
function cliTs(o){return o.status==='anulowane'?((o.extra&&o.extra.cancelAt)||o.updatedAt||0):(o.outAt||o.updatedAt||0)}
function cliTsTxt(o){var ex=o.status==='anulowane'?!!(o.extra&&o.extra.cancelAt):!!o.outAt;return fmtHM(cliTs(o))+(ex?'':' (ok.)')}
// aktywne na górze (gotowe pierwsze, potem przyjęte od najstarszego); zamknięte we wspólnej chronologii od najnowszego
function cliSort(list){
  var act=[],cl=[];
  list.forEach(function(o){(o.status==='odebrane'||o.status==='anulowane'?cl:act).push(o)});
  act.sort(function(a,b){return((a.status==='gotowe'?0:1)-(b.status==='gotowe'?0:1))||((dNum(ensYr(a.dateIn))||0)-(dNum(ensYr(b.dateIn))||0))||((a.updatedAt||0)-(b.updatedAt||0))});
  cl.sort(function(a,b){return cliTs(b)-cliTs(a)});
  return{act:act,cl:cl};
}
function cliRowHtml(o){
  var can=o.status==='anulowane',out=o.status==='odebrane',p=numVal(o.price),dp=numVal(o.deposit),due=calcDue(o.price,o.deposit);
  var st=can?'❌ anulowano':out?'🤝 odebrano':o.status==='gotowe'?'✅ gotowe':'📥 przyjęte';
  var when=(can||out)?cliTsTxt(o):(ensYr(o.dateIn)+(o.timeIn?', '+o.timeIn:''));
  var money=can?cancTxt(o):(p>0?(out||due===0?p+' zł · opłacone':p+' zł · do '+(dp>0?'dopłaty':'zapłaty')+' '+due+' zł'):'');
  var cc=(can||out)?'picked':o.status==='gotowe'?'ready':'new';
  var tg=(o.extra&&o.extra.fix?' <small class="fix-tag">🔁 Poprawka '+o.extra.fix+'</small>':'')+(String(o.key).indexOf('~')>-1?' <small class="fix-tag old">📁 wcześniejsza runda</small>':'');
  return'<div class="kl-ord cl-r '+cc+'" data-k="'+esc(o.key)+'" onclick="openDet(this.dataset.k)"><b>'+esc(o.cardNo||'Brak nr')+'</b>'+tg+' · '+st+' <small>'+esc(when)+'</small><br>'+esc(o.desc||'Zlecenie')+(money?' — <b>'+esc(money)+'</b>':'')+'</div>';
}
function phBtns(){
  var ok=document.getElementById('phone').value.replace(/\D/g,'').length>=9;
  ['bIn','bOut'].forEach(function(id){var b=document.getElementById(id);if(b){b.disabled=!ok;b.title=ok?'':'Wpisz telefon klienta'}});
}
function cliToggle(){cliMore=!cliMore;cliListRender()}
function cliListRender(){
  var el=document.getElementById('cliInfo'),ph=document.getElementById('phone').value.replace(/\D/g,'');
  if(!el)return;
  if(ph.length<9){el.style.display='none';return}
  var tail=ph.slice(-9),nums=cliNums(cliMain(tail));
  var others=Object.entries(getDB()).filter(function(e){return e[0]!==ldKey&&nums.indexOf(ph9(e[1].phone))>-1}).map(function(e){return Object.assign({},e[1],{key:e[0]})});
  if(!others.length){el.style.display='none';return}
  var real=others.filter(function(o){return o.status!=='anulowane'&&String(o.key).indexOf('~')<0}).length;
  var g=cliSort(others),h='<div class="cl-h"><span>🙂 <b>Klient wraca</b> — to jego '+(real+1)+'. zlecenie'+(nums.length>1?'<br><small>'+ico('phone','s')+' jego numery: '+nums.map(cliFmt).join(', ')+'</small>':'')+'</span><button type="button" class="k-btn" onclick="openClient()">Kartoteka</button></div>';
  h+=g.act.length?'<div class="cl-t">W toku ('+g.act.length+')</div>'+g.act.map(cliRowHtml).join(''):'<div class="cl-t">Nic nie jest teraz w toku</div>';
  if(g.cl.length)h+='<div class="cl-more" onclick="cliToggle()">Wcześniejsze ('+g.cl.length+') '+(cliMore?'▴':'▾')+'</div>'+(cliMore?g.cl.map(cliRowHtml).join(''):'');
  if(!ldKey)h+='<button type="button" class="cl-split" onclick="cliSplitAsk()">To inny klient — numer ma nowego właściciela</button>';
  el.innerHTML=h;el.style.display='block';
}
// numer przeszedł na nowego właściciela: stare zlecenia odłączamy od numeru (zostają w bazie, do znalezienia w Szukaj)
function cliSplitAsk(){
  var ph=ph9(document.getElementById('phone').value);if(ph.length<9)return;
  var nm=cliName(ph),olds=Object.entries(getDB()).filter(function(e){return ph9(e[1].phone)===ph}),act=olds.filter(function(e){return e[1].status==='przyjeto'||e[1].status==='gotowe'}).length;
  askYN('Numer '+cliFmt(ph)+' należał do: '+(nm||'(bez imienia)')+' ('+olds.length+' '+plZl(olds.length)+').\n\nTo teraz inny klient?\nStare zlecenia zostają w bazie (znajdziesz je w Szukaj po karcie, nazwisku albo rzeczy), ale przestają być przypisane do tego numeru.'+(act?'\n\n⚠️ '+act+' z nich jest jeszcze w toku — zostanie bez telefonu.':''),function(){cliSplit(ph)},'Tak, inny klient');
}
function cliSplit(ph){
  var db=getDB(),names=cliMap(),am=cliAltsMap(),oldName=names[ph]||'',main=cliMain(ph);
  var snap={orders:{},names:JSON.parse(JSON.stringify(names)),alts:JSON.parse(JSON.stringify(am))},now=Date.now(),touched=[];
  Object.keys(db).forEach(function(k){
    var i=db[k];if(ph9(i.phone)!==ph)return;
    snap.orders[k]=JSON.parse(JSON.stringify(i));
    i.extra=Object.assign({},i.extra||{},{prevPhone:ph,prevName:oldName||(names[main]||'')});
    i.phone='';i.updatedAt=now;touched.push(k);
  });
  // numer w kartotece: odłącz od starego klienta
  if(main!==ph){
    var l=parseAlts(am[main]).filter(function(a){return a.p!==ph});
    if(l.length)am[main]=altsStr(l);else delete am[main];
    cliAltsSet(am);qChg('client_save',{phone:main,name:names[main]||'',alts:altsStr(l)});
  }else{
    var L=parseAlts(am[ph]);
    if(L.length){
      var nx=L.filter(function(a){return !a.un})[0]||L[0],rest=L.filter(function(a){return a.p!==nx.p});
      delete am[ph];delete names[ph];if(rest.length)am[nx.p]=altsStr(rest);if(oldName)names[nx.p]=oldName;
      cliSet(names);cliAltsSet(am);
      qChg('client_save',{phone:ph,name:'',alts:''});qChg('client_save',{phone:nx.p,name:oldName,alts:altsStr(rest)});
    }else if(oldName){delete names[ph];cliSet(names);qChg('client_save',{phone:ph,name:'',alts:''})}
  }
  saveDB(db);
  touched.forEach(function(k){qChg('upsert',{item:Object.assign({},db[k],{key:k}),base:snap.orders[k].updatedAt||0})});
  var n=document.getElementById('cname');if(n){n.value='';cnAuto=''}
  chkClient();if(typeof rndAll==='function')rndAll();
  toast('Numer ma teraz nowego klienta. Stare zlecenia: Szukaj → '+(oldName||cliFmt(ph)),function(){
    var d=getDB();Object.keys(snap.orders).forEach(function(k){d[k]=snap.orders[k];d[k].updatedAt=Date.now()});saveDB(d);
    cliSet(snap.names);cliAltsSet(snap.alts);
    Object.keys(snap.orders).forEach(function(k){qChg('upsert',{item:Object.assign({},d[k],{key:k}),base:now})});
    qChg('client_save',{phone:main,name:snap.names[main]||'',alts:snap.alts[main]||''});
    if(main!==ph&&(snap.names[ph]||snap.alts[ph]))qChg('client_save',{phone:ph,name:snap.names[ph]||'',alts:snap.alts[ph]||''});
    chkClient();if(typeof rndAll==='function')rndAll();
  },12000);
}
function chkClient(){
  cnFromPhone();phBtns();
  var bc=document.getElementById('bCall');if(bc)bc.style.opacity=document.getElementById('phone').value.replace(/\D/g,'').length>=5?'':'.45';
  cliListRender();
}
function openClient(){
  var ph=cliMain(document.getElementById('phone').value);
  if(typeof openKlienci==='function'&&cliAll().some(function(c){return c.phone===ph})){openKlienci();kliOpen(ph);return}
  swTab('szuk');document.getElementById('szIn').value=ph;szStatus('all');
}

// ---------- imię i nazwisko klienta (numer telefonu = klucz, ostatnie 9 cyfr) ----------
function ph9(v){return String(v||'').replace(/\D/g,'').slice(-9)}
function cliMap(){try{return JSON.parse(localStorage.getItem('pracownia_clients')||'{}')||{}}catch(e){return{}}}
function cliSet(m){localStorage.setItem('pracownia_clients',JSON.stringify(m))}
// kilka numerów jednego klienta: numer główny (klucz) + „inne numery” (alts[główny] = „502111222,-601000555”, minus = nieużywany)
function cliAltsMap(){try{return JSON.parse(localStorage.getItem('pracownia_cli_alts')||'{}')||{}}catch(e){return{}}}
function cliAltsSet(m){localStorage.setItem('pracownia_cli_alts',JSON.stringify(m))}
function parseAlts(s){return String(s||'').split(',').map(function(t){t=t.trim();if(!t)return null;var un=t.charAt(0)==='-',d=t.replace(/\D/g,'').slice(-9);return d.length===9?{p:d,un:un}:null}).filter(Boolean)}
function altsStr(l){return l.map(function(a){return(a.un?'-':'')+a.p}).join(',')}
function cliRev(){var am=cliAltsMap(),r={};Object.keys(am).forEach(function(m){parseAlts(am[m]).forEach(function(a){r[a.p]=m})});return r}
function cliMain(p){p=ph9(p);if(p.length<9)return p;return cliRev()[p]||p}
function cliNums(main){return[main].concat(parseAlts(cliAltsMap()[main]).map(function(a){return a.p}))}
function cliName(phone){var p=cliMain(phone);return p.length===9?(cliMap()[p]||''):''}
function cliFmt(p){p=ph9(p);return p.length===9?p.replace(/(\d{3})(\d{3})(\d{3})/,'$1 $2 $3'):p}
function cleanCliName(v){return String(v||'').replace(/[,;|]/g,' ').replace(/\s+/g,' ').trim().slice(0,60)}
function saveClientName(phone,name){
  var p=cliMain(phone);if(p.length<9)return;
  name=cleanCliName(name);var m=cliMap();
  if((m[p]||'')===name)return;
  if(name)m[p]=name;else delete m[p];
  cliSet(m);
  qChg('client_save',{phone:p,name:name});
}
// wszyscy znani klienci: z listy imion + z zleceń (sam telefon)
function cliAll(){
  var m=cliMap(),am=cliAltsMap(),rev=cliRev(),by={};
  Object.keys(m).forEach(function(p){by[p]={phone:p,name:m[p],orders:[]}});
  Object.keys(am).forEach(function(p){if(!by[p])by[p]={phone:p,name:'',orders:[]}});
  Object.entries(getDB()).forEach(function(e){
    var p0=ph9(e[1].phone);if(p0.length<9)return;
    var p=rev[p0]||p0;
    if(!by[p])by[p]={phone:p,name:'',orders:[]};
    by[p].orders.push(Object.assign({},e[1],{key:e[0]}));
  });
  return Object.keys(by).map(function(p){by[p].nums=cliNums(p);return by[p]});
}
function cliTokOK(tok,words){
  for(var i=0;i<words.length;i++){
    var w=words[i];
    if(w.indexOf(tok)===0)return true;
  }
  return false;
}
function cliFind(text,fuzzy){
  var toks=szPlain(text).replace(/[^a-z0-9 ]+/g,' ').trim().split(/\s+/).filter(Boolean);
  if(!toks.length)return[];
  var res=[];
  Object.entries(cliMap()).forEach(function(e){
    var words=szPlain(e[1]).replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(Boolean),ok=true;
    toks.forEach(function(t){
      if(cliTokOK(t,words))return;
      if(fuzzy&&t.length>=4&&words.some(function(w){return Math.abs(w.length-t.length)<=2&&levD(w.slice(0,t.length+1),t)<=1}))return;
      ok=false;
    });
    if(ok)res.push({phone:e[0],name:e[1]});
  });
  res.sort(function(a,b){return a.name.localeCompare(b.name,'pl')});
  return res;
}
function levD(a,b){
  var d=[],i,j;for(i=0;i<=a.length;i++){d[i]=[i]}for(j=1;j<=b.length;j++)d[0][j]=j;
  for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  return d[a.length][b.length];
}
var cnAuto='';
function cnInput(){
  var v=document.getElementById('cname').value,box=document.getElementById('cnSug');
  if(v!==cnAuto)cnAuto='';
  if(v.trim().length<2){box.style.display='none';box.innerHTML='';return}
  var l=cliFind(v,false).slice(0,6);
  // dokładnie ta sama osoba już wybrana — nie pokazuj podpowiedzi
  if(!l.length||(l.length===1&&l[0].name.toLowerCase()===v.trim().toLowerCase()&&ph9(document.getElementById('phone').value)===l[0].phone)){box.style.display='none';box.innerHTML='';return}
  box.innerHTML=l.map(function(c){return'<div class="cn-it" data-p="'+c.phone+'" onclick="cnPick(this.dataset.p)"><b>'+esc(c.name)+'</b><span>'+ico('phone','s')+' '+cliFmt(c.phone)+'</span></div>'}).join('');
  box.style.display='block';
}
function cnPick(p){
  var m=cliMap();
  document.getElementById('cname').value=m[p]||'';cnAuto=m[p]||'';
  document.getElementById('phone').value=cliFmt(p);
  document.getElementById('cnSug').style.display='none';
  chkClient();
}
function cnHide(){setTimeout(function(){var b=document.getElementById('cnSug');if(b)b.style.display='none'},250)}
// po wpisaniu telefonu: podpowiedz znane imię (nie nadpisuj tego, co wpisał człowiek)
function cnFromPhone(){
  var n=document.getElementById('cname');if(!n)return;
  var nm=cliName(document.getElementById('phone').value);
  if(nm&&(!n.value.trim()||n.value===cnAuto)){n.value=nm;cnAuto=nm}
  else if(!nm&&cnAuto&&n.value===cnAuto){n.value='';cnAuto=''}
}
function askClear(){
  var ids=['cardNo','phone','cname','desc','notes','dateOut','price','deposit'],any=ids.some(function(id){var e=document.getElementById(id);return e&&e.value.trim()})||(typeof selSvc!=='undefined'&&selSvc.length>0);
  if(!any){clrForm();return}
  askYN('Wyczyścić formularz?\nWpisane dane znikną z ekranu. Zapisane zlecenia zostają w bazie.',clrForm,'Wyczyść');
}
