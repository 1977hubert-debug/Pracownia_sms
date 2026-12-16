(window.__v=window.__v||{})['ui.js']='1216-B';
// Własne, duże okna (zamiast małych okienek przeglądarki), pasek „Cofnij” i rozmiar tekstu
function uiBox(){
  var b=document.getElementById('uiDlg');
  if(!b){
    b=document.createElement('div');b.id='uiDlg';b.className='ui-bg';
    b.innerHTML='<div class="ui-card"><div class="ui-txt" id="uiTxt"></div><div class="ui-btns" id="uiBtns"></div></div>';
    document.body.appendChild(b);
  }
  return b;
}
function uiShow(txt,buttons){
  var b=uiBox();document.getElementById('uiTxt').innerText=txt;
  var h=document.getElementById('uiBtns');h.innerHTML='';h.className='ui-btns'+(buttons.length>2?' col':'');
  buttons.forEach(function(x){
    var e=document.createElement('button');e.type='button';e.className='ui-b '+(x.cls||'');e.innerText=x.label;
    e.onclick=function(){b.style.display='none';if(x.fn)x.fn()};h.appendChild(e);
  });
  b.style.display='flex';
}
function uiMsg(txt){uiShow(String(txt),[{label:'OK',cls:'ui-ok'}])}
function askYN(txt,yesFn,yesLabel){
  uiShow(String(txt),[{label:'NIE',cls:'ui-no'},{label:yesLabel||'TAK',cls:'ui-yes',fn:yesFn}]);
}
window.alert=function(m){uiMsg(m)};

var toastTmr=null;
function toast(txt,undoFn,ms,xLabel,xFn){
  var t=document.getElementById('uiToast');
  if(!t){t=document.createElement('div');t.id='uiToast';t.className='ui-toast';document.body.appendChild(t)}
  t.innerHTML='';
  var s=document.createElement('span');s.innerText=txt;t.appendChild(s);
  if(undoFn){
    var u=document.createElement('button');u.type='button';u.innerText='↩ Cofnij';
    u.onclick=function(){t.style.display='none';clearTimeout(toastTmr);undoFn()};t.appendChild(u);
  }
  if(xLabel&&xFn){
    var x=document.createElement('button');x.type='button';x.innerText=xLabel;
    x.onclick=function(){t.style.display='none';clearTimeout(toastTmr);xFn()};t.appendChild(x);
  }
  t.style.display='flex';clearTimeout(toastTmr);
  toastTmr=setTimeout(function(){t.style.display='none'},ms||9000);
}

// rozmiar liter: suwak 90%–130% (osobno dla każdego telefonu)
function zoomPct(){var v=parseInt(localStorage.getItem('pracownia_zoom2')||'100',10);return(v>=80&&v<=140)?v:100}
function applyZoom(){
  var v=zoomPct();document.body.style.zoom=v===100?'':(v/100);
  var l=document.getElementById('zoomVal');if(l)l.innerText=v+'%';
  var r=document.getElementById('zoomRng');if(r&&String(r.value)!==String(v))r.value=v;
}
function setZoom(v){localStorage.setItem('pracownia_zoom2',String(parseInt(v,10)||100));applyZoom()}
applyZoom();

// okno „Ustawienia”
function openSet(){applyZoom();updSmsPlT();var m=document.getElementById('setMod');if(m)m.style.display='flex'}
function closeSet(){var m=document.getElementById('setMod');if(m)m.style.display='none'}
// „Napraw aplikację”: czyści pamięć podręczną programu (zlecenia i ustawienia zostają)
function repairApp(){
  askYN('Wyczyścić pamięć podręczną programu i wczytać go na nowo?\n\nZlecenia, klienci i ustawienia zostaną nietknięte.',function(){
    var jobs=[];
    try{if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations)jobs.push(navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.unregister()}))}))}catch(e){}
    try{if(window.caches&&caches.keys)jobs.push(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k)}))}))}catch(e){}
    Promise.all(jobs).catch(function(){}).then(function(){window.location.href=window.location.pathname+'?naprawa='+Date.now()});
  },'Tak, napraw');
}
