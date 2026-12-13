// Wyciąga sam numer karty z tekstu kodu (adres z ?karta=... albo zwykły numer)
function cleanCard(raw){
  var c=String(raw||'').trim();
  if(c.toLowerCase().indexOf('karta=')!==-1){
    try{c=new URL(c).searchParams.get('karta')||c}catch(e){c=c.split(/karta=/i)[1].split('&')[0]}
  }
  try{c=decodeURIComponent(c)}catch(e){}
  return c.trim();
}
// czytnik USB lub wklejenie: po Enterze / zmianie pola zamień adres na sam numer
function onCardIn(el){var v=cleanCard(el.value);if(v!==el.value)el.value=v;chkCard(v)}

var scCanvas=null;
async function togScan(){
  var b=document.getElementById('sBox');
  if(b.style.display==='block'){stpScan();return}
  var hasBD=('BarcodeDetector'in window),hasJs=(typeof jsQR==='function');
  if(!hasBD&&!hasJs){alert('Brak skanera w tej przeglądarce.');return}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){alert('Kamera wymaga bezpiecznego połączenia (https).');return}
  try{
    vStrm=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
    var v=document.getElementById('qrV');v.srcObject=vStrm;await v.play();b.style.display='block';
    var det=hasBD?new BarcodeDetector({formats:['qr_code']}):null;
    scTmr=setInterval(async function(){
      if(v.readyState!==v.HAVE_ENOUGH_DATA)return;
      try{
        var val=null;
        if(det){var c=await det.detect(v);if(c.length>0)val=c[0].rawValue}
        if(!val&&hasJs)val=scanJs(v);
        if(val){onScan(val);stpScan()}
      }catch(e){}
    },250);
  }catch(e){alert('Brak dostępu do kamery.')}
}
// własny czytnik (działa także tam, gdzie przeglądarka nie ma skanera)
function scanJs(v){
  var w=v.videoWidth,h=v.videoHeight;if(!w||!h)return null;
  var k=Math.min(1,640/w),cw=Math.round(w*k),ch=Math.round(h*k);
  if(!scCanvas)scCanvas=document.createElement('canvas');
  scCanvas.width=cw;scCanvas.height=ch;
  var cx=scCanvas.getContext('2d',{willReadFrequently:true});cx.drawImage(v,0,0,cw,ch);
  var r=jsQR(cx.getImageData(0,0,cw,ch).data,cw,ch,{inversionAttempts:'dontInvert'});
  return r&&r.data?r.data:null;
}
function stpScan(){if(scTmr){clearInterval(scTmr);scTmr=null}if(vStrm){vStrm.getTracks().forEach(function(t){t.stop()});vStrm=null}document.getElementById('sBox').style.display='none'}
function onScan(raw){var cc=cleanCard(raw);rstFlds();document.getElementById('cardNo').value=cc;chkCard(cc);if(navigator.vibrate)navigator.vibrate(100)}
