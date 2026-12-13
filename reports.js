function openStats(mv){
  var its=Object.values(getDB()),now=new Date(),p2=function(n){return(n<10?'0':'')+n};
  var mon=(typeof mv==='string'&&/^\d{4}-\d{2}$/.test(mv))?mv:(now.getFullYear()+'-'+p2(now.getMonth()+1));
  var td=fmtPL(now),ms='.'+mon.slice(5)+'.'+mon.slice(0,4),ts=0,mS=0,mc=0,rS=0,rc=0;
  its.forEach(function(i){var p=numVal(i.price),rm=calcDue(i.price,i.deposit)||0,di=ensYr(i.dateIn);if(di===td)ts+=p;if(di.slice(-ms.length)===ms){mS+=p;mc++}if(i.status!=='odebrane')rS+=rm;if(i.status==='gotowe')rc++});
  var mn=['styczeń','luty','marzec','kwiecień','maj','czerwiec','lipiec','sierpień','wrzesień','październik','listopad','grudzień'][parseInt(mon.slice(5),10)-1]+' '+mon.slice(0,4);
  document.getElementById('stMon').value=mon;
  document.getElementById('stGrid').innerHTML=
    '<div class="s-item"><div class="s-lbl">Dzisiaj</div><div class="s-val">'+ts.toFixed(0)+' zł</div></div>'+
    '<div class="s-item"><div class="s-lbl">Przyjęte w: '+mn+'</div><div class="s-val">'+mS.toFixed(0)+' zł</div><div class="s-lbl">zleceń: '+mc+'</div></div>'+
    '<div class="s-item"><div class="s-lbl">Do dopłaty (wszystkie nieodebrane)</div><div class="s-val">'+rS.toFixed(0)+' zł</div></div>'+
    '<div class="s-item"><div class="s-lbl">Gotowe do odbioru</div><div class="s-val">'+rc+' szt.</div></div>';
  document.getElementById('stMod').style.display='flex';
}
function closeStats(){document.getElementById('stMod').style.display='none'}
function expCSV(list){var its=(Array.isArray(list)?list:Object.values(getDB())).slice().sort(function(a,b){return(b.updatedAt||0)-(a.updatedAt||0)});if(!its.length){alert('Brak danych.');return}var cl=function(t){return t?String(t).replace(/[^\p{L}\p{N}\s.,:-]/gu,'').trim():''},tot=0,csv='\uFEFFsep=;\nLp.;Nr karty;Telefon;Asortyment;Uslugi;Uwagi;Przyjecie;Odbior;Cena;Zadatek;Do doplaty;Status;Powiadomienie\n';its.forEach(function(i,x){var st=i.status==='odebrane'?'Odebrane':i.status==='gotowe'?'Gotowe':'Przyjete',pn=numVal(i.price),dp=numVal(i.deposit),due=calcDue(i.price,i.deposit);tot+=pn;csv+=[x+1,(i.cardNo||'').replace(/;/g,','),(i.phone||'').replace(/;/g,','),(i.desc||'').replace(/;/g,','),(i.svc||'').replace(/;/g,','),(i.notes||'').replace(/;/g,','),ensYr(i.dateIn),ensYr(i.dateOut),i.price?pn:'',i.deposit?dp:'',due!==null?due:'',st,cl(i.smsInfo)].join(';')+'\n'});csv+=';SUMA;;;;;;;'+tot+';;;;;\n';var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));a.download='Zlecenia_Alpaka_'+new Date().toISOString().slice(0,10)+'.csv';a.click()}
