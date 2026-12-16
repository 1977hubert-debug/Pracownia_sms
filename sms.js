(window.__v=window.__v||{})['sms.js']='1216-C';
function smsWhat(r){var p=[];if(r.desc)p.push(r.desc);if(r.svc)p.push(r.svc);return p.join(', ')}
function smsPl(){return localStorage.getItem('pracownia_sms_pl')!=='0'}
function togSmsPl(){localStorage.setItem('pracownia_sms_pl',smsPl()?'0':'1');updSmsPlT();toast(smsPl()?'SMS będą z polskimi znakami':'SMS będą bez polskich znaków')}
function updSmsPlT(){var e=document.getElementById('smsPlT');if(e)e.innerText='🔤 SMS: polskie znaki '+(smsPl()?'✓ TAK':'✗ NIE')}
function buildSms(kind,r,upd){
  var sh=localStorage.getItem('pracownia_shop')||'Alpaka Pracownia Krawiecka';
  var nr=(r.cardNo&&r.cardNo!=='Brak nr')?' nr '+r.cardNo:'';
  var what=smsWhat(r),due=calcDue(r.price,r.deposit),dep=numVal(r.deposit),m;
  if(kind==='in'){
    m=upd?'Dzień dobry, aktualizacja zlecenia'+nr:'Dzień dobry, przyjęliśmy zlecenie';
    if(!upd){m+=nr;if(r.dateIn)m+=' ('+r.dateIn+')'}
    if(what)m+=(upd?' ('+what+')':': '+what);
    m+=upd?':':'.';
    if(upd&&!r.price)m+=' Cena: do ustalenia.';
    if(r.price){m+=' Cena: '+numVal(r.price)+' zł';if(dep>0)m+=', zadatek: '+dep+' zł, do dopłaty: '+due+' zł';m+='.'}
    if(r.dateOut)m+=' Wstępny termin odbioru: '+r.dateOut+'.';
    m+=' '+sh+'.';
  }else if(kind==='pick'){
    var ho=r.outAt?fmtHM(r.outAt).split(', '):[];
    m='Dzień dobry, potwierdzamy odbiór zlecenia'+nr+(r.desc?' ('+r.desc+')':'')+(ho.length?' w dniu '+ho[0]+', godz. '+ho[1]:'')+'.';
    if(numVal(r.price)>0)m+=' Zlecenie opłacone w całości.';
    m+=' Dziękujemy. '+sh+'.';
  }else if(kind==='canc'){
    var rf=refOf(r),kp=keptOf(r);
    m='Dzień dobry, zlecenie'+nr+(r.desc?' ('+r.desc+')':'')+' zostało anulowane.';
    if(rf>0&&kp>0)m+=' Zwracamy '+rf+' zł zadatku, '+kp+' zł zostaje w pracowni.';
    else if(rf>0)m+=' Zadatek '+rf+' zł został zwrócony.';
    else if(kp>0)m+=' Zadatek '+kp+' zł zostaje w pracowni.';
    m+=' '+sh+'.';
  }else{
    m='Dzień dobry, zlecenie'+nr+(what?' ('+what+')':'')+(r.extra&&r.extra.fix?' po poprawce':'')+' jest gotowe do odbioru.';
    if(due===0)m+=' Opłacono w całości. Zapraszamy.';
    else if(due!==null)m+=(dep>0?' Do dopłaty: ':' Do zapłaty: ')+due+' zł. Zapraszamy.';
    else m+=' Zapraszamy.';
    m+=' '+sh+'.';
  }
  m=m.replace(/\.\.+/g,'.');
  return smsPl()?m.replace(/[–—]/g,'-'):plain(m);
}
updSmsPlT();
