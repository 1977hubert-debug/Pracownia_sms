(window.__v=window.__v||{})['utils.js']='1215-A';
var curFlt='all',ldKey=null,vStrm=null,scTmr=null,isSync=false,recDel={};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function plain(s){var m={'ą':'a','ć':'c','ę':'e','ł':'l','ń':'n','ó':'o','ś':'s','ź':'z','ż':'z','Ą':'A','Ć':'C','Ę':'E','Ł':'L','Ń':'N','Ó':'O','Ś':'S','Ź':'Z','Ż':'Z','–':'-','—':'-','−':'-'};return String(s||'').replace(/[^\x00-\x7F]/g,function(c){return m[c]||''})}
function fmtPL(d){return String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+d.getFullYear()}
function prsPL(s){if(!s)return null;s=String(s).trim();if(/^[A-Za-z]{3}\s+[A-Za-z]{3}\s+\d{1,2}\s+\d{4}/.test(s)){var pe=new Date(s);if(!isNaN(pe.getTime()))return new Date(pe.getFullYear(),pe.getMonth(),pe.getDate())}var p=s.replace(/[-/]/g,'.').split('.');if(p.length<2)return null;var d=parseInt(p[0],10),m=parseInt(p[1],10)-1,y=p[2]?parseInt(p[2],10):new Date().getFullYear();if(y<100)y+=2000;var dt=new Date(y,m,d);return isNaN(dt.getTime())?null:dt}
function ensYr(s){var p=prsPL(s);return p?fmtPL(p):(s||'')}
function addDays(n){var b=prsPL(document.getElementById('dateIn').value)||new Date();document.getElementById('dateOut').value=fmtPL(new Date(b.getFullYear(),b.getMonth(),b.getDate()+n))}
function numVal(v){var n=parseFloat(String(v||'').replace(',','.'));return isNaN(n)?0:n}
function calcDue(p,d){var pv=parseFloat(String(p||'').replace(',','.'));if(isNaN(pv))return null;var dv=numVal(d);return Math.max(0,pv-dv)}
function updDue(){
  var pRaw=document.getElementById('price').value.trim(),dRaw=document.getElementById('deposit').value.trim();
  var box=document.getElementById('dueP');
  if(!pRaw){box.style.display='none';return}
  var p=numVal(pRaw),d=numVal(dRaw),rem=Math.max(0,p-d);
  var oRec=(typeof ldKey!=='undefined'&&ldKey&&getDB()[ldKey]&&getDB()[ldKey].status==='odebrane')?getDB()[ldKey]:null;
  if(oRec&&p>0){box.style.display='flex';box.classList.add('paid');document.getElementById('dueTxt').innerText='Cena '+p+' zł'+(d>0?' = zadatek '+d+' zł':'')+(numVal(oRec.payOut)>0?' + dopłata '+numVal(oRec.payOut)+' zł':'');document.getElementById('dueVal').innerText='OPŁACONE';return}
  box.style.display='flex';
  box.classList.toggle('paid',rem===0&&p>0);
  document.getElementById('dueTxt').innerText=d>0?'Cena '+p+' zł − Zadatek '+d+' zł':'Bez zadatku';
  document.getElementById('dueVal').innerText=rem===0&&p>0?'OPŁACONE':('Do dopłaty: '+rem+' zł');
}
function openCal(){var pk=document.getElementById('nPick'),c=prsPL(document.getElementById('dateOut').value)||new Date();pk.value=c.getFullYear()+'-'+String(c.getMonth()+1).padStart(2,'0')+'-'+String(c.getDate()).padStart(2,'0');if(pk.showPicker)pk.showPicker();else pk.click()}
function onCalPick(v){if(!v)return;var p=v.split('-');document.getElementById('dateOut').value=p[2]+'.'+p[1]+'.'+p[0]}
function diffDays(s){var t=prsPL(s);if(!t)return null;var n=new Date();return Math.round((t-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/86400000)}
function detType(c){var u=c.trim().toUpperCase();if(u.indexOf('PK-')===0)return'✂️ Przeróbki damskie (karta PK)';if(u.indexOf('PM-')===0)return'✂️ Przeróbki męskie (karta PM)';if(u.indexOf('DK-')===0)return'👗 Karta Miarowa — Damska';if(u.indexOf('DM-')===0)return'👔 Karta Miarowa — Męska';return u?'Zlecenie krawieckie':'Zeskanuj QR lub wpisz numer karty'}
function callForm(e){e.preventDefault();var p=document.getElementById('phone').value.trim().replace(/\s+/g,'');if(!p){alert('Wpisz telefon!');return}window.location.href='tel:'+p}

// zwrot zadatku przy anulowaniu: extra.refund = oddana kwota (starsze wpisy: cancelKeep=true oznaczało „nic nie oddano”)
function refOf(i){var e=i.extra||{},d=numVal(i.deposit);if(e.refund!=null)return Math.min(d,Math.max(0,Number(e.refund)||0));return e.cancelKeep?0:d}
function keptOf(i){return Math.max(0,numVal(i.deposit)-refOf(i))}
function cancTxt(i){var d=numVal(i.deposit);if(d<=0)return'';var r=refOf(i),k=d-r;return r>0&&k>0?'oddano '+r+' zł, '+k+' zł zostaje u mnie':r>0?'oddano '+r+' zł (cały zadatek)':'zadatek '+k+' zł zostaje u mnie'}
function isVoid(i){return !!(i&&i.extra&&i.extra.voided)}
