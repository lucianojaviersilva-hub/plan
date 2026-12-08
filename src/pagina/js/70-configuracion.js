/* ---------- configuración ---------- */
function nmBox(v){return'<input class="in nm" list="dlGente" autocomplete="off" aria-label="Nombre" placeholder="Nombre" value="'+esc(v||"")+'">'}
function cRow(o){
  var fixed=o.fixed||"";
  return '<div class="crow" data-id="'+esc(o.id||"")+'" data-fixed="'+fixed+'">'+
    '<input class="in sn" autocomplete="off" aria-label="Sector" placeholder="Nombre del sector" value="'+esc(o.nombre||"")+'"'+(fixed?" disabled":"")+'>'+
    '<div class="names">'+nombres(o.resp).map(nmBox).join("")+nmBox("")+'</div>'+
    '<div class="ops">'+(fixed&&fixed!=="inst"?'':'<select class="in sg" aria-label="Galpón">'+[["","Sin galpón"],["1","Galpón 1"],["2","Galpón 2"]].map(function(x){return'<option value="'+x[0]+'"'+(String(o.g||"")===x[0]?" selected":"")+'>'+x[1]+'</option>'}).join("")+'</select>')+(fixed?'':'<button type="button" class="btn sm" data-op="up" aria-label="Subir sector">↑</button><button type="button" class="btn sm dan" data-op="rm" aria-label="Quitar sector">Quitar</button>')+'</div>'+(fixed==='terc'||fixed==='otras'?'':avRow(o))+'</div>';
}
/* a quién avisa el sector cuando alguien tilda: elegido a mano, o automático (encargados del galpón) */
function avRow(o){var sel=nombres(o.av).map(norm),us=(S.usuarios||[]).filter(function(u){return u.nombre});
  return'<div class="avisa"><span class="sub" style="margin:0">Avisos al tildar:</span> '+us.map(function(u){return'<button type="button" class="tog" data-op="av" data-n="'+esc(u.nombre)+'" aria-pressed="'+(sel.indexOf(norm(u.nombre))>=0)+'" style="--h:210">'+esc(u.nombre)+'</button>'}).join("")+
    ' <span class="sub av-auto" style="margin:0"></span></div>'}
function avAuto(row){var b=row.querySelectorAll('[data-op="av"][aria-pressed="true"]'),s=row.querySelector(".av-auto");if(!s)return;
  if(b.length){s.textContent="";return}var g=row.querySelector(".sg"),sid=row.dataset.fixed==="inst"?"inst":row.dataset.id;
  var n=avisaA(g?g.value:"",sid);s.textContent=n.length?"Automático: "+n.join(", ")+" (encargado del galpón)":"Nadie: elegí a quién avisar o asigná el galpón"}
function avSel(row){return[].map.call(row.querySelectorAll('[data-op="av"][aria-pressed="true"]'),function(b){return b.dataset.n}).join(", ")}
function swatches(sel){return PAL.map(function(h){return'<button type="button" class="sw" data-c="'+h+'" aria-pressed="'+(h===sel)+'" aria-label="Color '+(PAL.indexOf(h)+1)+'" style="--c:'+h+'"></button>'}).join("")}
function clRow(o){return'<div class="clrow" data-c="'+esc(o.c)+'"><button type="button" class="sw" data-op="pal" aria-label="Cambiar color" style="--c:'+esc(o.c)+'"></button>'+
  '<input class="in cn" autocomplete="off" aria-label="Cliente" placeholder="Nombre del cliente" value="'+esc(o.nombre||"")+'">'+
  '<button type="button" class="btn sm dan" data-op="rmc">Quitar</button><div class="togs pal" hidden>'+swatches(o.c)+'</div></div>'}
