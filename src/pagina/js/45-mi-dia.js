/* ---------- Mi día: reuniones (Google Calendar), tareas propias y producción asignada ---------- */
var DSEM=["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
function veAgenda(){var u=S.user;return!!u&&(u.rol==="admin"||u.veagenda==="SI"||u.veagenda===true)}
function diasMi(){var a=S.anchor||new Date(),r=[];for(var i=0;i<7;i++)r.push(addD(a,i));return r}
function misDe(k){return(S.mis||[]).filter(function(t){return t.fecha===k}).sort(function(a,b){return(a.hecha?1:0)-(b.hecha?1:0)})}
function prodMia(k){var n=norm(S.user&&S.user.nombre);return(S.tareas||[]).filter(function(t){return t.desde&&on(k,t)&&nombres(t.quien).some(function(x){return norm(x)===n})})}
/* la agenda se pide aparte y se guarda 2 minutos; no viaja con cada recarga */
function cargarAgenda(a,b,forzar){var k=a+"|"+b;S.ag=S.ag||{};
  if(!forzar&&S.ag.k===k&&(S.ag.cargando||Date.now()-S.ag.t<120000))return;
  S.ag.k=k;S.ag.cargando=true;S.ag.err="";
  api("agenda",{desde:a,hasta:b}).then(function(r){if(S.ag.k!==k)return;S.ag.cargando=false;S.ag.t=Date.now();S.ag.ev=r.res.eventos||[];S.ag.sinMail=!!r.res.sinMail;if(S.view==="mi")renderMi()},
    function(e){if(S.ag.k!==k)return;S.ag.cargando=false;S.ag.t=Date.now();S.ag.ev=[];S.ag.err=e&&e.message||"No se pudo leer el calendario.";if(S.view==="mi")renderMi()})}
function evDe(k){return((S.ag&&S.ag.ev)||[]).filter(function(e){return e.inicio.slice(0,10)<=k&&k<=e.fin.slice(0,10)&&!(e.todoDia&&e.fin.slice(0,10)===k&&e.inicio.slice(0,10)!==k)})}
function renderMi(){
  var g=$("grid"),ds=diasMi(),a=iso(ds[0]),b=iso(ds[6]),hoy=iso(new Date());g.classList.remove("uno");g.style.gridTemplateColumns="minmax(0,1fr)";
  $("period").textContent="Mi día · "+(S.user?S.user.nombre:"")+" · "+dm(ds[0])+" al "+dm(ds[6])+"/"+ds[6].getFullYear();
  if(S.ready&&S.user)cargarAgenda(a,b,false);
  var atr=(S.mis||[]).filter(function(t){return!t.hecha&&t.fecha<hoy}).sort(function(x,y){return x.fecha<y.fecha?-1:1});
  var h='<div class="mi-top"><form id="miAdd" class="mi-add"><input id="miTx" class="in" autocomplete="off" placeholder="Nueva tarea propia… (Enter para agregar)" aria-label="Nueva tarea propia" maxlength="300">'+
    '<input id="miF" type="date" class="in" aria-label="Fecha" value="'+esc(a<hoy&&hoy<=b?hoy:a)+'"><button class="btn pri" type="submit">Agregar</button></form>'+
    (veAgenda()?'<button type="button" class="btn" data-mi="reunion">+ Agendar reunión</button>':'')+'</div>';
  var ag=S.ag||{};
  if(ag.err)h+='<p class="mi-msg">⚠ '+esc(ag.err)+'</p>';else if(ag.sinMail)h+='<p class="mi-msg">Para ver tus reuniones, pedile a quien administra que cargue tu mail en Configuración → Usuarios.</p>';
  if(atr.length)h+='<section class="mi-dia mi-atr"><h3>Pendientes de días anteriores</h3>'+atr.map(function(t){return miItem(t,true)}).join("")+'</section>';
  h+='<div class="mi-grid">'+ds.map(function(d){var k=iso(d),ev=evDe(k),ms=misDe(k),ps=prodMia(k);
    return'<section class="mi-dia'+(k===hoy?' hoy':'')+(habil(d)?'':' fer')+'"><h3>'+DSEM[d.getDay()]+' <span>'+dm(d)+(k===hoy?' · hoy':'')+'</span></h3>'+
      (ev.length?'<div class="mi-sub">Reuniones</div>'+ev.map(evItem).join(""):(ag.cargando&&!ag.ev?'<div class="mi-vac">Leyendo calendario…</div>':''))+
      (ms.length?'<div class="mi-sub">Mis tareas</div>'+ms.map(function(t){return miItem(t,false)}).join(""):'')+
      (ps.length?'<div class="mi-sub">Producción</div>'+ps.map(prodItem).join(""):'')+
      (!ev.length&&!ms.length&&!ps.length&&!(ag.cargando&&!ag.ev)?'<div class="mi-vac">Nada cargado</div>':'')+'</section>'}).join("")+'</div>';
  g.innerHTML=h;
  $("note").textContent="Tus reuniones salen de Google Calendar; las tareas propias solo las ves vos. Para editar o cancelar una reunión, hacelo desde Google Calendar.";
}
function evItem(e){var hr=e.todoDia?"Todo el día":e.inicio.slice(11)+"–"+e.fin.slice(11);
  return'<div class="mi-it ev"><span class="mi-hr">'+esc(hr)+'</span><span><b>'+esc(e.titulo||"(sin título)")+'</b>'+(e.lugar?' · '+esc(e.lugar):'')+(e.invitados&&e.invitados.length?'<br><small>'+esc(e.invitados.join(", "))+'</small>':'')+'</span></div>'}
function miItem(t,conFecha){return'<div class="mi-it'+(t.hecha?' ok':'')+'"><span class="hx'+(t.hecha?' on':'')+'" data-mt="'+esc(t.id)+'" role="checkbox" aria-checked="'+(!!t.hecha)+'" aria-label="Terminada"></span><span class="mi-tx">'+(conFecha?'<small>'+esc(dmy(t.fecha))+'</small> ':'')+esc(t.texto)+'</span>'+
  (conFecha?'<button type="button" class="btn sm" data-mhoy="'+esc(t.id)+'" title="Pasar a hoy">→ hoy</button>':'')+'<button type="button" class="mi-x" data-mx="'+esc(t.id)+'" aria-label="Borrar tarea">✕</button></div>'}
function prodItem(t){var pm=puedeMarcar(t);return'<div class="mi-it'+(t.hecho?' ok':'')+'">'+(pm?'<span class="hx'+(t.hecho?' on':'')+'" data-hecho="'+esc(t.id)+'" role="checkbox" aria-checked="'+(!!t.hecho)+'" aria-label="Tarea terminada"></span>':'')+
  '<span class="mi-tx" data-id="'+esc(t.id)+'" style="cursor:pointer">'+esc(t.tipo==="inst"?"Instalación":secNombre(t.sector))+' · '+esc(t.trabajo)+(atrasada(t)?' <span class="st lt">Atrasada</span>':'')+'</span></div>'}
function miGuardar(t,campos,rev){api("mitarea",Object.assign({id:t.id,liviano:true},campos)).then(function(){},function(e){rev();renderMi();toast(e&&e.message?e.message:"No se pudo guardar la tarea.")})}
$("grid").addEventListener("submit",function(e){if(e.target.id!=="miAdd")return;e.preventDefault();var tx=$("miTx").value.trim(),f=$("miF").value;if(!tx||!f)return;
  var t={id:"",fecha:f,texto:tx,hecha:false};S.mis=(S.mis||[]).concat([t]);$("miTx").value="";renderMi();$("miTx").focus();
  api("mitarea",{fecha:f,texto:tx}).then(function(){},function(e){S.mis=S.mis.filter(function(x){return x!==t});renderMi();toast(e&&e.message?e.message:"No se pudo agregar.")})},true);
$("grid").addEventListener("click",function(e){if(S.view!=="mi")return;
  var b=e.target.closest("[data-mt],[data-mx],[data-mhoy],[data-mi],.mi-tx[data-id]");if(!b)return;e.stopPropagation();
  if(b.dataset.mi==="reunion"){abrirReunion();return}
  if(b.dataset.id){var tp=(S.tareas||[]).filter(function(x){return x.id===b.dataset.id})[0];if(tp)openTask(tp,false);return}
  var id=b.dataset.mt||b.dataset.mx||b.dataset.mhoy,t=(S.mis||[]).filter(function(x){return x.id===id})[0];if(!t||!t.id){toast("Esperá un segundo, se está guardando.");return}
  if(b.dataset.mt){var pv=t.hecha;t.hecha=!pv;renderMi();miGuardar(t,{hecha:t.hecha},function(){t.hecha=pv})}
  else if(b.dataset.mhoy){var pf=t.fecha;t.fecha=iso(new Date());renderMi();miGuardar(t,{fecha:t.fecha},function(){t.fecha=pf})}
  else{var ls=S.mis,i=ls.indexOf(t);ls.splice(i,1);renderMi();api("borrarMitarea",{id:id,liviano:true}).then(function(){},function(){ls.splice(i,0,t);renderMi();toast("No se pudo borrar.")})}},true);
/* ---------- agendar reunión ---------- */
function abrirReunion(){var ds=diasMi(),hoy=iso(new Date()),f=iso(ds[0])<hoy?hoy:iso(ds[0]),yo=norm(S.user.nombre);
  var gs=(S.gente||[]).filter(function(x){return norm(x.nombre)!==yo}).sort(function(a,b){return a.nombre.localeCompare(b.nombre,"es")});
  $("rdlgB").innerHTML='<h2>Agendar reunión</h2><p class="sub">Se crea en tu Google Calendar y les llega la invitación por mail a los invitados.</p>'+
   '<div class="f"><label for="rT">Título</label><input id="rT" class="in" maxlength="200" autocomplete="off" placeholder="Ej.: Reunión de encargados"></div>'+
   '<div class="row3"><div class="f"><label for="rF">Fecha</label><input id="rF" type="date" class="in" value="'+f+'"></div><div class="f"><label for="rH">Hora</label><input id="rH" type="time" class="in" value="09:00" step="900"></div>'+
   '<div class="f"><label for="rD">Duración</label><select id="rD" class="in"><option value="30">30 min</option><option value="60" selected>1 hora</option><option value="90">1 h 30</option><option value="120">2 horas</option><option value="180">3 horas</option></select></div></div>'+
   '<div class="f"><span class="lbl">Invitados</span><div class="togs">'+gs.map(function(x){return'<button type="button" class="tog" style="--h:210" data-ri="'+esc(x.nombre)+'" aria-pressed="false"'+(x.conMail?'':' disabled title="Sin mail cargado: no le puede llegar la invitación"')+'>'+esc(x.nombre)+(x.conMail?'':' (sin mail)')+'</button>'}).join("")+'</div></div>'+
   '<div class="f"><label for="rN">Nota (opcional)</label><textarea id="rN" class="in" rows="2" maxlength="2000"></textarea></div><p class="err" id="rE"></p>'+
   '<div class="acts"><button type="button" class="btn" data-rc="1">Cancelar</button><button type="button" class="btn pri" data-rg="1">Agendar e invitar</button></div>';
  $("rdlg").showModal();$("rT").focus()}
$("rdlg").addEventListener("click",function(e){var b=e.target.closest("[data-ri],[data-rc],[data-rg]");if(!b||b.disabled)return;
  if(b.dataset.ri){b.setAttribute("aria-pressed",String(b.getAttribute("aria-pressed")!=="true"));return}
  if(b.dataset.rc){$("rdlg").close();return}
  var d={titulo:$("rT").value.trim(),fecha:$("rF").value,hora:$("rH").value,dur:+$("rD").value,nota:$("rN").value.trim(),
    invitados:[].map.call($("rdlg").querySelectorAll('[data-ri][aria-pressed="true"]'),function(x){return x.dataset.ri})};
  if(!d.titulo){$("rE").textContent="Poné un título.";return}if(!d.fecha||!d.hora){$("rE").textContent="Falta fecha u hora.";return}
  b.disabled=true;b.textContent="Agendando…";
  api("reunion",d).then(function(r){$("rdlg").close();toast("Reunión agendada"+(d.invitados.length?" e invitaciones enviadas":""));S.ag&&(S.ag.t=0);if(S.view==="mi")renderMi()},
    function(e){b.disabled=false;b.textContent="Agendar e invitar";$("rE").textContent=e&&e.message?e.message:"No se pudo agendar."})});
