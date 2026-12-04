/* ---------- pedidos ---------- */
function puedePed(){return!!S.user&&(S.user.rol==="admin"||S.user.rol==="editor")}
function ocKey(r){var m=String(r||"").match(/(\d{3,})/);return m?m[1]:""}
function pedPorId(id){return(S.pedidos||[]).filter(function(p){return p.id===id})[0]}
function pedMatch(cli,ref){var k=ocKey(ref);if(!k)return null;return(S.pedidos||[]).filter(function(p){return norm(p.cliente)===norm(cli)&&ocKey(p.ref)===k})[0]||null}
function pedidoDe(t){return(t.pedido&&pedPorId(t.pedido))||pedMatch(cliente(t),t.ref)}
function tareasPed(p){return(S.todas||[]).filter(function(t){return pedidoDe(t)===p})}
function entregaPed(p){var i=tareasPed(p).filter(function(t){return t.tipo==="inst"&&t.desde}).sort(function(a,b){return a.desde<b.desde?-1:1});return i[0]||null}
function modsPed(p){var ts=tareasPed(p).filter(function(t){return t.tipo==="prod"}),idx={};
  ts.forEach(function(t){modsDe(t).forEach(function(m){var k=m.m.toLowerCase();(idx[k]=idx[k]||[]).push({t:t,h:m.h})})});
  return(p.modulos||[]).map(function(m){var a=idx[m.m.toLowerCase()]||[];return{m:m.m,med:[m.a,m.b,m.c].filter(function(x){return x!==""&&x!=null}).join(" × "),quien:a.map(function(x){return nombres(x.t.quien).join(", ")}).filter(function(x){return x}).join(" / "),asig:a.length>0,h:a.length>0&&a.every(function(x){return x.h}),ts:a.map(function(x){return x.t})}})}
