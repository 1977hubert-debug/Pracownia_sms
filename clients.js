(window.__v=window.__v||{})['clients.js']=27;
function chkClient(){
  cnFromPhone();
  var bc=document.getElementById('bCall');if(bc)bc.style.opacity=document.getElementById('phone').value.replace(/\D/g,'').length>=5?'':'.45';
  var el=document.getElementById('cliInfo'),ph=document.getElementById('phone').value.replace(/\D/g,'');
  if(ph.length<9){el.style.display='none';return}
  var tail=ph.slice(-9);
  var l=Object.entries(getDB()).filter(function(e){return e[0]!==ldKey&&e[0].indexOf('~')<0&&(e[1].phone||'').replace(/\D/g,'').slice(-9)===tail}).map(function(e){return e[1]}).sort(function(a,b){return(b.updatedAt||0)-(a.updatedAt||0)});
  if(!l.length){el.style.display='none';return}
  var x=l[0],w=[x.desc,x.svc].filter(Boolean).join(', ');
  el.innerHTML='🙂 <b>Klient wraca</b> — to jego '+(l.length+1)+'. zlecenie. Ostatnio '+esc(ensYr(x.dateIn))+(w?' ('+esc(w)+')':'')+' <u>Pokaż kartotekę</u>';
  el.style.display='block';
}
function openClient(){
  var ph=document.getElementById('phone').value.replace(/\D/g,'').slice(-9);
  if(typeof openKlienci==='function'&&cliAll().some(function(c){return c.phone===ph})){openKlienci();kliOpen(ph);return}
  swTab('szuk');document.getElementById('szIn').value=ph;szStatus('all');
}

// ---------- imię i nazwisko klienta (numer telefonu = klucz, ostatnie 9 cyfr) ----------
function ph9(v){return String(v||'').replace(/\D/g,'').slice(-9)}
function cliMap(){try{return JSON.parse(localStorage.getItem('pracownia_clients')||'{}')||{}}catch(e){return{}}}
function cliSet(m){localStorage.setItem('pracownia_clients',JSON.stringify(m))}
function cliName(phone){var p=ph9(phone);return p.length===9?(cliMap()[p]||''):''}
function cliFmt(p){p=ph9(p);return p.length===9?p.replace(/(\d{3})(\d{3})(\d{3})/,'$1 $2 $3'):p}
function cleanCliName(v){return String(v||'').replace(/[,;|]/g,' ').replace(/\s+/g,' ').trim().slice(0,60)}
function saveClientName(phone,name){
  var p=ph9(phone);if(p.length<9)return;
  name=cleanCliName(name);var m=cliMap();
  if((m[p]||'')===name)return;
  if(name)m[p]=name;else delete m[p];
  cliSet(m);
  qChg('client_save',{phone:p,name:name});
}
// wszyscy znani klienci: z listy imion + z zleceń (sam telefon)
function cliAll(){
  var m=cliMap(),by={};
  Object.keys(m).forEach(function(p){by[p]={phone:p,name:m[p],orders:[]}});
  Object.entries(getDB()).forEach(function(e){
    var p=ph9(e[1].phone);if(p.length<9)return;
    if(!by[p])by[p]={phone:p,name:'',orders:[]};
    by[p].orders.push(Object.assign({},e[1],{key:e[0]}));
  });
  return Object.keys(by).map(function(p){return by[p]});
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
  box.innerHTML=l.map(function(c){return'<div class="cn-it" data-p="'+c.phone+'" onclick="cnPick(this.dataset.p)"><b>'+esc(c.name)+'</b><span>📞 '+cliFmt(c.phone)+'</span></div>'}).join('');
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
