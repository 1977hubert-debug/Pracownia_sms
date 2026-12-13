function smsWhat(r){var p=[];if(r.desc)p.push(r.desc);if(r.svc)p.push(r.svc);return p.join(', ')}
function buildSms(kind,r){
  var sh=localStorage.getItem('pracownia_shop')||'Alpaka Pracownia Krawiecka';
  var nr=(r.cardNo&&r.cardNo!=='Brak nr')?' nr '+r.cardNo:'';
  var what=smsWhat(r),due=calcDue(r.price,r.deposit),dep=numVal(r.deposit),m;
  if(kind==='in'){
    m='Dzien dobry, przyjelismy zlecenie'+nr;
    if(r.dateIn)m+=' ('+r.dateIn+')';
    if(what)m+=': '+what;
    m+='.';
    if(r.price){m+=' Cena: '+numVal(r.price)+' zl';if(dep>0)m+=', zadatek: '+dep+' zl, do doplaty: '+due+' zl';m+='.'}
    if(r.dateOut)m+=' Wstepny termin odbioru: '+r.dateOut+'.';
    m+=' '+sh+'.';
  }else{
    m='Dzien dobry, zlecenie'+nr+(what?' ('+what+')':'')+' jest gotowe do odbioru.';
    if(due===0)m+=' Oplacono w calosci. Dziekujemy i pozdrawiamy!';
    else if(due!==null)m+=' Do zaplaty: '+due+' zl. Zapraszamy i pozdrawiamy!';
    else m+=' Zapraszamy i pozdrawiamy!';
    m+=' '+sh+'.';
  }
  return plain(m).replace(/\.\.+/g,'.');
}
