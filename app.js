function updOff(){var b=document.getElementById('offBar');if(!('serviceWorker'in navigator)){b.innerText='⚠️ Brak offline';return}if(navigator.serviceWorker.controller){b.innerText='🟢 Offline OK';b.classList.add('ok')}else b.innerText='🔄 Odśwież raz'}
if('serviceWorker'in navigator){navigator.serviceWorker.register('./sw.js').then(updOff).catch(function(){});navigator.serviceWorker.addEventListener('controllerchange',updOff)}
function isRO(){return localStorage.getItem('pracownia_readonly')==='1'}
function appRO(){var r=isRO();document.getElementById('roBar').style.display=r?'flex':'none';document.getElementById('tForm').style.display=r?'none':'block';if(r&&document.getElementById('vForm').style.display!=='none')swTab('list');else if(document.getElementById('vList').style.display!=='none')rndList()}
function toggleRO(){var n=!isRO();localStorage.setItem('pracownia_readonly',n?'1':'0');appRO();if(!n)swTab('form')}
function setShop(){var c=localStorage.getItem('pracownia_shop')||'Alpaka Pracownia Krawiecka',n=prompt('Podpis pracowni w SMS:',c);if(n!==null&&n.trim())localStorage.setItem('pracownia_shop',n.trim())}
function init(){rndListIt();updCnt();refUrg();updOff();document.getElementById('dateIn').value=fmtPL(new Date());var q=new URLSearchParams(window.location.search).get('karta');if(q){rstFlds();document.getElementById('cardNo').value=q;chkCard(q)}appRO();syncCloud(false);setInterval(function(){if(!document.hidden&&getUrl())syncCloud(false)},25000);document.addEventListener('visibilitychange',function(){if(!document.hidden&&getUrl())syncCloud(false)})}
window.addEventListener('online',function(){syncCloud(false)});
init();
