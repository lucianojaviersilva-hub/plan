/* ---------- avisos ---------- */
function fechasTxt(t){if(!t||!t.desde)return"sin fecha";return t.desde===(t.hasta||t.desde)?dmy(t.desde):dmy(t.desde)+" al "+dmy(t.hasta)}
function proponerAviso(prev,d){
  var u=S.user;if(!u||["admin","editor","encargado"].indexOf(u.rol)<0||!(S.gente||[]).length)return;
  var inst=d.tipo==="inst",cambios=[],antes=prev&&prev.id?prev:null;
  if(!antes){if(d.quien||inst)cambios.push(inst?"Nueva instalación: "+fechasTxt(d)+(d.quien?" · "+nombres(d.quien).join(", "):""):"Tarea nueva para "+nombres(d.quien).join(", ")+": "+fechasTxt(d))}
  else{if((antes.desde||"")!==(d.desde||"")||(antes.hasta||antes.desde||"")!==(d.hasta||d.desde||""))cambios.push((inst?"Cambió la fecha de instalación / entrega: ":"Cambió la fecha: ")+fechasTxt(antes)+" → "+fechasTxt(d));
    if(norm(nombres(antes.quien).join(","))!==norm(nombres(d.quien).join(",")))cambios.push("Cambió quién lo hace: "+(nombres(antes.quien).join(", ")||"nadie")+" → "+(nombres(d.quien).join(", ")||"nadie"))}
  if(!cambios.length)return;
  var tit=(inst?(d.terc?"Instalación tercerizada":"Instalación"):secNombre(d.sector))+" · "+d.cliente+(d.ref?" "+d.ref:""),ped=pedMatch(d.cliente,d.ref)||pedPorId(d.pedido);
  var sug={},yo=norm(u.nombre),t={tipo:d.tipo,sector:d.sector};
  function marca(n){if(n&&norm(n)!==yo)sug[norm(n)]=1}
  nombres(d.quien).concat(antes?nombres(antes.quien):[]).forEach(marca);
  var ts=[t];if(inst&&ped)ts=ts.concat(tareasPed(ped));
  ts.forEach(function(x){var g=gDe(x),sc=sDe(x);(S.gente||[]).forEach(function(p){if((p.rol==="encargado"||p.rol==="marcador")&&((p.galpon&&p.galpon===g)||(p.sector&&p.sector===sc)))marca(p.nombre)});if(inst&&x!==t)nombres(x.quien).forEach(marca)});
  $("avsTxt").value=tit+"\n"+cambios.join("\n");
  $("avsL").innerHTML=(S.gente||[]).filter(function(p){return norm(p.nombre)!==yo}).map(function(p){return'<label><input type="checkbox" value="'+esc(p.nombre)+'"'+(sug[norm(p.nombre)]?' checked':'')+'> '+esc(p.nombre)+'</label>'}).join("")||'<span class="sub">No hay otros usuarios cargados.</span>';
  $("avsErr").textContent="";S.avisoPed=ped?ped.id:"";$("avsdlg").showModal();
}
$("avsNo").addEventListener("click",function(){$("avsdlg").close()});
$("avsSi").addEventListener("click",function(){var para=[].map.call(document.querySelectorAll("#avsL input:checked"),function(c){return c.value}),b=this;
  if(!para.length){$("avsErr").textContent="Tildá al menos una persona, o tocá No avisar.";return}
  b.disabled=true;api("avisar",{para:para,texto:$("avsTxt").value.trim(),pedido:S.avisoPed}).then(function(){$("avsdlg").close();toast("Aviso enviado a "+para.join(", "))},function(er){$("avsErr").textContent=er&&er.message?er.message:"No se pudo enviar el aviso."}).then(function(){b.disabled=false})});
function mostrarAvisos(){var av=S.avisos||[],dl=$("avdlg");if(!av.length){if(dl.open)dl.close();return}
  var otro=[].some.call(document.querySelectorAll("dialog"),function(x){return x.open&&x!==dl});if(otro&&!dl.open)return;
  $("avL").innerHTML=av.slice().reverse().map(function(a){var f=String(a.fecha||"");return'<div class="aviso"><small>'+esc(a.de||"")+' · '+esc(f.slice(8,10)+"/"+f.slice(5,7)+" "+f.slice(11))+'</small>'+esc(a.texto)+'</div>'}).join("");
  if(!dl.open)dl.showModal()}
$("avOk").addEventListener("click",function(){var ids=(S.avisos||[]).map(function(a){return a.id}),b=this;b.disabled=true;
  api("leido",{ids:ids}).then(function(){$("avdlg").close()},function(){toast("No se pudo marcar como leído. Probá de nuevo.")}).then(function(){b.disabled=false})});
$("avdlg").addEventListener("cancel",function(e){e.preventDefault()});