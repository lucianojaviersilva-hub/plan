/* ---------- navegación ---------- */
$("fgal").addEventListener("change",function(){S.gal=this.value;render()});
document.querySelectorAll("[data-view]").forEach(function(b){b.addEventListener("click",function(){S.view=b.dataset.view;try{localStorage.setItem("pl-view2",S.view)}catch(e){}render()})});
function move(n){
  if(S.view==="mi"){moverMi(n);return}
  if(S.view==="inst")S.anchor=addD(S.anchor,28*n);
  else if(S.view==="mod")S.anchor=addD(S.anchor,7*n);
  else if(n>0)S.anchor=addD(dias5()[nD()-1],1);
  else{var d=dias5()[0],c=0;while(c<nD()){d=addD(d,-1);if(habil(d))c++}S.anchor=d}
  render();
}
$("bPrev").addEventListener("click",function(){move(-1)});$("bNext").addEventListener("click",function(){move(1)});
$("bHoy").addEventListener("click",function(){S.anchor=new Date();render()});
$("filtro").addEventListener("change",function(){S.cli=this.value;render()});
