(window.__v=window.__v||{})['stock.js']='1215-C';
function getStock(){try{return JSON.parse(localStorage.getItem('pracownia_stock')||'null')}catch(e){return null}}
function lowTypes(){var s=getStock();if(!s||!s.stock)return[];var lim=s.limit||10;return['PK','PM','DK','DM'].filter(function(t){var x=s.stock[t];return x&&x.printed>0&&x.left<lim})}
function updDrukBadge(){var l=lowTypes(),b=document.getElementById('drukLow'),t=document.getElementById('tDruk');if(!b||!t)return;if(l.length){b.textContent=l.join(' ');b.style.display='block';t.classList.add('low');t.title='Kończą się karty: '+l.join(', ')}else{b.style.display='none';t.classList.remove('low');t.title=''}}