function codNuevo(){var a="abcdefghjkmnpqrstuvwxyz23456789",c="";for(var i=0;i<6;i++)c+=a.charAt(Math.floor(Math.random()*a.length));return c}
function uRow(o){var sel=function(v,ops){return ops.map(function(x){return'<option value="'+esc(x[0])+'"'+(String(v||"")===x[0]?" selected":"")+'>'+esc(x[1])+'</option>'}).join("")};
  return'<div class="urow"><input class="in un" autocomplete="off" aria-label="Nombre" placeholder="Nombre" value="'+esc(o.nombre||"")+'">'+
  '<select class="in ur" aria-label="Rol">'+sel(o.rol||"lector",[["admin","Administra"],["editor","Edita todo"],["encargado","Encargado: carga y marca"],["marcador","Ve y marca terminado"],["lector","Solo ve"]])+'</select>'+
  '<select class="in ug" aria-label="Galpón">'+sel(o.galpon,[["","Sin galpón asignado"],["1","Galpón 1"],["2","Galpón 2"]])+'</select>'+
  '<select class="in us" aria-label="Sector">'+sel(o.sector,[["","Sin sector asignado"],["inst","Instalación"]].concat(sectores().map(function(x){return[x.id,x.nombre]})))+'</select>'+
  '<input class="in um" type="email" autocomplete="off" autocapitalize="off" aria-label="Mail" placeholder="Mail (para invitaciones)" value="'+esc(o.mail||"")+'">'+
  '<label class="uva" title="Ve tu agenda completa de reuniones y puede agendar"><input type="checkbox" class="uv"'+(o.veagenda==="SI"?" checked":"")+'> Ve tu agenda</label>'+
  '<input class="in uc" autocomplete="off" autocapitalize="off" aria-label="Clave" placeholder="Clave" value="'+esc(o.codigo||"")+'">'+
  '<button type="button" class="btn sm" data-op="cod">Generar clave</button><button type="button" class="btn sm dan" data-op="rmu">Quitar</button>'+
  '<input class="in lk" readonly aria-label="Link de acceso" value="'+esc(S.url+"?u="+(o.codigo||""))+'"></div>'}
function ciRow(o){return'<div class="frow"><input class="in ci-n" autocomplete="off" aria-label="Nombre del cierre" placeholder="Vacaciones" value="'+esc(o.nombre||"")+'">'+
  '<input class="in ci-d" type="date" aria-label="Desde" value="'+esc(o.desde||"")+'"><input class="in ci-h" type="date" aria-label="Hasta" value="'+esc(o.hasta||"")+'">'+
  '<button type="button" class="btn sm dan" data-op="rmci">Eliminar</button></div>'}
function fRow(v,locked){return'<div class="frow"><input class="in fd" type="date" aria-label="Fecha del feriado" value="'+esc(v||"")+'"'+(locked?" disabled":"")+'>'+
  (locked?'<button type="button" class="btn sm" data-op="ed">Modificar</button>':'')+'<button type="button" class="btn sm dan" data-op="rmf">Eliminar</button></div>'}
$("bCfg").addEventListener("click",function(){
  $("cRows").innerHTML=cRow({fixed:"inst",nombre:"Instalación",resp:instDef(),g:gInst(),av:(S.cfg&&S.cfg.avisarInst)||""})+cRow({fixed:"terc",nombre:"Instalación tercerizada",resp:tercDef()})+sectores().map(cRow).join("")+cRow({fixed:"otras",nombre:"Otras personas",resp:otras().join(", ")});
  $("cUsr").innerHTML=S.usuarios.map(uRow).join("");
  $("cCli").innerHTML=S.clis.map(clRow).join("")||'<div class="sub">No hay clientes cargados.</div>';
  $("cCie").innerHTML=cierres().map(ciRow).join("")||'<div class="sub">No hay cierres cargados.</div>';
  $("cFer").innerHTML=ferRaw().map(function(k){return fRow(k,true)}).join("")||'<div class="sub">No hay feriados cargados.</div>';
  $("dlGente").innerHTML=PL.map(function(n){return'<option value="'+esc(n)+'">'}).join("");
  [].forEach.call($("cRows").children,avAuto);$("cSab").checked=sab();$("cErr").textContent="";$("cfg").showModal();
});
$("cRows").addEventListener("input",function(e){if(!e.target.classList.contains("nm"))return;var box=e.target.parentNode,last=box.lastElementChild;if(last.value.trim())box.insertAdjacentHTML("beforeend",nmBox(""))});
$("cRows").addEventListener("focusout",function(e){if(!e.target.classList.contains("nm"))return;var box=e.target.parentNode;
  Array.prototype.slice.call(box.children).forEach(function(i){if(!i.value.trim()&&i!==box.lastElementChild)box.removeChild(i)})});
$("cRows").addEventListener("change",function(e){if(e.target.classList.contains("sg"))avAuto(e.target.closest(".crow"))});
$("cRows").addEventListener("click",function(e){var b=e.target.closest("[data-op]");if(!b)return;var row=b.closest(".crow");
  if(b.dataset.op==="av"){b.setAttribute("aria-pressed",String(b.getAttribute("aria-pressed")!=="true"));avAuto(row);return}
  if(b.dataset.op==="rm")row.parentNode.removeChild(row);
  else if(b.dataset.op==="up"){var p=row.previousElementSibling;if(p&&!p.dataset.fixed)row.parentNode.insertBefore(row,p)}});
