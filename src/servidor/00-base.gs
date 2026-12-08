/* Planificación SILMAD - servidor. Los datos viven en las hojas de esta planilla. */
var TABS={Tareas:['id','tipo','cliente','referencia','sector','quien','desde','hasta','confirmada','tercerizada','nota','hecha','modulos','pedido','terminada_el','terminada_por'],
  Historial:['fecha','usuario','accion','tarea','pedido','cliente','referencia','detalle'],
  Avisos:['id','para','de','fecha','texto','pedido','leido'],
  Pedidos:['id','cliente','referencia','nota','carpeta','pdf','pdfnombre','modulos','procesos','creado','idsp'],
  Clientes:['id','nombre','color'],Sectores:['id','nombre','personas','galpon','avisar'],Config:['clave','valor'],
  Feriados:['fecha'],Cierres:['nombre','desde','hasta'],Usuarios:['nombre','codigo','rol','galpon','sector','mail','veagenda'],
  MisTareas:['id','usuario','fecha','texto','hecha','creada']};
var SEED={"Clientes":[],"Sectores":[{"id":"diseno","nombre":"Diseño","personas":"","galpon":"1"},{"id":"corte","nombre":"Corte","personas":"","galpon":"1"},{"id":"filos","nombre":"Filos","personas":"","galpon":"1"},{"id":"cnc1","nombre":"CNC1","personas":"","galpon":"1"},{"id":"cnc2","nombre":"CNC2","personas":"","galpon":"1"},{"id":"lijado","nombre":"Lijado","personas":"","galpon":"1"},{"id":"pintura","nombre":"Pintura","personas":"","galpon":"1"},{"id":"regruesos-y-perchas","nombre":"Regruesos y perchas","personas":"","galpon":"1"},{"id":"madera-maciza","nombre":"Madera maciza","personas":"","galpon":"1"},{"id":"armado","nombre":"Armado","personas":"","galpon":"2"},{"id":"cc","nombre":"CC","personas":"","galpon":"2"},{"id":"enchapados","nombre":"Enchapados","personas":"","galpon":"1"}],"Config":[{"clave":"galpon_instalacion","valor":"1"}],"Feriados":[{"fecha":"2026-11-09"},{"fecha":"2026-11-23"},{"fecha":"2026-12-07"},{"fecha":"2026-12-08"},{"fecha":"2026-12-25"},{"fecha":"2027-01-01"},{"fecha":"2027-02-08"},{"fecha":"2027-02-09"},{"fecha":"2027-03-24"},{"fecha":"2027-03-26"},{"fecha":"2027-04-02"},{"fecha":"2027-05-01"},{"fecha":"2027-05-25"},{"fecha":"2027-06-21"},{"fecha":"2027-07-09"},{"fecha":"2027-08-16"},{"fecha":"2027-10-11"},{"fecha":"2027-11-20"},{"fecha":"2027-12-08"},{"fecha":"2027-12-25"}],"Cierres":[]};
var PLANILLA='1YW9cMRJ2_MkRXAginqHhwIazTWZkeR3CNOdVhiqGEJI',SS_=null;
function ss_(){return SS_||(SS_=SpreadsheetApp.openById(PLANILLA))}
/* hora de Argentina para todo lo que genera la app (la planilla puede estar configurada en otra zona) */
var TZ_='America/Argentina/Buenos_Aires';
function txt_(v){if(v instanceof Date)return Utilities.formatDate(v,ss_().getSpreadsheetTimeZone(),'yyyy-MM-dd');return v==null?'':String(v).trim()}
function si_(v){return String(v||'').toUpperCase()==='SI'}
/* las hojas chicas (usuarios, config, sectores…) se leen una sola vez por pedido al servidor */
var MEMO_={},CHICAS_={Usuarios:1,Config:1,Sectores:1,Clientes:1,Feriados:1,Cierres:1};
function leer_(tab){if(CHICAS_[tab]){if(!MEMO_[tab])MEMO_[tab]=leerHoja_(tab);return MEMO_[tab].map(function(o){var c={};for(var k in o)c[k]=o[k];return c})}return leerHoja_(tab)}
function leerHoja_(tab){
  var sh=ss_().getSheetByName(tab);if(!sh)return[];
  var vals=sh.getDataRange().getValues();if(vals.length<2)return[];
  var head=vals[0].map(txt_),out=[];
  for(var i=1;i<vals.length;i++){var r=vals[i];if(r.join('')==='')continue;var o={};for(var j=0;j<head.length;j++)if(head[j])o[head[j]]=txt_(r[j]);out.push(o)}
  return out;
}
function fila_(tab,o){return TABS[tab].map(function(h){return o[h]==null?'':String(o[h])})}
function escribir_(tab,rows){delete MEMO_[tab];
  var ss=ss_(),sh=ss.getSheetByName(tab)||ss.insertSheet(tab),head=TABS[tab];
  var data=[head].concat(rows.map(function(o){return fila_(tab,o)})),n=data.length,last=sh.getLastRow();
  if(sh.getMaxRows()<n)sh.insertRowsAfter(sh.getMaxRows(),n-sh.getMaxRows());
  if(sh.getMaxColumns()<head.length)sh.insertColumnsAfter(sh.getMaxColumns(),head.length-sh.getMaxColumns());
  sh.getRange(1,1,sh.getMaxRows(),head.length).setNumberFormat('@');
  sh.getRange(1,1,n,head.length).setValues(data);
  if(last>n)sh.getRange(n+1,1,last-n,Math.max(sh.getLastColumn(),head.length)).clearContents();
}
function ver_(){return PropertiesService.getScriptProperties().getProperty('v')||'0'}
function tocar_(){PropertiesService.getScriptProperties().setProperty('v',String(new Date().getTime()))}
function cod_(){var a='abcdefghjkmnpqrstuvwxyz23456789',c='';for(var i=0;i<6;i++)c+=a.charAt(Math.floor(Math.random()*a.length));return c}
function cfg_(){var c={};leer_('Config').forEach(function(r){c[r.clave]=r.valor});return c}
function galpones_(){var m={},av={},c=cfg_();leer_('Sectores').forEach(function(s){m[s.id]=String(s.galpon||'');av[s.id]=String(s.avisar||'')});av.inst=String(c.avisar_instalacion||'');return{sec:m,inst:String(c.galpon_instalacion||''),av:av}}
function ambito_(u,t,G){
  var g=t.tipo==='inst'?G.inst:(G.sec[t.sector]||''),s=t.tipo==='inst'?'inst':(t.sector||'');
  return(g!==''&&g===String(u.galpon||''))||(!!u.sector&&u.sector===s);
}
/* la persona asignada a la tarea puede tildarla (salvo lectores) */
function propia_(u,t){if(u.rol==='lector')return false;var n=String(u.nombre||'').trim().toLowerCase();return !!n&&String(t.quien||'').split(',').some(function(x){return x.trim().toLowerCase()===n})}
/* encargados que reciben avisos de una tarea: los del galpón del sector (o del sector puntual) */
function encargadosDe_(t,G){var fijo=String((G.av||{})[t.tipo==='inst'?'inst':t.sector]||'').split(',').map(function(x){return x.trim()}).filter(function(x){return x});
  if(fijo.length){var us={};leer_('Usuarios').forEach(function(x){us[String(x.nombre).toLowerCase()]=x.nombre});return fijo.map(function(n){return us[n.toLowerCase()]}).filter(function(n){return n})}
  return leer_('Usuarios').filter(function(x){return x.rol==='encargado'&&ambito_(x,t,G)}).map(function(x){return x.nombre})}
function puede_(u,t,G){
  if(u.rol==='admin'||u.rol==='editor')return true;
  return u.rol==='encargado'&&ambito_(u,t,G);
}
function cab_(sh){
  var head=TABS.Tareas;
  if(sh.getMaxColumns()<head.length)sh.insertColumnsAfter(sh.getMaxColumns(),head.length-sh.getMaxColumns());
  if(txt_(sh.getRange(1,head.length,1,1).getValues()[0][0])!==head[head.length-1])sh.getRange(1,1,1,head.length).setNumberFormat('@').setValues([head]);
}