function confirmarBorrarPed(id){var p=pedPorId(id);if(!p)return;var n=tareasPed(p).length;
  $("cdlgT").textContent="¿Eliminar el pedido "+p.cliente+" · "+p.ref+"?";
  $("cdlgM").textContent=n?"Sus "+n+" tareas no se borran: quedan en el calendario, sin pedido. La lista de módulos del pedido se pierde.":"El pedido no tiene tareas.";
  $("cdlgOk").onclick=function(){var b=this;b.disabled=true;api("borrarPedido",{id:id}).then(function(){$("cdlg").close();if($("pdlg").open)$("pdlg").close();toast("Pedido eliminado")},function(er){$("cdlgM").textContent=er&&er.message?er.message:"No se pudo eliminar."}).then(function(){b.disabled=false})};
  $("cdlg").showModal()}
function datosPed(){return{cliente:$("pCli").value,ref:$("pRef").value.trim(),nota:$("pNota").value.trim(),idsp:$("pIdsp").value.trim()}}
function pedAccion(a,el){
  var p=pedPorId(S.pedAbierto),err=function(m){var e=$("pErr");if(e)e.textContent=m;else toast(m)},fail=function(er){err(er&&er.message?er.message:er&&er.code==="invalid_argument"?"No tenés permiso para modificar pedidos.":"No se pudo. Probá de nuevo.")};
  if(a==="cerrar"){$("pdlg").close();return}
  if(a==="guardar"){var d=datosPed();if(!d.cliente)return err("Elegí el cliente.");if(!d.ref)return err("Falta el pedido u OC.");
    var dup=pedMatch(d.cliente,d.ref);if(dup&&(!p||dup.id!==p.id))return err("Ya existe ese pedido: "+dup.cliente+" · "+dup.ref);
    el.disabled=true;var antes={};(S.pedidos||[]).forEach(function(x){antes[x.id]=1});
    api("pedido",{id:p?p.id:"",p:d}).then(function(){if(!p){var n=(S.pedidos||[]).filter(function(x){return!antes[x.id]})[0];S.pedAbierto=n?n.id:""}pintarPed();toast(p?"Pedido guardado":"Pedido creado con la tarea de Diseño")},fail).then(function(){el.disabled=false});return}
  if(a==="borrar"){confirmarBorrarPed(p.id);return}
  if(a==="tarea"){$("pdlg").close();openTask({tipo:"prod",cliente:p.cliente,ref:p.ref,pedido:p.id,desde:"",hasta:"",sector:""},true);return}
  if(a==="inst"){$("pdlg").close();var hoy=iso(new Date());openTask({tipo:"inst",cliente:p.cliente,ref:p.ref,pedido:p.id,desde:hoy,hasta:hoy},true);return}
  if(a==="buscar"){var box=$("pPdf");box.innerHTML='<p class="sub">Buscando en la carpeta del pedido…</p>';
    api("pdfs",{cliente:p.cliente,ref:p.ref}).then(function(r){var x=r.res||{};
      if(x.error){box.innerHTML='<p class="err">'+esc(x.error)+'</p>';return}
      if(!x.archivos.length){box.innerHTML='<p class="err">No hay PDF en '+esc(x.ruta)+'.</p>';return}
      S.pedCarpeta=x.carpeta;
      box.innerHTML='<p class="sub">'+esc(x.ruta)+'</p>'+x.archivos.map(function(f,i){return'<label class="chk" style="display:flex;gap:8px;align-items:center;margin:4px 0"><input type="radio" name="pPdfF" value="'+esc(f.id)+'" data-n="'+esc(f.nombre)+'"'+(i===0?' checked':'')+' style="width:auto"> '+esc(f.nombre)+' <span class="sub" style="margin:0">'+(f.tam/1048576).toFixed(1)+' MB · '+esc(f.fecha)+'</span></label>'}).join("")+'<div class="bar2"><button type="button" class="btn pri" data-pa="leer">Leer este PDF</button></div>'},function(er){box.innerHTML='<p class="err">'+esc(er&&er.message?er.message:"No se pudo buscar en el Drive.")+'</p>'});return}
  if(a==="leer"){var r=document.querySelector('input[name="pPdfF"]:checked');if(!r)return;var box2=$("pPdf"),fid=r.value,fn=r.dataset.n;
    box2.innerHTML='<p class="sub">Descargando y leyendo '+esc(fn)+'… (un PDF grande puede tardar un minuto)</p>';
    api("pdf",{id:fid}).then(function(x){var b=atob(x.res.b64),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return leerPdfPedido(u)})
      .then(function(res){S.pedPdf={id:fid,nombre:fn,carpeta:S.pedCarpeta,res:res};pintarPdf()},function(er){box2.innerHTML='<p class="err">'+esc(er&&er.message?er.message:"No se pudo leer el PDF.")+'</p>'});return}
  if(a==="aplicar"){var q=S.pedPdf,mods=[],pro=[];
    document.querySelectorAll("#pPdf input[data-mod]").forEach(function(c){if(c.checked)mods.push(q.res.modulos[+c.dataset.mod])});
    document.querySelectorAll("#pPdf input[data-sec]").forEach(function(c){if(c.checked)pro.push(c.dataset.sec)});
    el.disabled=true;api("aplicarPdf",{id:p.id,pdf:q.id,pdfnombre:q.nombre,carpeta:q.carpeta||"",modulos:mods,procesos:pro}).then(function(){S.pedPdf=null;pintarPed();toast(mods.length+" módulos cargados y tareas creadas para "+pro.length+" procesos (sin fecha)")},function(er){el.disabled=false;fail(er)});return}
}
function pintarPdf(){var q=S.pedPdf,box=$("pPdf");if(!q||!box)return;var r=q.res,p=pedPorId(S.pedAbierto),ya={};tareasPed(p).forEach(function(t){ya[t.sector]=1});
  var secs=sectores().filter(function(x){return x.id!=="diseno"});
  box.innerHTML='<p class="sub"><b>'+esc(q.nombre)+'</b> · '+r.modulos.length+' módulos en la Lista de Muebles'+(r.paginas?' (hoja '+r.paginas.join(", ")+')':'')+'.</p>'+
   (r.modulos.length?'<div class="bar2"><b>Módulos</b><button type="button" class="btn sm" data-pa="todosM">Todos</button><button type="button" class="btn sm" data-pa="soloM">Solo los M</button><button type="button" class="btn sm" data-pa="ningunoM">Ninguno</button></div><div class="lista-chk">'+r.modulos.map(function(m,i){return'<label><input type="checkbox" data-mod="'+i+'" checked> '+esc(m.m)+'</label>'}).join("")+'</div>':'<p class="err">No encontré la Lista de Muebles en este PDF.</p>')+
   '<div class="bar2"><b>Procesos</b> <span class="sub" style="margin:0">'+(r.procesos.encontrado?(r.procesos.ids.length?'Tomados del cuadro PROCESOS DEL PEDIDO. Revisalos.':'Encontré el cuadro PROCESOS DEL PEDIDO pero no pude leer qué está tildado: marcalos a mano.'):'El PDF no tiene el cuadro PROCESOS DEL PEDIDO: marcalos a mano.')+'</span></div>'+
   '<div class="lista-chk">'+secs.map(function(x){return'<label><input type="checkbox" data-sec="'+esc(x.id)+'"'+(r.procesos.ids.indexOf(x.id)>=0?' checked':'')+'> '+esc(x.nombre)+(ya[x.id]?' <span class="sub" style="margin:0">(ya tiene tarea)</span>':'')+'</label>'}).join("")+'</div>'+
   '<p class="sub">Al aplicar se guarda la lista de módulos en el pedido y se crea una tarea sin fecha por cada proceso tildado que todavía no tenga tarea.</p><div class="bar2"><button type="button" class="btn pri" data-pa="aplicar">Aplicar al pedido</button></div>';
}