$("cAddS").addEventListener("click",function(){var rows=$("cRows"),last=rows.lastElementChild;last.insertAdjacentHTML("beforebegin",cRow({}));last.previousElementSibling.querySelector(".sn").focus()});
$("cAddF").addEventListener("click",function(){var c=$("cFer");if(!c.querySelector(".frow"))c.innerHTML="";c.insertAdjacentHTML("beforeend",fRow("",false));c.lastElementChild.querySelector(".fd").focus()});
$("cFer").addEventListener("click",function(e){var b=e.target.closest("[data-op]");if(!b)return;var row=b.closest(".frow");
  if(b.dataset.op==="rmf")row.parentNode.removeChild(row);else{row.querySelector(".fd").disabled=false;b.hidden=true;row.querySelector(".fd").focus()}});
$("cAddC").addEventListener("click",function(){var c=$("cCli");if(!c.querySelector(".clrow"))c.innerHTML="";
  var used={};Array.prototype.slice.call(c.querySelectorAll(".clrow")).forEach(function(r){used[r.dataset.c]=1});
  var h=PAL.filter(function(x){return!used[x]})[0];if(h==null)h=PAL[c.querySelectorAll(".clrow").length%PAL.length];
  c.insertAdjacentHTML("beforeend",clRow({c:h,nombre:""}));c.lastElementChild.querySelector(".cn").focus()});
$("cCli").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var row=b.closest(".clrow"),pal=row.querySelector(".pal");
  if(b.dataset.op==="rmc")row.parentNode.removeChild(row);
  else if(b.dataset.op==="pal")pal.hidden=!pal.hidden;
  else if(b.dataset.c){row.dataset.c=b.dataset.c;row.querySelector('[data-op="pal"]').style.setProperty("--c",b.dataset.c);pal.innerHTML=swatches(b.dataset.c);pal.hidden=true}});
$("cAddCi").addEventListener("click",function(){var c=$("cCie");if(!c.querySelector(".frow"))c.innerHTML="";c.insertAdjacentHTML("beforeend",ciRow({}));c.lastElementChild.querySelector(".ci-n").focus()});
$("cCie").addEventListener("click",function(e){var b=e.target.closest('[data-op="rmci"]');if(b){var r=b.closest(".frow");r.parentNode.removeChild(r)}});
$("cAddU").addEventListener("click",function(){$("cUsr").insertAdjacentHTML("beforeend",uRow({codigo:codNuevo(),rol:"lector"}));$("cUsr").lastElementChild.querySelector(".un").focus()});
$("cUsr").addEventListener("input",function(e){if(e.target.classList.contains("uc"))e.target.closest(".urow").querySelector(".lk").value=S.url+"?u="+e.target.value.trim()});
$("cUsr").addEventListener("click",function(e){var b=e.target.closest("[data-op]"),k=e.target.closest(".lk");if(k){k.select();return}if(!b)return;var r=b.closest(".urow");
  if(b.dataset.op==="rmu")r.parentNode.removeChild(r);else{var c=codNuevo();r.querySelector(".uc").value=c;r.querySelector(".lk").value=S.url+"?u="+c}});
