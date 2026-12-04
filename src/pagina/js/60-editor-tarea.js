/* ---------- editor de tarea ---------- */
function delSector(){if($("fTipo").value==="inst")return nombres($("fTerc").value==="1"?tercDef():instDef());var s=sec($("fSec").value);return s?nombres(s.resp):[]}
function defSel(){var d=delSector();return($("fTipo").value==="inst"&&$("fTerc").value!=="1")||d.length===1?d:[]}
function isSel(n){var k=norm(n);return S.sel.some(function(x){return norm(x)===k})}
function drawTogs(){
  var list=uniq(delSector().concat(PL,S.sel));
  $("fTogs").innerHTML=list.map(function(n){return'<button type="button" class="tog" data-n="'+esc(n)+'" aria-pressed="'+isSel(n)+'" style="--h:'+hueP(n)+'">'+esc(n)+'</button>'}).join("");
}
function applyDef(forzar){if(forzar===true||!S.sel.length||S.sel.join("|")===S.defSel){S.sel=defSel();S.defSel=S.sel.join("|")}drawTogs()}
function cambioDef(){applyDef(true)}
$("fTogs").addEventListener("click",function(e){var b=e.target.closest(".tog");if(!b)return;var n=b.dataset.n,k=norm(n);
  if(isSel(n))S.sel=S.sel.filter(function(x){return norm(x)!==k});else S.sel.push(n);drawTogs()});
