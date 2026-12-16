(window.__v=window.__v||{})['kosz.js']='1216-C';
// Kosz: usunięte zlecenia leżą 30 dni w arkuszu i można je przywrócić
function koszBox(){
  var b=document.getElementById('koszMod');
  if(!b){
    b=document.createElement('div');b.id='koszMod';b.className='m-bg';
    b.innerHTML='<div class="m-card tall"><h3>🗑️ Kosz</h3><p id="koszInfo">Usunięte zlecenia leżą tu 30 dni.</p><div class="svc-list" id="koszList"></div><div class="m-btns"><button class="act blue" onclick="document.getElementById(\'koszMod\').style.display=\'none\'">Zamknij</button></div></div>';
    document.body.appendChild(b);
  }
  return b;
}
async function openKosz(){
  var b=koszBox(),u=getUrl(),l=document.getElementById('koszList'),inf=document.getElementById('koszInfo');
  b.style.display='flex';
  if(!u){l.innerHTML='';inf.innerText='Kosz działa tylko z podłączoną wspólną bazą (☁️).';return}
  if(getQ().length){await syncCloud(false)}
  inf.innerText='Wczytuję kosz…';l.innerHTML='';
  try{
    var r=await fetch(u+(u.indexOf('?')>-1?'&':'?')+'kosz=1',{redirect:'follow'}),d=await r.json();
    if(!d.ok)throw 0;
    window._kosz=d.kosz||[];
    inf.innerText=window._kosz.length?'Dotknij „Przywróć”, żeby oddać zlecenie. Leżą tu '+(d.dni||30)+' dni.':'Kosz jest pusty.';
    l.innerHTML=window._kosz.map(function(i,n){
      var dt=new Date(i.deletedAt),ds=dt.toLocaleDateString('pl-PL')+' '+dt.toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'});
      return'<div class="k-row"><div><b>'+esc(i.cardNo||'Brak nr')+'</b> '+esc(i.desc||'')+'<br><small>'+(i.phone?''+ico('phone','s')+' '+esc(i.phone)+' · ':'')+'usunięto '+esc(ds)+'</small></div><button type="button" class="k-btn" data-n="'+n+'" onclick="restoreKosz(this.dataset.n)">↩ Przywróć</button></div>'}).join('');
  }catch(e){inf.innerText='Nie udało się wczytać kosza (brak internetu?).'}
}
async function restoreKosz(n){
  var i=(window._kosz||[])[n],u=getUrl();if(!i||!u)return;
  try{
    var r=await fetch(u,{method:'POST',redirect:'follow',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'restore',key:i.key})}),d=await r.json();
    if(!d.ok)throw 0;
    delete recDel[String(i.key).toLowerCase()];
    await syncCloud(false);openKosz();
    toast('Przywrócono zlecenie '+(i.cardNo||''));
  }catch(e){alert('Nie udało się przywrócić. Spróbuj przy połączeniu z internetem.')}
}
