(window.__v=window.__v||{})['reports.js']='1216-B';
var rpS={mode:'week',off:0};
var RP_WD=['pn','wt','śr','cz','pt','sb','nd'];
function rpIso(ts){return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ts))}
function rpU(iso){var p=iso.split('-');return new Date(Date.UTC(+p[0],+p[1]-1,+p[2]))}
function rpI(d){return d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate())}
function rpPL(iso){var p=iso.split('-');return p[2]+'.'+p[1]+'.'+p[0]}
function rpFromPL(s){s=ensYr(s||'');var m=/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);return m?m[3]+'-'+p2(+m[2])+'-'+p2(+m[1]):''}
var RP_MON=['styczeń','luty','marzec','kwiecień','maj','czerwiec','lipiec','sierpień','wrzesień','październik','listopad','grudzień'];
function rpRange(){
  var t=rpU(rpIso(Date.now())),a,b;
  if(rpS.mode==='day'){a=new Date(t.getTime()+rpS.off*86400000);b=a}
  else if(rpS.mode==='week'){var dow=(t.getUTCDay()+6)%7;a=new Date(t.getTime()-dow*86400000+rpS.off*7*86400000);b=new Date(a.getTime()+6*86400000)}
  else if(rpS.mode==='month'){a=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+rpS.off,1));b=new Date(Date.UTC(a.getUTCFullYear(),a.getUTCMonth()+1,0))}
  else if(rpS.mode==='year'){var y=t.getUTCFullYear()+rpS.off;a=new Date(Date.UTC(y,0,1));b=new Date(Date.UTC(y,11,31))}
  else{var f=document.getElementById('rpFrom').value,u=document.getElementById('rpTo').value;a=f?rpU(f):t;b=u?rpU(u):a;if(b<a){var x=a;a=b;b=x}}
  return{a:rpI(a),b:rpI(b)};
}
function rpMode(m){rpS.mode=m;rpS.off=0;if(m==='custom'){var t=rpIso(Date.now()),f=document.getElementById('rpFrom');if(!f.value){f.value=t.slice(0,8)+'01';document.getElementById('rpTo').value=t}}rpRender()}
function rpMove(d){rpS.off+=d;rpRender()}
function rpLabel(R,m){
  if(m==='year')return R.a.slice(0,4);
  if(m==='month')return RP_MON[+R.a.slice(5,7)-1]+' '+R.a.slice(0,4);
  if(m==='day')return rpPL(R.a)+' ('+RP_WD[(rpU(R.a).getUTCDay()+6)%7]+')';
  return rpPL(R.a)+' – '+rpPL(R.b);
}
function rpCalc(){
  var R=rpRange(),days={},d=rpU(R.a),e=rpU(R.b),n=0;
  while(d<=e&&n<400){days[rpI(d)]={dep:0,pay:0,ref:0};d=new Date(d.getTime()+86400000);n++}
  var dep=0,pay=0,ref=0,inN=0,outN=0,rest=0,ready=0,list=[],db=getDB();
  Object.keys(db).forEach(function(k){
    var i=db[k],p=numVal(i.price),dp=numVal(i.deposit),di=rpFromPL(i.dateIn),out=i.status==='odebrane',inR=!!(di&&days[di]);
    if(i.status==='anulowane'){
      if(isVoid(i))return;
      // zadatek liczy się w dniu przyjęcia, zwrot w dniu anulowania (tak jak w kasie)
      var rf=refOf(i),ci=rpIso((i.extra&&i.extra.cancelAt)||i.updatedAt||Date.now());
      if(inR&&dp>0){days[di].dep+=dp;dep+=dp}
      if(rf>0&&days[ci]){days[ci].ref+=rf;ref+=rf}
      if((inR&&dp>0)||(rf>0&&days[ci]))list.push({i:i,dep:inR?dp:0,pay:0,ref:days[ci]?rf:0,note:'anulowane'+(cancTxt(i)?': '+cancTxt(i):'')});
      return;
    }
    if(inR)inN++;
    var oi='',po=0;
    if(out){
      oi=i.outAt?rpIso(i.outAt):rpIso(i.updatedAt||Date.now());po=i.outAt?numVal(i.payOut):Math.max(0,p-dp);
      if(inR){days[di].dep+=dp;dep+=dp}
      if(days[oi]){days[oi].pay+=po;pay+=po;outN++}
    }else{
      if(inR){days[di].dep+=dp;dep+=dp}
      rest+=calcDue(i.price,i.deposit)||0;if(i.status==='gotowe')ready++;
    }
    var rdep=inR?dp:0,rpay=(out&&days[oi])?po:0;
    if(inR||(out&&days[oi]))list.push({i:i,dep:rdep,pay:rpay,note:''});
  });
  list.sort(function(x,y){return(dNum(ensYr(x.i.dateIn))-dNum(ensYr(y.i.dateIn)))||String(x.i.cardNo).localeCompare(String(y.i.cardNo))});
  return{R:R,days:days,dep:dep,pay:pay,ref:ref,inN:inN,outN:outN,rest:rest,ready:ready,list:list};
}
function openStats(){rpS.off=rpS.off||0;document.getElementById('stMod').style.display='flex';rpRender()}
function rpTable(c,m){
  var rows='',keys=Object.keys(c.days),R=c.ref>0;
  var cell=function(v){return'<td>'+v.dep.toFixed(0)+'</td><td>'+v.pay.toFixed(0)+'</td>'+(R?'<td>'+(v.ref?'−'+v.ref.toFixed(0):'0')+'</td>':'')};
  var net=function(v){return v.dep+v.pay-v.ref};
  var head=function(f){return'<table class="rp-tb"><tr><th>'+f+'</th><th>Zadatki</th><th>Dopłaty</th>'+(R?'<th>Zwroty</th>':'')+'<th>Razem</th></tr>'};
  if(m==='year'){
    var mo={};keys.forEach(function(k){var v=c.days[k],q=k.slice(5,7);mo[q]=mo[q]||{dep:0,pay:0,ref:0};mo[q].dep+=v.dep;mo[q].pay+=v.pay;mo[q].ref+=v.ref});
    Object.keys(mo).sort().forEach(function(q){var v=mo[q],t=net(v);rows+='<tr'+(t||v.ref?'':' class="z"')+'><td>'+RP_MON[+q-1]+'</td>'+cell(v)+'<td><b>'+t.toFixed(0)+' zł</b></td></tr>'});
    return head('Miesiąc')+rows+'</table>';
  }
  keys.forEach(function(k){var v=c.days[k],t=net(v);if(m!=='week'&&m!=='day'&&!t&&!v.ref)return;var d=rpU(k);rows+='<tr'+(t||v.ref?'':' class="z"')+'><td>'+RP_WD[(d.getUTCDay()+6)%7]+' '+rpPL(k).slice(0,5)+'</td>'+cell(v)+'<td><b>'+t.toFixed(0)+' zł</b></td></tr>'});
  return head('Dzień')+(rows||'<tr><td colspan="'+(R?5:4)+'" style="text-align:center;color:#64748b">Brak wpłat w tym okresie</td></tr>')+'</table>';
}
function rpRender(){
  var c=rpCalc(),m=rpS.mode;
  ['D','W','M','Y','C'].forEach(function(x,ix){document.getElementById('rp'+x).classList.toggle('on',['day','week','month','year','custom'][ix]===m)});
  document.getElementById('rpNav').style.display=m==='custom'?'none':'flex';
  document.getElementById('rpCust').style.display=m==='custom'?'flex':'none';
  c.lbl=rpLabel(c.R,m);document.getElementById('rpLbl').innerText=c.lbl;
  var tot=c.dep+c.pay-c.ref;
  document.getElementById('stGrid').innerHTML=
    '<div class="s-item rp-tot"><div class="s-lbl">Utarg w okresie</div><div class="s-val">'+tot.toFixed(0)+' zł</div></div>'+
    '<div class="s-item"><div class="s-lbl">Zadatki (przy przyjęciu)</div><div class="s-val">'+c.dep.toFixed(0)+' zł</div></div>'+
    '<div class="s-item"><div class="s-lbl">Dopłaty przy odbiorze</div><div class="s-val">'+c.pay.toFixed(0)+' zł</div></div>'+(c.ref>0?'<div class="s-item"><div class="s-lbl">Zwroty klientom</div><div class="s-val">−'+c.ref.toFixed(0)+' zł</div></div>':'')+
    '<div class="s-item"><div class="s-lbl">Przyjęte zlecenia</div><div class="s-val">'+c.inN+'</div></div>'+
    '<div class="s-item"><div class="s-lbl">Wydane zlecenia</div><div class="s-val">'+c.outN+'</div></div>'+
    '<div class="s-item"><div class="s-lbl">Do dopłaty (nieodebrane, razem)</div><div class="s-val">'+c.rest.toFixed(0)+' zł</div><div class="s-lbl">gotowe do odbioru: '+c.ready+'</div></div>';
  document.getElementById('rpDays').innerHTML=rpTable(c,m);
  rpS.last=c;
}
function rpCsv(){
  var c=rpS.last;if(!c)return;
  var csv='﻿sep=;\nRaport utargu;'+c.lbl+'\nDzień;Zadatki;Dopłaty;Zwroty;Razem\n';
  Object.keys(c.days).forEach(function(k){var v=c.days[k];csv+=rpPL(k)+';'+v.dep+';'+v.pay+';'+v.ref+';'+(v.dep+v.pay-v.ref)+'\n'});
  csv+='SUMA;'+c.dep+';'+c.pay+';'+c.ref+';'+(c.dep+c.pay-c.ref)+'\n\nPrzyjęte zlecenia;'+c.inN+'\nWydane zlecenia;'+c.outN+'\nDo dopłaty (nieodebrane);'+c.rest+'\n';
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));a.download='Utarg_Alpaka_'+c.R.a+'_'+c.R.b+'.csv';a.click();
}
// wspólne okno wydruku A4 (potem „Zapisz jako PDF”)
var PR_CSS='@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#111;font-size:12pt;margin:0}h1{font-size:20pt;margin:0}h2{font-size:14pt;margin:14px 0 6px;border-bottom:2px solid #111;padding-bottom:3px}.hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #111;padding-bottom:6px;margin-bottom:10px}.hd small{font-size:10pt;color:#444}.sum{display:flex;gap:8px;margin:8px 0}.sum div{flex:1;border:1.5px solid #111;border-radius:6px;padding:6px 8px}.sum span{display:block;font-size:9pt;color:#444}.sum b{font-size:15pt}table{border-collapse:collapse;width:100%;margin:6px 0;page-break-inside:auto}tr{page-break-inside:avoid}td,th{border:1px solid #888;padding:4px 7px;text-align:right;font-size:11pt}th{background:#e5e7eb}th:first-child,td:first-child{text-align:left}.z td{color:#999}.lst td,.lst th{font-size:9pt;text-align:left;padding:3px 5px}.lst td.n,.lst th.n{text-align:right}.ft{margin-top:14px;font-size:9pt;color:#555}';
function prWin(title,body){
  var w=window.open('','_blank');if(!w){alert('Przeglądarka zablokowała okno wydruku.\nZezwól na wyskakujące okna dla tej strony.');return}
  w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>'+esc(title)+'</title><style>'+PR_CSS+'</style></head><body>'+body+'<div class="ft">Wydruk: '+esc(fmtHM(Date.now()))+' · Alpaka Pracownia Krawiecka</div></body></html>');
  w.document.close();w.focus();setTimeout(function(){w.print()},400);
}
function rpPrint(){
  var c=rpS.last;if(!c)return;
  var tot=c.dep+c.pay-c.ref,withList=document.getElementById('rpInclList')&&document.getElementById('rpInclList').checked;
  var body='<div class="hd"><h1>Alpaka – raport utargu</h1><small>'+esc(c.lbl)+'</small></div>'+
    '<div class="sum"><div><span>Utarg w okresie</span><b>'+tot+' zł</b></div><div><span>Zadatki</span><b>'+c.dep+' zł</b></div><div><span>Dopłaty</span><b>'+c.pay+' zł</b></div>'+(c.ref>0?'<div><span>Zwroty klientom</span><b>−'+c.ref+' zł</b></div>':'')+'</div>'+
    '<div class="sum"><div><span>Przyjęte zlecenia</span><b>'+c.inN+'</b></div><div><span>Wydane zlecenia</span><b>'+c.outN+'</b></div><div><span>Do dopłaty (nieodebrane)</span><b>'+c.rest+' zł</b></div></div>'+
    '<h2>Podział okresu</h2>'+rpTable(c,rpS.mode);
  if(withList){
    body+='<h2>Lista zleceń ('+c.list.length+')</h2><table class="lst"><tr><th>Nr karty</th><th>Klient</th><th>Rzecz</th><th>Przyjęto</th><th>Odebrano</th><th class="n">Cena</th><th class="n">Zadatek</th><th class="n">Dopłata</th></tr>'+
    c.list.map(function(x){var i=x.i;return'<tr><td>'+esc(i.cardNo||'')+'</td><td>'+esc(cliName(i.phone)||i.phone||'')+'</td><td>'+esc(i.desc||'')+(x.note?' <i>('+esc(x.note)+')</i>':'')+'</td><td>'+esc(ensYr(i.dateIn))+'</td><td>'+(i.status==='odebrane'&&i.outAt?esc(fmtHM(i.outAt).slice(0,10)):'')+'</td><td class="n">'+(i.price?numVal(i.price):'')+'</td><td class="n">'+(x.dep||'')+'</td><td class="n">'+(x.pay||(x.ref?'−'+x.ref:''))+'</td></tr>'}).join('')+'</table>';
  }
  prWin('Raport utargu '+c.lbl,body);
}
function closeStats(){document.getElementById('stMod').style.display='none'}

