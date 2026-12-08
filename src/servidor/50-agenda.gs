/* ---------- Mi día: tareas propias y reuniones (Google Calendar del dueño de la app) ---------- */
/* Las tareas propias son privadas: cada usuario ve solo las suyas */
function misTareas_(u){var lim=hoyMenos_(7);
  return leer_('MisTareas').filter(function(t){return String(t.usuario).toLowerCase()===String(u.nombre).toLowerCase()&&(!si_(t.hecha)||String(t.fecha)>=lim)})
    .map(function(t){return{id:t.id,fecha:t.fecha,texto:t.texto,hecha:si_(t.hecha)}})}
function hoyMenos_(n){var d=new Date();d.setDate(d.getDate()-n);return Utilities.formatDate(d,TZ_,'yyyy-MM-dd')}
function guardarMiTarea_(u,d){var sh=hoja_('MisTareas'),id=String(d.id||''),prev=id?filaDe_(sh,'MisTareas',id):null;
  if(prev&&String(prev.usuario).toLowerCase()!==String(u.nombre).toLowerCase())throw new Error('permiso');
  var tx=String(d.texto!=null?d.texto:(prev?prev.texto:'')).trim().slice(0,300);if(!tx)throw new Error('Escribí la tarea.');
  var f=String(d.fecha!=null?d.fecha:(prev?prev.fecha:''));if(!/^\d{4}-\d\d-\d\d$/.test(f))throw new Error('Falta la fecha.');
  var o={id:prev?prev.id:Utilities.getUuid().replace(/-/g,'').slice(0,10),usuario:u.nombre,fecha:f,texto:tx,
    hecha:(d.hecha!=null?!!d.hecha:prev&&si_(prev.hecha))?'SI':'',creada:prev?prev.creada:ahora_()};
  escribirFila_(sh,'MisTareas',prev?prev._row:0,o)}
function borrarMiTarea_(u,d){var sh=hoja_('MisTareas'),p=filaDe_(sh,'MisTareas',String(d.id||''));if(!p)return;
  if(String(p.usuario).toLowerCase()!==String(u.nombre).toLowerCase())throw new Error('permiso');sh.deleteRow(p._row)}

/* ¿ve la agenda completa del dueño? el administrador y quien tenga "ve agenda" (p. ej. la socia) */
function veAgenda_(u){return u.rol==='admin'||si_(u.veagenda)}
function mailsUsuarios_(){var m={};leer_('Usuarios').forEach(function(x){var e=String(x.mail||'').trim().toLowerCase();if(e)m[e]=x.nombre});return m}
/* reuniones entre dos fechas: todas para quien ve la agenda; para el resto, solo aquellas a las que está invitado */
function agenda_(u,d){var tz=TZ_,de=String(d.desde||''),ha=String(d.hasta||'');
  if(!/^\d{4}-\d\d-\d\d$/.test(de)||!/^\d{4}-\d\d-\d\d$/.test(ha))throw new Error('Fechas inválidas.');
  var a=Utilities.parseDate(de+' 00:00',tz,'yyyy-MM-dd HH:mm'),b=Utilities.parseDate(ha+' 23:59',tz,'yyyy-MM-dd HH:mm');
  if(b-a>45*864e5)throw new Error('Rango demasiado largo.');
  var todo=veAgenda_(u),yo=String(u.mail||'').trim().toLowerCase(),nom=mailsUsuarios_(),f=function(x){return Utilities.formatDate(x,tz,'yyyy-MM-dd HH:mm')};
  if(!todo&&!yo)return{eventos:[],sinMail:true};
  var cal=CalendarApp.getDefaultCalendar(),dueno=String(cal.getId()||'').toLowerCase();
  var ev=cal.getEvents(a,b).map(function(e){
    var gs=e.getGuestList().map(function(g){return String(g.getEmail()).toLowerCase()});
    /* se muestran por nombre los invitados que son usuarios de la app; los de afuera, solo cuántos son */
    var int=[],ext=0;
    gs.forEach(function(m){if(m===dueno)return;if(nom[m])int.push(nom[m]);else ext++});
    if(todo&&ext)int.push(ext===1?'1 externo':ext+' externos');
    var st='';try{st=String(e.getMyStatus()||'')}catch(x){}
    return{id:e.getId(),titulo:e.getTitle(),inicio:f(e.getStartTime()),fin:f(e.getEndTime()),todoDia:e.isAllDayEvent(),lugar:e.getLocation()||'',invitados:int,gs:gs,estado:st}})
    .filter(function(e){return e.estado!=='NO'&&(todo||e.gs.indexOf(yo)>=0)});/* las que rechazaste no se muestran */
  ev.forEach(function(e){delete e.gs});
  return{eventos:ev,todo:todo}}
/* agenda una reunión en el calendario del dueño e invita por mail a los usuarios elegidos */
function reunion_(u,d){if(!veAgenda_(u))throw new Error('permiso');
  var tz=TZ_,t=String(d.titulo||'').trim().slice(0,200);if(!t)throw new Error('Poné un título.');
  if(!/^\d{4}-\d\d-\d\d$/.test(String(d.fecha||''))||!/^\d\d:\d\d$/.test(String(d.hora||'')))throw new Error('Falta fecha u hora.');
  var ini=Utilities.parseDate(d.fecha+' '+d.hora,tz,'yyyy-MM-dd HH:mm'),dur=Math.max(15,Math.min(480,+d.dur||60)),fin=new Date(ini.getTime()+dur*6e4);
  var us={};leer_('Usuarios').forEach(function(x){us[String(x.nombre).toLowerCase()]=x});
  var mails=[],sin=[];(d.invitados||[]).forEach(function(n){var x=us[String(n).toLowerCase()];var m=x&&String(x.mail||'').trim();if(m)mails.push(m);else sin.push(n)});
  var e=CalendarApp.getDefaultCalendar().createEvent(t,ini,fin,{description:String(d.nota||'').slice(0,2000),guests:mails.join(','),sendInvites:true});
  log_(u,'reunión',{},t+' · '+d.fecha+' '+d.hora+' · '+((d.invitados||[]).join(', ')||'sin invitados'));
  return{id:e.getId(),sinMail:sin}}
