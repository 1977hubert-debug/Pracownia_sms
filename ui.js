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
  var h=document.getElementById('uiBtns');h.innerHTML='';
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
function toast(txt,undoFn,ms){
  var t=document.getElementById('uiToast');
  if(!t){t=document.createElement('div');t.id='uiToast';t.className='ui-toast';document.body.appendChild(t)}
  t.innerHTML='';
  var s=document.createElement('span');s.innerText=txt;t.appendChild(s);
  if(undoFn){
    var u=document.createElement('button');u.type='button';u.innerText='↩ Cofnij';
    u.onclick=function(){t.style.display='none';clearTimeout(toastTmr);undoFn()};t.appendChild(u);
  }
  t.style.display='flex';clearTimeout(toastTmr);
  toastTmr=setTimeout(function(){t.style.display='none'},ms||9000);
}

// rozmiar tekstu: normalny / duży / bardzo duży (osobno dla każdego telefonu)
var ZOOMS=[{z:1,n:'Normalny'},{z:1.15,n:'Duży'},{z:1.3,n:'Bardzo duży'}];
function zoomIdx(){var v=parseInt(localStorage.getItem('pracownia_zoom')||'0',10);return(v>=0&&v<ZOOMS.length)?v:0}
function applyZoom(){
  var i=zoomIdx();document.body.style.zoom=ZOOMS[i].z===1?'':ZOOMS[i].z;
  var l=document.getElementById('zoomLnk');if(l)l.innerText='🔠 Rozmiar liter: '+ZOOMS[i].n;
}
function cycleZoom(){localStorage.setItem('pracownia_zoom',String((zoomIdx()+1)%ZOOMS.length));applyZoom()}
applyZoom();
