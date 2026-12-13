function chkClient(){
  var el=document.getElementById('cliInfo'),ph=document.getElementById('phone').value.replace(/\D/g,'');
  if(ph.length<9){el.style.display='none';return}
  var tail=ph.slice(-9);
  var l=Object.entries(getDB()).filter(function(e){return e[0]!==ldKey&&(e[1].phone||'').replace(/\D/g,'').slice(-9)===tail}).map(function(e){return e[1]}).sort(function(a,b){return(b.updatedAt||0)-(a.updatedAt||0)});
  if(!l.length){el.style.display='none';return}
  var x=l[0],w=[x.desc,x.svc].filter(Boolean).join(', ');
  el.innerHTML='👤 <b>Stały klient</b> — zleceń: '+l.length+', ostatnio '+esc(ensYr(x.dateIn))+(w?' ('+esc(w)+')':'')+' <u>pokaż</u>';
  el.style.display='block';
}
function openClient(){
  var ph=document.getElementById('phone').value.replace(/\D/g,'').slice(-9);
  swTab('list');document.getElementById('sBoxIn').value=ph;setFlt('any');
}