$("cCan").addEventListener("click",function(){$("cfg").close()});
$("cfgF").addEventListener("submit",function(e){
  e.preventDefault();if(!S.ready)return;
  var secs=[],used={},inst="",terc="",otr=[],galI="",avI="";
  Array.prototype.slice.call($("cRows").children).forEach(function(row){
    var ns=uniq(Array.prototype.slice.call(row.querySelectorAll(".nm")).map(function(i){return i.value.trim()}));
    if(row.dataset.fixed==="inst"){inst=ns.join(", ");galI=row.querySelector(".sg").value;avI=avSel(row);return}
    if(row.dataset.fixed==="terc"){terc=ns.join(", ");return}
    if(row.dataset.fixed==="otras"){otr=ns;return}
    var nombre=row.querySelector(".sn").value.trim();if(!nombre)return;
    var id=row.dataset.id||slug(nombre),base=id,i=2;while(used[id]){id=base+"-"+i;i++}used[id]=1;
    secs.push({id:id,nombre:nombre,resp:ns.join(", "),g:row.querySelector(".sg").value,av:avSel(row)});
  });
  if(!secs.length){$("cErr").textContent="Dejá al menos un sector con nombre.";return}
  var fer=uniq(Array.prototype.slice.call($("cFer").querySelectorAll(".fd")).map(function(i){return i.value}).filter(function(v){return/^\d{4}-\d{2}-\d{2}$/.test(v)})).sort();
  var cie=[],badC=false;Array.prototype.slice.call($("cCie").querySelectorAll(".frow")).forEach(function(r){var d=r.querySelector(".ci-d").value,h=r.querySelector(".ci-h").value,n=r.querySelector(".ci-n").value.trim();
    if(!d&&!h&&!n)return;if(!d||!h||h<d){badC=true;return}cie.push({nombre:n||"Cerrado",desde:d,hasta:h})});
  if(badC){$("cErr").textContent="Revisá las fechas de los cierres: falta alguna o el final es anterior al inicio.";return}
  var cl={},ws=[];
  Array.prototype.slice.call($("cCli").querySelectorAll(".clrow")).forEach(function(r){var n=r.querySelector(".cn").value.trim();if(n&&!cl[slug(n)])cl[slug(n)]={nombre:n,c:r.dataset.c}});
  var cls=Object.keys(cl).map(function(k){return{id:k,nombre:cl[k].nombre,c:cl[k].c}});
  var usr=[],cods={},badU="",adm=false,mio="";
  Array.prototype.slice.call($("cUsr").querySelectorAll(".urow")).forEach(function(r){var n=r.querySelector(".un").value.trim(),c=r.querySelector(".uc").value.trim(),rol=r.querySelector(".ur").value;
    if(!n){badU=badU||"Hay un usuario sin nombre.";return}
    if(!/^[A-Za-z0-9_-]{6,40}$/.test(c)){badU=badU||"La clave de "+n+" tiene que tener al menos 6 letras o números, sin espacios ni acentos.";return}
    if(cods[c.toLowerCase()]){badU=badU||"Dos usuarios tienen la misma clave.";return}cods[c.toLowerCase()]=1;if(rol==="admin")adm=true;
    if(S.user&&n===S.user.nombre)mio=c;var ml=r.querySelector(".um").value.trim();if(ml&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ml)&&!badU)badU="El mail de "+n+" no parece válido.";
    usr.push({nombre:n,codigo:c,rol:rol,galpon:r.querySelector(".ug").value,sector:r.querySelector(".us").value,mail:ml,veagenda:r.querySelector(".uv").checked?"SI":""})});
  if(!badU&&!adm)badU="Tiene que quedar al menos un usuario que administre.";
  if(!badU&&!mio)badU="No podés quitarte ni cambiarte el nombre a vos mismo desde acá.";
  if(badU){tabCfg("Usuarios");$("cErr").textContent=badU;return}
  api("config",{sectores:secs,instaladores:inst,terceros:terc,personas:otr,feriados:fer,cierres:cie,galponInst:galI,avisarInst:avI,sabados:$("cSab").checked?"1":"",clientes:cls,usuarios:usr,mio:mio}).then(function(){CODE=mio;try{localStorage.setItem("pl-cod",CODE)}catch(e){}$("cfg").close();toast("Configuración guardada")},
    function(er){$("cErr").textContent=(er&&er.message)||"No se pudo guardar. Probá de nuevo."});
});

var TABC="Clientes";
function tabCfg(k){TABC=k;Array.prototype.slice.call($("cfgF").querySelectorAll(".tabp")).forEach(function(x){x.hidden=x.dataset.tab!==k});
  Array.prototype.slice.call($("cTabs").children).forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.t===k))})}
(function(){var f=$("cfgF"),map={"Clientes":"Clientes","Sectores y personas":"Sectores","Días de trabajo":"Calendario","Cierres y vacaciones":"Calendario","Feriados":"Calendario","Usuarios":"Usuarios"},secs={},orden=[],cur=null;
  Array.prototype.slice.call(f.children).forEach(function(el){
    if(el.tagName==="H3"){var k=map[el.textContent.trim()]||el.textContent.trim();if(!secs[k]){secs[k]=document.createElement("div");secs[k].className="tabp";secs[k].dataset.tab=k;f.insertBefore(secs[k],el);orden.push(k)}cur=secs[k];if(k!=="Calendario")el.hidden=true}
    if(cur&&el.tagName!=="DATALIST"&&el.className!=="foot")cur.appendChild(el)});
  var bar=document.createElement("div");bar.className="seg";bar.id="cTabs";bar.style.marginBottom="12px";
  bar.innerHTML=orden.map(function(k){return'<button type="button" data-t="'+k+'">'+k+'</button>'}).join("");
  f.insertBefore(bar,f.children[1]);bar.addEventListener("click",function(e){var b=e.target.closest("[data-t]");if(b)tabCfg(b.dataset.t)});tabCfg(TABC)})();
