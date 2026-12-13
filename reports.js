var rpS={mode:'week',off:0};
var RP_WD=['pn','wt','śr','cz','pt','sb','nd'];
function rpIso(ts){return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ts))}
function rpU(iso){var p=iso.split('-');return new Date(Date.UTC(+p[0],+p[1]-1,+p[2]))}
function rpI(d){return d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate())}
function rpPL(iso){var p=iso.split('-');return p[2]+'.'+p[1]+'.'+p[0]}
function rpFromPL(s){s=ensYr(s||'');var m=/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);return m?m[3]+'-'+p2(+m[2])+'-'+p2(+m[1]):''}
function rpRange(){
  var t=rpU(rpIso(Date.now())),a,b;
  if(rpS.mode==='week'){var dow=(t.getUTCDay()+6)%7;a=new Date(t.getTime()-dow*86400000+rpS.off*7*86400000);b=new Date(a.getTime()+6*86400000)}
  else if(rpS.mode==='month'){a=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+rpS.off,1));b=new Date(Date.UTC(a.getUTCFullYear(),a.getUTCMonth()+1,0))}
  else{var f=document.getElementById('rpFrom').value,u=document.getElementById('rpTo').value;a=f?rpU(f):t;b=u?rpU(u):a;if(b<a){var x=a;a=b;b=x}}
  return{a:rpI(a),b:rpI(b)};
}
function rpMode(m){rpS.mode=m;rpS.off=0;if(m==='custom'){var t=rpIso(Date.now()),f=document.getElementById('rpFrom');if(!f.value){f.value=t.slice(0,8)+'01';document.getElementById('rpTo').value=t}}rpRender()}
function rpMove(d){rpS.off+=d;rpRender()}
function rpCalc(){
  var R=rpRange(),days={},d=rpU(R.a),e=rpU(R.b),n=0;
  while(d<=e&&n<400){days[rpI(d)]={dep:0,pay:0};d=new Date(d.getTime()+86400000);n++}
  var dep=0,pay=0,inN=0,outN=0,rest=0,ready=0;
  Object.keys(getDB()).forEach(function(k){
    var i=getDB()[k],p=numVal(i.price),dp=numVal(i.deposit),di=rpFromPL(i.dateIn),out=i.status==='odebrane';
    if(di&&days[di]){inN++}
    if(out){
      var oi=i.outAt?rpIso(i.outAt):rpIso(i.updatedAt||Date.now()),po=i.outAt?numVal(i.payOut):Math.max(0,p-dp);
      if(di&&days[di]){days[di].dep+=dp;dep+=dp}
      if(days[oi]){days[oi].pay+=po;pay+=po;outN++}
    }else{
      if(di&&days[di]){days[di].dep+=dp;dep+=dp}
      rest+=calcDue(i.price,i.deposit)||0;if(i.status==='gotowe')ready++;
    }
  });
  return{R:R,days:days,dep:dep,pay:pay,inN:inN,outN:outN,rest:rest,ready:ready};
}
function openStats(){rpS.off=rpS.off||0;document.getElementById('stMod').style.display='flex';rpRender()}
function rpRender(){
  var c=rpCalc(),m=rpS.mode;
  ['W','M','C'].forEach(function(x,ix){document.getElementById('rp'+x).classList.toggle('on',['week','month','custom'][ix]===m)});
  document.getElementById('rpNav').style.display=m==='custom'?'none':'flex';
  document.getElementById('rpCust').style.display=m==='custom'?'flex':'none';
  var lbl=m==='month'?['styczeń','luty','marzec','kwiecień','maj','czerwiec','lipiec','sierpień','wrzesień','październik','listopad','grudzień'][+c.R.a.slice(5,7)-1]+' '+c.R.a.slice(0,4):rpPL(c.R.a)+' – '+rpPL(c.R.b);
  c.lbl=lbl;document.getElementById('rpLbl').innerText=lbl;
  var tot=c.dep+c.pay;
  document.getElementById('stGrid').innerHTML=
    '<div class="s-item rp-tot"><div class="s-lbl">Utarg w okresie</div><div class="s-val">'+tot.toFixed(0)+' zł</div></div>'+
    '<div class="s-item"><div class="s-lbl">Zadatki (przy przyjęciu)</div><div class="s-val">'+c.dep.toFixed(0)+' zł</div></div>'+
    '<div class="s-item"><div class="s-lbl">Dopłaty przy odbiorze</div><div class="s-val">'+c.pay.toFixed(0)+' zł</div></div>'+
    '<div class="s-item"><div class="s-lbl">Przyjęte zlecenia</div><div class="s-val">'+c.inN+'</div></div>'+
    '<div class="s-item"><div class="s-lbl">Wydane zlecenia</div><div class="s-val">'+c.outN+'</div></div>'+
    '<div class="s-item"><div class="s-lbl">Do dopłaty (nieodebrane, razem)</div><div class="s-val">'+c.rest.toFixed(0)+' zł</div><div class="s-lbl">gotowe do odbioru: '+c.ready+'</div></div>';
  var rows='',keys=Object.keys(c.days);
  keys.forEach(function(k){var v=c.days[k],t=v.dep+v.pay;if(m!=='week'&&!t)return;var d=rpU(k);rows+='<tr'+(t?'':' class="z"')+'><td>'+RP_WD[(d.getUTCDay()+6)%7]+' '+rpPL(k).slice(0,5)+'</td><td>'+v.dep.toFixed(0)+'</td><td>'+v.pay.toFixed(0)+'</td><td><b>'+t.toFixed(0)+' zł</b></td></tr>'});
  document.getElementById('rpDays').innerHTML='<table class="rp-tb"><tr><th>Dzień</th><th>Zadatki</th><th>Dopłaty</th><th>Razem</th></tr>'+(rows||'<tr><td colspan="4" style="text-align:center;color:#64748b">Brak wpłat w tym okresie</td></tr>')+'</table>';
  rpS.last=c;
}
function rpCsv(){
  var c=rpS.last;if(!c)return;
  var csv='﻿sep=;\nRaport utargu;'+c.lbl+'\nDzien;Zadatki;Doplaty;Razem\n';
  Object.keys(c.days).forEach(function(k){var v=c.days[k];csv+=rpPL(k)+';'+v.dep+';'+v.pay+';'+(v.dep+v.pay)+'\n'});
  csv+='SUMA;'+c.dep+';'+c.pay+';'+(c.dep+c.pay)+'\n\nPrzyjete zlecenia;'+c.inN+'\nWydane zlecenia;'+c.outN+'\nDo doplaty (nieodebrane);'+c.rest+'\n';
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));a.download='Utarg_Alpaka_'+c.R.a+'_'+c.R.b+'.csv';a.click();
}
function rpPrint(){
  var c=rpS.last;if(!c)return;
  var w=window.open('','_blank');if(!w){alert('Przeglądarka zablokowała okno wydruku.');return}
  w.document.write('<html><head><meta charset="utf-8"><title>Raport utargu</title><style>body{font-family:Arial,sans-serif;padding:20px}table{border-collapse:collapse;width:100%;margin:10px 0}td,th{border:1px solid #999;padding:6px 10px;text-align:right}th:first-child,td:first-child{text-align:left}.z td{color:#999}</style></head><body><h2>Alpaka – raport utargu</h2><h3>'+esc(c.lbl)+'</h3>'+document.getElementById('rpDays').innerHTML+'<p><b>Utarg: '+(c.dep+c.pay)+' zł</b> (zadatki '+c.dep+' zł + dopłaty '+c.pay+' zł)<br>Przyjęte zlecenia: '+c.inN+' · Wydane: '+c.outN+'<br>Do dopłaty (nieodebrane): '+c.rest+' zł</p></body></html>');
  w.document.close();w.focus();setTimeout(function(){w.print()},300);
}
function closeStats(){document.getElementById('stMod').style.display='none'}
function expCSV(list){var its=(Array.isArray(list)?list:Object.values(getDB())).slice().sort(function(a,b){return(b.updatedAt||0)-(a.updatedAt||0)});if(!its.length){alert('Brak danych.');return}var cl=function(t){return t?String(t).replace(/[^\p{L}\p{N}\s.,:-]/gu,'').trim():''},tot=0,csv='\uFEFFsep=;\nLp.;Nr karty;Telefon;Asortyment;Uslugi;Uwagi;Przyjecie;Odbior;Cena;Zadatek;Do doplaty;Status;Powiadomienie\n';its.forEach(function(i,x){var st=i.status==='odebrane'?'Odebrane':i.status==='gotowe'?'Gotowe':'Przyjete',pn=numVal(i.price),dp=numVal(i.deposit),due=calcDue(i.price,i.deposit);tot+=pn;csv+=[x+1,(i.cardNo||'').replace(/;/g,','),(i.phone||'').replace(/;/g,','),(i.desc||'').replace(/;/g,','),(i.svc||'').replace(/;/g,','),(i.notes||'').replace(/;/g,','),ensYr(i.dateIn),ensYr(i.dateOut),i.price?pn:'',i.deposit?dp:'',due!==null?due:'',st,cl(i.smsInfo)].join(';')+'\n'});csv+=';SUMA;;;;;;;'+tot+';;;;;\n';var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));a.download='Zlecenia_Alpaka_'+new Date().toISOString().slice(0,10)+'.csv';a.click()}
