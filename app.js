(window.__v=window.__v||{})['app.js']='1216-B';
function updOff(){var b=document.getElementById('offBar');if(!('serviceWorker'in navigator)){b.innerText='⚠️ Brak offline';return}if(navigator.serviceWorker.controller){b.innerText='🟢 Offline OK';b.classList.add('ok')}else b.innerText='🔄 Zamknij i otwórz ponownie'}
if('serviceWorker'in navigator){navigator.serviceWorker.register('./sw.js').then(updOff).catch(function(){});navigator.serviceWorker.addEventListener('controllerchange',updOff)}
function isRO(){return false}
function setShop(){var c=localStorage.getItem('pracownia_shop')||'Alpaka Pracownia Krawiecka',n=prompt('Podpis pracowni w SMS:',c);if(n!==null&&n.trim())localStorage.setItem('pracownia_shop',n.trim())}
function init(){try{localStorage.removeItem('pracownia_readonly')}catch(e){}try{rndListIt()}catch(e){showErr(e)}try{renderSvc()}catch(e){showErr(e)}try{updDrukBadge()}catch(e){showErr(e)}updCnt();refUrg();updOff();document.getElementById('dateIn').value=fmtPL(new Date());var q=new URLSearchParams(window.location.search).get('karta');if(q){rstFlds();document.getElementById('cardNo').value=q;chkCard(q)}syncCloud(false);setInterval(function(){if(!document.hidden&&getUrl())syncCloud(false)},25000);document.addEventListener('visibilitychange',function(){if(!document.hidden&&getUrl())syncCloud(false)})}
window.addEventListener('online',function(){syncCloud(false)});
init();
try{phBtns()}catch(e){}
// kontrola spójności: każdy plik programu zna swój numer wersji; stary plik = komunikat, który wgrać ponownie
(function(){
  var need=['utils.js', 'ui.js', 'storage.js', 'sms.js', 'catalog.js', 'clients.js', 'stock.js', 'scanner.js', 'orders.js', 'status.js', 'szukaj.js', 'kosz.js', 'klienci.js', 'reports.js', 'glos.js'],bad=need.filter(function(f){return(window.__v||{})[f]!=='1216-B'});
  if(bad.length&&!(window.__errs&&window.__errs.length)){
    var b=document.createElement('div');b.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:99998;background:#b45309;color:#fff;font:14px/1.35 sans-serif;padding:10px 12px';
    b.innerText='⚠️ Plik '+bad.join(', ')+' jest w starszej wersji. Wgraj go ponownie na GitHub (albo: Ustawienia → Napraw aplikację). Dotknij, by zamknąć.';
    b.onclick=function(){b.style.display='none'};document.body.appendChild(b);
  }
})();

// widoczny komunikat, gdy coś w programie się wysypie (żeby było wiadomo co)
function showErr(e){
  var b=document.getElementById('errBan');
  if(!b){b=document.createElement('div');b.id='errBan';b.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#b91c1c;color:#fff;font:14px/1.3 sans-serif;padding:10px 12px';b.onclick=function(){b.style.display='none'};document.body.appendChild(b)}
  b.style.display='block';b.innerText='⚠️ Błąd: '+(e&&e.message?e.message:e)+' (dotknij, by zamknąć)';
}
window.addEventListener('error',function(ev){showErr((ev.message||'błąd')+' ['+String(ev.filename||'').split('/').pop()+':'+ev.lineno+']')});