function addOtro(){var v=$("fOtro").value.trim();if(!v)return;if(!isSel(v))S.sel.push(v);$("fOtro").value="";drawTogs()}
$("bOtro").addEventListener("click",addOtro);
$("fOtro").addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();addOtro()}});
function partes(t){var c=cliente(t),r=t.ref;if(r==null)r=String(t.trabajo||"").trim().slice(c.length).replace(/^\s*[:\-]\s*/,"");return{c:c,r:String(r)}}
function fillCli(sel){
  var en=S.clis.some(function(c){return norm(c.nombre)===norm(sel)});
  $("fCli").innerHTML='<option value="">Elegí un cliente</option>'+S.clis.map(function(c){return'<option value="'+esc(c.nombre)+'">'+esc(c.nombre)+'</option>'}).join("")+
    (sel&&!en?'<option value="'+esc(sel)+'">'+esc(sel)+' (no está en la lista)</option>':'');
  var m=S.clis.filter(function(c){return norm(c.nombre)===norm(sel)})[0];$("fCli").value=m?m.nombre:(sel||"");
  $("fCliN").textContent=S.clis.length?"¿Falta un cliente? Agregalo en Configuración, con su color.":"Todavía no hay clientes cargados. Agregalos en Configuración, cada uno con su color.";
}
function fechaCambio(){if($("fTipo").value==="inst"&&S.editId&&$("fConf").checked){$("fConf").checked=false;$("fConfN").textContent="Cambiaste la fecha: quedó como tentativa. Volvé a tildarla si el cliente ya confirmó la nueva."}}
$("fDesde").addEventListener("change",function(){if($("fHasta").value<this.value)$("fHasta").value=this.value;fechaCambio()});
$("fHasta").addEventListener("change",fechaCambio);
function openTask(t,isNew){
  S.editId=isNew?null:t.id;S.delArmed=false;
  var ok=isNew||puede(gDe(t),sDe(t)),enc=S.user&&S.user.rol==="encargado";
  var secsE=sectores().filter(function(s){return!enc||!ok||puede(s.g,s.id)});if(!secsE.length)secsE=sectores();
  $("fTipo").querySelector('[value="inst"]').disabled=enc&&ok&&!puede(gInst(),"inst");
  $("dlgT").textContent=isNew?"Nueva tarea":"Editar tarea";
  $("fSec").innerHTML=secsE.map(function(s){return'<option value="'+esc(s.id)+'">'+esc(s.nombre)+'</option>'}).join("");
  $("fTipo").value=t.tipo||"prod";$("fTerc").value=t.terc?"1":"0";$("fSec").value=t.sector||secsE[0].id;if($("fSec").selectedIndex<0)$("fSec").selectedIndex=0;
  var p=partes(t);fillCli(p.c);$("fRef").value=p.r;
  $("fDesde").value=t.desde;$("fHasta").value=t.hasta||t.desde;$("fNota").value=t.nota||"";$("fOtro").value="";
  S.editMods=modsDe(t);$("fMod").value=S.editMods.map(function(m){return m.m}).join(", ");modVis((t.tipo||"prod"),t.sector||$("fSec").value);pedForm(t);
  S.sel=nombres(t.quien);S.defSel="";if(isNew)applyDef();else drawTogs();
  var seen={};$("dlTrab").innerHTML=S.tareas.map(function(x){return partes(x).r}).filter(function(x){if(!x||seen[x])return false;seen[x]=1;return true}).slice(0,150).map(function(x){return'<option value="'+esc(x)+'">'}).join("");
  $("fSecW").hidden=$("fTipo").value==="inst";$("fTercW").hidden=$("fTipo").value!=="inst";$("fErr").textContent="";
  $("fConfW").hidden=$("fTipo").value!=="inst";$("fConf").checked=!!t.conf;$("fConfN").textContent="";$("fHec").checked=!!t.hecho;$("fHecN").textContent=t.hecho&&t.finEl?"Terminada el "+dmy(t.finEl.slice(0,10))+(t.finEl.length>10?" a las "+t.finEl.slice(11):"")+(t.finPor?" por "+t.finPor:""):"";
  $("bDel").hidden=isNew||!ok;$("bDel").textContent="Eliminar";$("bSave").hidden=!ok;
  $("dlg").showModal();
}
$("fTipo").addEventListener("change",function(){$("fSecW").hidden=this.value==="inst";modVis(this.value,$("fSec").value);pickerMods();$("fTercW").hidden=this.value!=="inst";$("fConfW").hidden=this.value!=="inst";cambioDef()});
$("fTerc").addEventListener("change",cambioDef);
$("fSec").addEventListener("change",function(){modVis($("fTipo").value,this.value);pickerMods();cambioDef()});
/* los módulos se asignan solo en Armado */
function modVis(tipo,sec){$("fModW").hidden=!(tipo==="prod"&&sec==="armado")}
$("bCan").addEventListener("click",function(){$("dlg").close()});
$("frm").addEventListener("submit",function(e){
  e.preventDefault();if(!S.ready)return;addOtro();var prevT=S.editId?Object.assign({},(S.todas||[]).filter(function(x){return x.id===S.editId})[0]||{}):null;
  var cli=$("fCli").value,ref=$("fRef").value.trim();
  var d={tipo:$("fTipo").value,cliente:cli,ref:ref,trabajo:cli+(ref?": "+ref:""),quien:S.sel.join(", "),desde:$("fDesde").value,hasta:$("fHasta").value||$("fDesde").value,nota:$("fNota").value.trim()};
  if(d.tipo==="prod")d.sector=$("fSec").value;else{d.conf=$("fConf").checked;d.terc=$("fTerc").value==="1"}
  d.hecho=$("fHec").checked;
  if(d.tipo==="prod"&&d.sector!=="armado"){d.mods=undefined}else if(d.tipo==="prod"){var pv={};(S.editMods||[]).forEach(function(m){pv[m.m.toLowerCase()]=m.h});
    var ms=parseMods($("fMod").value).map(function(m){return{m:m,h:d.hecho||!!pv[m.toLowerCase()]}});
    if(ms.length&&ms.every(function(m){return m.h}))d.hecho=true;d.mods=modsTxt(ms)}else d.mods="";
  if(!cli){$("fErr").textContent="Elegí el cliente.";return}
  d.pedido=$("fPed").value;if(!d.pedido){var pa=pedMatch(d.cliente,d.ref);if(pa)d.pedido=pa.id}
  if(!d.desde&&!$("fHasta").value&&d.tipo==="prod"){d.desde="";d.hasta=""}
  else if(!d.desde){$("fErr").textContent="Falta la fecha de inicio.";return}
  if(d.tipo==="prod"&&d.sector==="armado"&&S.sel.length>1){
    if(parseMods($("fMod").value).length){$("fErr").textContent="Con varios armadores, guardá sin módulos: se crea una tarea por persona y después le asignás los módulos a cada una.";return}
    var ps=S.sel.slice(),eid=S.editId;$("bSave").disabled=true;
    ps.reduce(function(pr,n,i){return pr.then(function(){var x=Object.assign({},d,{quien:n,mods:""});return api("tarea",{id:i===0&&eid?eid:"",t:x})})},Promise.resolve())
      .then(function(){$("dlg").close();toast("Se crearon "+ps.length+" tareas de Armado, una por persona. Ahora asignale los módulos a cada una.");proponerAviso(prevT,Object.assign({},d,{quien:ps.join(", ")}))},function(er){$("fErr").textContent=er&&er.message?er.message:"No se pudo guardar. Probá de nuevo."}).then(function(){$("bSave").disabled=false});
    return}
  if(d.hasta<d.desde){$("fErr").textContent="La fecha final es anterior a la inicial.";return}
  var ref2=S.editId?db.collection("tareas").doc(S.editId):db.collection("tareas").doc();
  $("bSave").disabled=true;
  ref2.set(d).then(function(){$("dlg").close();toast(d.quien?"Tarea guardada":"Tarea guardada sin responsable");proponerAviso(prevT,d)},function(er){$("fErr").textContent=er&&er.code==="invalid_argument"?"No tenés permiso para modificar el plan.":"No se pudo guardar. Probá de nuevo."}).then(function(){$("bSave").disabled=false});
});
$("bDel").addEventListener("click",function(){
  if(!S.delArmed){S.delArmed=true;this.textContent="Confirmar eliminación";return}
  db.collection("tareas").doc(S.editId).delete().then(function(){$("dlg").close();toast("Tarea eliminada")},function(){$("fErr").textContent="No se pudo eliminar."});
});
$("pdlg").addEventListener("click",function(e){
  var b=e.target.closest("[data-pa]");if(b){var A=b.dataset.pa;
    if(A==="todosM"||A==="soloM"||A==="ningunoM"){document.querySelectorAll("#pPdf input[data-mod]").forEach(function(c){c.checked=A==="todosM"||(A==="soloM"&&/^M\d+/.test(S.pedPdf.res.modulos[+c.dataset.mod].m))});return}
    pedAccion(A,b);return}
  var tr=e.target.closest("tr[data-tid]");if(tr){var t=(S.todas||[]).filter(function(x){return x.id===tr.dataset.tid})[0];if(t){$("pdlg").close();openTask(t,false)}}
});
$("fPed").addEventListener("change",function(){var p=pedPorId(this.value);if(p){fillCli(p.cliente);$("fRef").value=p.ref}pedInfo()});
$("fMod").addEventListener("input",pickerMods);
$("fModP").addEventListener("click",function(e){var b=e.target.closest("[data-m]");if(!b)return;var m=b.dataset.m,ls=parseMods($("fMod").value),k=m.toLowerCase(),i=-1;
  ls.forEach(function(x,j){if(x.toLowerCase()===k)i=j});if(i>=0)ls.splice(i,1);else ls.push(m);$("fMod").value=ls.join(", ");pickerMods()});