// ---------- ranking usług i rzeczy (przychód wg ceny zlecenia; cena zlecenia z kilkoma usługami dzielona po równo) ----------
function rkCalc(R){
  var G={rp:{t:'✂️ Przeróbki (karty PK / PM)',s:{},r:{},n:0,rev:0},mi:{t:'👗 Szycie na miarę (karty DK / DM)',s:{},r:{},n:0,rev:0},in:{t:'📄 Pozostałe zlecenia (inne karty)',s:{},r:{},n:0,rev:0}};
  var db=getDB();
  Object.keys(db).forEach(function(k){
    var i=db[k];if(i.status==='anulowane')return;
    var di=rpFromPL(i.dateIn);if(!di||di<R.a||di>R.b)return;
    var u=String(i.cardNo||'').toUpperCase(),g=(u.indexOf('PK-')===0||u.indexOf('PM-')===0)?G.rp:(u.indexOf('DK-')===0||u.indexOf('DM-')===0)?G.mi:G.in;
    var p=numVal(i.price);g.n++;g.rev+=p;
    var sv=parseSvc(i.svc);
    if(sv.length)sv.forEach(function(n){var e=g.s[n]=g.s[n]||{n:0,rev:0};e.n++;e.rev+=p/sv.length});
    var it=String(i.desc||'').trim();it=it?it.charAt(0).toUpperCase()+it.slice(1):'(bez nazwy rzeczy)';
    var e2=g.r[it]=g.r[it]||{n:0,rev:0};e2.n++;e2.rev+=p;
  });
  return G;
}
function rkTbl(map,head){
  var l=Object.keys(map).map(function(n){return{name:n,n:map[n].n,rev:map[n].rev}}).sort(function(a,b){return b.rev-a.rev||b.n-a.n||a.name.localeCompare(b.name,'pl')}).slice(0,25);
  if(!l.length)return'';
  return'<table class="rp-tb rk"><tr><th>'+head+'</th><th>Zleceń</th><th>Przychód</th></tr>'+l.map(function(x,ix){return'<tr><td>'+(ix+1)+'. '+esc(x.name)+'</td><td>'+x.n+'</td><td><b>'+Math.round(x.rev)+' zł</b></td></tr>'}).join('')+'</table>';
}
function rkHtml(c,forPrint){
  var G=rkCalc(c.R),out='',any=false;
  ['rp','mi','in'].forEach(function(k){
    var g=G[k];if(!g.n)return;any=true;
    out+='<h2>'+g.t+'</h2><div class="sum"><div><span>Zleceń</span><b>'+g.n+'</b></div><div><span>Przychód</span><b>'+Math.round(g.rev)+' zł</b></div></div>'+
      rkTbl(g.s,'Usługa')+rkTbl(g.r,'Rzecz');
  });
  return any?out:'<div style="text-align:center;color:#64748b;padding:20px">Brak zleceń przyjętych w tym okresie.</div>';
}
function openRanking(){
  var c=rpS.last;if(!c)return;
  var m=document.getElementById('rkMod');
  if(!m){m=document.createElement('div');m.id='rkMod';m.className='m-bg';m.innerHTML='<div class="m-card tall"><h3>🏆 Ranking usług i rzeczy</h3><div id="rkLbl" class="rp-lbl"></div><div id="rkBody"></div><div class="m-btns"><button class="act blue" onclick="rkPrint()">🖨️ Drukuj</button><button class="act" style="background:#64748b" onclick="document.getElementById(\'rkMod\').style.display=\'none\'">Zamknij</button></div></div>';document.body.appendChild(m)}
  document.getElementById('rkLbl').innerText='Okres: '+c.lbl+' (wg daty przyjęcia)';
  document.getElementById('rkBody').innerHTML=rkHtml(c);m.style.display='flex';
}
function rkPrint(){
  var c=rpS.last;if(!c)return;
  prWin('Ranking '+c.lbl,'<div class="hd"><h1>Alpaka – ranking usług i rzeczy</h1><small>'+esc(c.lbl)+' (wg daty przyjęcia)</small></div>'+rkHtml(c)+'<p style="font-size:9pt;color:#555">Przychód = cena zlecenia. Gdy zlecenie ma kilka usług, cena dzielona jest po równo. Anulowane zlecenia nie są liczone.</p>');
}
function expCSV(list){var its=(Array.isArray(list)?list:Object.values(getDB())).filter(function(i){return !isVoid(i)}).slice().sort(function(a,b){return(b.updatedAt||0)-(a.updatedAt||0)});if(!its.length){alert('Brak danych.');return}var cl=function(t){return t?String(t).replace(/[^\p{L}\p{N}\s.,:-]/gu,'').trim():''},tot=0,csv='\uFEFFsep=;\nLp.;Nr karty;Telefon;Asortyment;Usługi;Uwagi;Przyjęcie;Odbiór;Cena;Zadatek;Do dopłaty;Status;Powiadomienie\n';its.forEach(function(i,x){var st=i.status==='anulowane'?'Anulowane':i.status==='odebrane'?'Odebrane':i.status==='gotowe'?'Gotowe':'Przyjęte',pn=numVal(i.price),dp=numVal(i.deposit),due=calcDue(i.price,i.deposit);if(i.status!=='anulowane')tot+=pn;csv+=[x+1,(i.cardNo||'').replace(/;/g,','),(i.phone||'').replace(/;/g,','),(i.desc||'').replace(/;/g,','),(i.svc||'').replace(/;/g,','),(i.notes||'').replace(/;/g,','),ensYr(i.dateIn),ensYr(i.dateOut),i.price?pn:'',i.deposit?dp:'',due!==null?due:'',st,cl(i.smsInfo)].join(';')+'\n'});csv+=';SUMA;;;;;;;'+tot+';;;;;\n';var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));a.download='Zlecenia_Alpaka_'+new Date().toISOString().slice(0,10)+'.csv';a.click()}