function resumenPed(p){var ms=modsPed(p);return{n:ms.length,h:ms.filter(function(m){return m.h}).length,a:ms.filter(function(m){return m.asig}).length}}
function sinProg(){return(S.todas||[]).filter(function(t){return!t.desde&&!t.hecho}).length}
function pedForm(t){
  var ps=(S.pedidos||[]).slice().sort(function(a,b){return(a.cliente+a.ref).localeCompare(b.cliente+b.ref,"es",{numeric:true})}),p=pedidoDe(t);
  $("fPed").innerHTML='<option value="">— Sin pedido —</option>'+ps.map(function(x){return'<option value="'+esc(x.id)+'">'+esc(x.cliente+" · "+x.ref)+'</option>'}).join("");
  $("fPed").value=p?p.id:"";$("fPedW").hidden=!ps.length;pedInfo();
}
function pedInfo(){var p=pedPorId($("fPed").value),box=$("fPedInfo");
  if(!p){box.hidden=true;$("fModP").innerHTML="";return}
  var r=resumenPed(p),e=entregaPed(p);box.hidden=false;
  box.innerHTML='<b>'+esc(p.cliente+" · "+p.ref)+'</b><span>'+(r.n?'<span class="prog"><i style="width:'+Math.round(100*r.h/r.n)+'%"></i></span>'+r.h+'/'+r.n+' módulos terminados · '+r.a+' asignados':'Sin módulos cargados')+'</span><span>Entrega: '+(e?dm(parse(e.desde))+(e.conf?'':' (tentativa)'):'a definir')+'</span><button type="button" class="btn sm" id="bVerPed">Ver pedido</button>';
  $("bVerPed").onclick=function(){var id=p.id;$("dlg").close();abrirPed(id)};
  pickerMods();
}
function pickerMods(){var p=pedPorId($("fPed").value),box=$("fModP");
  if(!p||!(p.modulos||[]).length||$("fTipo").value==="inst"){box.innerHTML="";return}
  var mine={};parseMods($("fMod").value).forEach(function(m){mine[m.toLowerCase()]=1});
  box.innerHTML='<span class="sub" style="width:100%;margin:0">Módulos del pedido (tocá para sumar o sacar):</span>'+modsPed(p).map(function(m){var k=m.m.toLowerCase(),otros=m.ts.filter(function(t){return t.id!==S.editId});
    return'<button type="button" class="mchip'+(mine[k]?' sel':(otros.length?' otro':''))+'" data-m="'+esc(m.m)+'" title="'+esc(otros.length?"Ya asignado a "+otros.map(function(t){return nombres(t.quien).join(", ")||"sin persona"}).join(" / "):"")+'">'+(m.h?'✓ ':'')+esc(m.m)+(otros.length&&!mine[k]?' <small>'+esc(otros.map(function(t){return nombres(t.quien)[0]||"?"}).join("/"))+'</small>':'')+'</button>'}).join("");
}
function abrirPed(id){S.pedAbierto=id||"";S.pedPdf=null;pintarPed();if(!$("pdlg").open)$("pdlg").showModal()}
function pintarPed(){
  var id=S.pedAbierto,p=id?pedPorId(id):null,ed=puedePed(),h="",box=$("pdlgB");
  if(id&&!p){box.innerHTML='<p class="sub">El pedido ya no existe.</p>';return}
  var cl=S.clis.map(function(c){return'<option value="'+esc(c.nombre)+'"'+(p&&norm(p.cliente)===norm(c.nombre)?' selected':'')+'>'+esc(c.nombre)+'</option>'}).join("");
  h+='<h2>'+(p?esc(p.cliente+" · "+p.ref):"Nuevo pedido")+'</h2>';
  h+='<div class="pgrid"><div class="f"><label for="pCli">Cliente</label><select id="pCli"'+(ed?'':' disabled')+'><option value="">Elegí un cliente</option>'+cl+'</select></div>'+
     '<div class="f"><label for="pRef">Pedido / OC</label><input id="pRef" autocomplete="off" placeholder="OC 1652 (palermo)" value="'+esc(p?p.ref:"")+'"'+(ed?'':' disabled')+'></div></div>'+
     '<div class="f"><label for="pNota">Nota</label><input id="pNota" autocomplete="off" value="'+esc(p?p.nota:"")+'"'+(ed?'':' disabled')+'></div>'+
     '<div class="f"><label for="pIdsp">ID Softpedidos</label><input id="pIdsp" autocomplete="off" placeholder="P0000344" value="'+esc(p?p.idsp||"":"")+'"'+(ed?'':' disabled')+'></div>';
  if(!p){h+='<div class="sub">Al guardarlo se crea la tarea de <b>Diseño</b> sin fecha, para que le asignes fechas y persona.</div><div class="err" id="pErr"></div><div class="acts"><button type="button" class="btn" data-pa="cerrar">Cancelar</button>'+(ed?'<button type="button" class="btn pri" data-pa="guardar">Crear pedido</button>':'')+'</div>';box.innerHTML=h;return}
  var e=entregaPed(p),ts=tareasPed(p),r=resumenPed(p);
  var es=estadoPed(p);h+='<div class="bar2">'+semHtml(es)+(es.m?'<span class="sub" style="margin:0">'+esc(es.m)+'</span>':'')+'</div>';
  h+='<div class="bar2"><span>Entrega: <b>'+(e?esc(fechaR(e))+(e.conf?' · confirmada':' · tentativa'):'a definir')+'</b></span>'+(ed?'<button type="button" class="btn sm" data-pa="inst">+ Instalación</button>':'')+(ed?'<button type="button" class="btn sm" data-pa="guardar">Guardar cambios</button>':'')+'</div><div class="err" id="pErr"></div>';
  h+='<div class="psec"><h3>Tareas</h3>'+(ts.length?'<table class="ptab"><thead><tr><th>Sector</th><th>Quién</th><th>Fechas</th><th>Módulos</th><th>Hecho</th></tr></thead><tbody>'+
    ts.slice().sort(function(a,b){return(a.tipo==="inst")-(b.tipo==="inst")||((a.desde||"9")<(b.desde||"9")?-1:(a.desde||"9")>(b.desde||"9")?1:0)}).map(function(t){var ms=modsDe(t);
      return'<tr data-tid="'+esc(t.id)+'"'+(t.hecho?' class="ok"':'')+'><td>'+esc(t.tipo==="inst"?(t.terc?"Instalación tercerizada":"Instalación"):secNombre(t.sector))+'</td><td class="per">'+(t.quien?esc(nombres(t.quien).join(", ")):'<span class="sin">sin asignar</span>')+'</td><td>'+(t.desde?esc(fechaR(t)):'<b style="color:#c0392b">Sin programar</b>')+'</td><td>'+(ms.length?ms.filter(function(m){return m.h}).length+'/'+ms.length:'')+'</td><td>'+(t.hecho?'<span class="ok-t">✓</span>':'')+'</td></tr>'}).join("")+'</tbody></table>':'<p class="sub">No hay tareas de este pedido.</p>')+
    (ed?'<div class="bar2"><button type="button" class="btn sm" data-pa="tarea">+ Tarea</button></div>':'')+'</div>';
  h+='<div class="psec"><h3>PDF del pedido</h3>'+(p.pdf?'<div class="bar2"><a class="btn sm" target="_blank" rel="noopener" href="https://drive.google.com/file/d/'+encodeURIComponent(p.pdf)+'/view">Ver PDF</a><span class="sub" style="margin:0">'+esc(p.pdfnombre)+'</span></div>':'<p class="sub">Todavía no se leyó el PDF. Cuando Diseño esté terminado, buscalo en la carpeta del pedido.</p>')+
    (ed?'<div class="bar2"><button type="button" class="btn" data-pa="buscar">'+(p.pdf?'Volver a leer el PDF':'Buscar PDF del pedido')+'</button></div><div id="pPdf"></div>':'')+'</div>';
  var ms=modsPed(p);
  h+='<div class="psec"><h3>Módulos '+(r.n?'<span class="sub" style="font-weight:400">· <span class="prog"><i style="width:'+Math.round(100*r.h/r.n)+'%"></i></span>'+r.h+'/'+r.n+' terminados · '+r.a+' asignados</span>':'')+'</h3>'+(ms.length?'<table class="ptab"><thead><tr><th>Módulo</th><th>Medidas (mm)</th><th>Armador</th><th>Estado</th></tr></thead><tbody>'+
    ms.map(function(m){return'<tr'+(m.h?' class="ok"':'')+'><td class="mo">'+esc(m.m)+'</td><td>'+esc(m.med)+'</td><td class="per">'+(m.quien?esc(m.quien):'<span class="sin">sin asignar</span>')+'</td><td>'+(m.h?'<span class="ok-t">✓ Terminado</span>':m.asig?'En armado':'<span class="pend">Pendiente</span>')+'</td></tr>'}).join("")+'</tbody></table>':'<p class="sub">Sin módulos. Se cargan al leer el PDF.</p>')+'</div>';
  h+='<div class="psec"><h3>Historial</h3><div class="hist" id="pHist"><p class="sub">Cargando…</p></div></div>';
  h+='<div class="acts">'+(ed?'<button type="button" class="btn" data-pa="borrar">Eliminar pedido</button>':'')+'<button type="button" class="btn pri" data-pa="cerrar">Cerrar</button></div>';
  box.innerHTML=h;if(S.pedPdf)pintarPdf();cargarHist(p.id);
}
/* el historial se pide aparte (no viaja con cada recarga) */
function pintarHist(ls){var b=$("pHist");if(!b)return;
  b.innerHTML=ls.length?ls.slice().reverse().map(function(h){return'<div><time>'+esc(h.fecha)+'</time><b>'+esc(h.usuario)+'</b> · '+esc(h.detalle)+'</div>'}).join(""):'<p class="sub">Sin movimientos registrados todavía. Se registran desde esta versión.</p>'}
function cargarHist(id){S.hist=S.hist||{};var k=id+"@"+S.v;if(S.hist[id])pintarHist(S.hist[id]);if(S.histK===k)return;S.histK=k;
  api("historial",{id:id}).then(function(r){S.hist[id]=r.res||[];if(S.pedAbierto===id)pintarHist(S.hist[id])},function(){var b=$("pHist");if(b&&!S.hist[id])b.innerHTML='<p class="sub">No se pudo cargar el historial.</p>'})}