$("grid").addEventListener("click",function(e){
  var md=e.target.closest("[data-mod]");if(md){e.preventDefault();toggleMod(md.dataset.tid,md.dataset.mod);return}
  var ac=e.target.closest("[data-act]");if(ac){var A=ac.dataset.act;if(A==="mxls")modExcel();else if(A==="mpdf")modPdf();else if(A==="nped")abrirPed("");else if(A==="vped")abrirPed(ac.dataset.pid);else if(A==="eped")confirmarBorrarPed(ac.dataset.pid);else if(A==="importp"){ac.disabled=true;importarHuerfanos()}return}
  var pr=e.target.closest("tr[data-pid]");if(pr&&!e.target.closest("a")){abrirPed(pr.dataset.pid);return}
  var hx=e.target.closest("[data-hecho]");
  if(hx){var th=S.tareas.filter(function(x){return x.id===hx.dataset.hecho})[0];
    if(th){var nv=!th.hecho;th.hecho=nv;if(nv&&th.mods)th.mods=modsTxt(modsDe(th).map(function(m){m.h=true;return m}));render();api("hecho",{id:th.id,hecho:nv,liviano:true}).then(function(){},function(){th.hecho=!nv;render();toast("No se pudo marcar la tarea.")})}
    return}
  var c=e.target.closest(".chip"),a=e.target.closest(".add");
  if(!c)c=e.target.closest("tr[data-id]");
  if(c){var t=S.tareas.filter(function(x){return x.id===c.dataset.id})[0];if(t)openTask(t,false)}
  else if(a)openTask({tipo:a.dataset.tipo||"prod",terc:a.dataset.terc==="1",sector:a.dataset.sec||"",desde:a.dataset.add,hasta:a.dataset.add},true);
});
