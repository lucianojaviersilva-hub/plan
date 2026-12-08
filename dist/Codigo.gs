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
function marcar_(u,d){
  var sh=ss_().getSheetByName('Tareas'),head=TABS.Tareas,row=buscar_(sh,String(d.id||''));if(!row)throw new Error('La tarea ya no existe.');
  cab_(sh);
  var prev={},v=sh.getRange(row,1,1,head.length).getValues()[0];head.forEach(function(h,i){prev[h]=txt_(v[i])});
  var G=galpones_();if(!(puede_(u,prev,G)||(u.rol==='marcador'&&ambito_(u,prev,G))||propia_(u,prev)))throw new Error('permiso');
  var ms=modsLee_(prev.modulos),hecha=!!d.hecho;
  if(d.mod!==undefined&&d.mod!==null){var m=ms.filter(function(x){return x.m===String(d.mod)})[0];if(!m)throw new Error('El módulo ya no existe.');m.h=!!d.hecho;hecha=ms.every(function(x){return x.h})}
  else if(hecha)ms.forEach(function(x){x.h=true});
  var ant=modsTxt_(prev.modulos);ms=modsMerge_(ant,modsTxt_(ms),u);
  var era=si_(prev.hecha),fin=hecha?(era&&prev.terminada_el?[prev.terminada_el,prev.terminada_por]:[ahora_(),u.nombre]):['',''];
  /* una sola escritura de la fila: cada llamada a la planilla cuesta tiempo */
  var o={};head.forEach(function(h){o[h]=prev[h]});o.hecha=hecha?'SI':'';o.terminada_el=fin[0];o.terminada_por=fin[1];if(ms.length)o.modulos=modsTxt_(ms);
  sh.getRange(row,1,1,head.length).setNumberFormat('@').setValues([head.map(function(h){return o[h]==null?'':String(o[h])})]);
  var det=(d.mod!==undefined&&d.mod!==null)?'Módulo '+d.mod+(d.hecho?' terminado':' desmarcado'):(hecha?'Terminada':'Desmarcada como terminada');
  if(d.mod!==undefined&&d.mod!==null&&hecha!==era)det+=hecha?' · tarea terminada':' · tarea vuelve a pendiente';
  log_(u,'marcar',prev,queEs_(prev)+' · '+det);
  avisoTilde_(u,prev,G,det);
}
/* módulos guardados como "M1|1;M2|0" (1 = terminado) */
function modsLee_(s){return String(s||'').split(';').map(function(x){var p=x.split('|');return{m:String(p[0]||'').trim(),h:p[1]==='1',f:p[2]||'',p:p[3]||''}}).filter(function(x){return x.m})}
function modsTxt_(a){if(typeof a==='string')a=modsLee_(a);return(a||[]).map(function(x){var l=function(v){return String(v||'').replace(/[|;]/g,' ').trim()};return l(x.m)+'|'+(x.h?'1':'0')+(x.h&&x.f?'|'+l(x.f)+'|'+l(x.p):'')}).filter(function(x){return x.charAt(0)!=='|'}).slice(0,80).join(';')}
/* conserva cuándo y quién terminó cada módulo; los recién terminados toman ahora y el usuario */
function modsMerge_(prev,nuevo,u){var pv={};modsLee_(prev).forEach(function(m){pv[m.m.toLowerCase()]=m});
  return modsLee_(nuevo).map(function(m){var o=pv[m.m.toLowerCase()];if(!m.h){m.f='';m.p=''}else if(o&&o.h&&o.f){m.f=o.f;m.p=o.p}else{m.f=ahora_();m.p=u.nombre}return m})}
function ahora_(){return Utilities.formatDate(new Date(),TZ_,'yyyy-MM-dd HH:mm')}
/* historial: una fila por cambio, con quién y cuándo */
function log_(u,accion,t,detalle){try{var sh=hoja_('Historial');escribirFila_(sh,'Historial',0,{fecha:ahora_(),usuario:u.nombre,accion:accion,tarea:t&&t.id||'',pedido:t&&t.pedido||'',cliente:t&&t.cliente||'',referencia:t&&(t.referencia!=null?t.referencia:t.ref)||'',detalle:String(detalle||'').slice(0,500)})}catch(e){}}
function nomSec_(id){var s=leer_('Sectores').filter(function(x){return x.id===id})[0];return s?s.nombre:(id||'')}
function queEs_(t){return t.tipo==='inst'?'Instalación':nomSec_(t.sector)}
function fechas_(t){return !t.desde?'sin fecha':t.desde===(t.hasta||t.desde)?t.desde:t.desde+' al '+t.hasta}
function datos_(u){
  var c=cfg_();
  return{
    user:{nombre:u.nombre,rol:u.rol||'lector',galpon:u.galpon||'',sector:u.sector||'',veagenda:si_(u.veagenda)?'SI':'',conMail:!!String(u.mail||'').trim()},v:ver_(),url:String(ScriptApp.getService().getUrl()||'').replace(/\/a\/(?:macros\/[^\/]+|[^\/]+\/macros)\//,'/macros/'),
    config:{sectores:leer_('Sectores').map(function(s){return{id:s.id,nombre:s.nombre,resp:s.personas||'',g:s.galpon||'',av:s.avisar||''}}),
      instaladores:c.instaladores||'',terceros:c.terceros||'',galponInst:c.galpon_instalacion||'',avisarInst:c.avisar_instalacion||'',sabados:String(c.sabados||''),
      personas:String(c.otras_personas||'').split(',').map(function(x){return x.trim()}).filter(function(x){return x}),
      feriados:leer_('Feriados').map(function(f){return f.fecha}).filter(function(x){return x}),cierres:leer_('Cierres')},
    clientes:leer_('Clientes').map(function(x){return{id:x.id,nombre:x.nombre,c:x.color}}),
    tareas:leer_('Tareas').map(function(t){return{id:t.id,tipo:t.tipo,cliente:t.cliente,ref:t.referencia||'',sector:t.sector||'',quien:t.quien||'',desde:t.desde,hasta:t.hasta||t.desde,conf:si_(t.confirmada),terc:si_(t.tercerizada),nota:t.nota||'',hecho:si_(t.hecha),mods:t.modulos||'',pedido:t.pedido||'',finEl:t.terminada_el||'',finPor:t.terminada_por||''}}),
    pedidos:leer_('Pedidos').map(function(p){var m=[];try{m=JSON.parse(p.modulos||'[]')}catch(e){}return{id:p.id,cliente:p.cliente,ref:p.referencia||'',nota:p.nota||'',carpeta:p.carpeta||'',pdf:p.pdf||'',pdfnombre:p.pdfnombre||'',modulos:m,procesos:String(p.procesos||'').split(',').filter(function(x){return x}),creado:p.creado||'',idsp:p.idsp||''}}),
    usuarios:u.rol==='admin'?leer_('Usuarios'):[],
    gente:leer_('Usuarios').map(function(x){return{nombre:x.nombre,rol:x.rol||'',galpon:x.galpon||'',sector:x.sector||'',conMail:!!String(x.mail||'').trim()}}),
    mis:misTareas_(u),
    avisos:leer_('Avisos').filter(function(a){return!si_(a.leido)&&String(a.para).toLowerCase()===String(u.nombre).toLowerCase()}).slice(-50)
  };
}
function buscar_(sh,id){
  if(!id)return 0;var n=sh.getLastRow();if(n<2)return 0;
  var ids=sh.getRange(2,1,n-1,1).getValues();
  for(var i=0;i<ids.length;i++)if(txt_(ids[i][0])===id)return i+2;
  return 0;
}
function guardarTarea_(u,d){
  var t=d.t||{},f=/^\d{4}-\d{2}-\d{2}$/;
  if(t.tipo!=='inst'&&t.tipo!=='prod')throw new Error('Tipo de tarea no válido.');
  if(!String(t.cliente||'').trim())throw new Error('Falta el cliente.');
  if(!f.test(t.desde||'')){if(t.tipo==='prod'&&!t.desde&&!t.hasta){t.desde='';t.hasta=''}else throw new Error('Falta la fecha de inicio.')}
  else if(!f.test(t.hasta||''))t.hasta=t.desde;
  if(t.hasta<t.desde)throw new Error('La fecha final es anterior a la inicial.');
  var G=galpones_();if(!puede_(u,t,G))throw new Error('permiso');
  var sh=ss_().getSheetByName('Tareas'),head=TABS.Tareas,id=String(d.id||''),row=buscar_(sh,id);cab_(sh);
  var prev=null;
  if(row){prev={};var v=sh.getRange(row,1,1,head.length).getValues()[0];head.forEach(function(h,i){prev[h]=txt_(v[i])});if(!puede_(u,prev,G))throw new Error('permiso')}
  else{id=id||Utilities.getUuid().replace(/-/g,'').slice(0,10);row=sh.getLastRow()+1;if(row>sh.getMaxRows())sh.insertRowsAfter(sh.getMaxRows(),20)}
  var o={id:id,tipo:t.tipo,cliente:String(t.cliente).trim(),referencia:t.ref||'',sector:t.tipo==='prod'?(t.sector||''):'',quien:t.quien||'',desde:t.desde,hasta:t.hasta,
    confirmada:t.tipo==='inst'?(t.conf?'SI':'NO'):'',tercerizada:t.tipo==='inst'&&t.terc?'SI':'',nota:t.nota||'',hecha:t.hecho?'SI':'',modulos:t.mods===undefined?(prev?prev.modulos||'':''):modsTxt_(modsMerge_(prev?prev.modulos:'',modsTxt_(t.mods),u)),pedido:t.pedido===undefined?(prev?prev.pedido||'':''):String(t.pedido||'')};
  if(t.tipo!=='prod')o.modulos='';
  var era=prev&&si_(prev.hecha);
  if(t.hecho){o.terminada_el=era&&prev.terminada_el?prev.terminada_el:ahora_();o.terminada_por=era&&prev.terminada_por?prev.terminada_por:u.nombre}else{o.terminada_el='';o.terminada_por=''}
  sh.getRange(row,1,1,head.length).setNumberFormat('@').setValues([fila_('Tareas',o)]);
  if(!prev)log_(u,'crear',o,queEs_(o)+' · '+(o.quien||'sin persona')+' · '+fechas_(o));
  else{var c=[];if(fechas_(prev)!==fechas_(o))c.push('fecha '+fechas_(prev)+' → '+fechas_(o));if((prev.quien||'')!==(o.quien||''))c.push('quién '+(prev.quien||'nadie')+' → '+(o.quien||'nadie'));
    if(!!era!==!!t.hecho)c.push(t.hecho?'terminada':'vuelve a pendiente');if((prev.modulos||'').replace(/\|[^;|]*\|[^;]*/g,'')!==(o.modulos||'').replace(/\|[^;|]*\|[^;]*/g,''))c.push('módulos');
    if((prev.nota||'')!==(o.nota||''))c.push('nota');if((prev.pedido||'')!==(o.pedido||''))c.push('pedido');
    if(c.length)log_(u,'cambiar',o,queEs_(o)+' · '+c.join(' · '))}
}
/* ---------- pedidos ---------- */
function editaPedidos_(u){if(u.rol!=='admin'&&u.rol!=='editor')throw new Error('permiso')}
function hoja_(tab){var ss=ss_(),sh=ss.getSheetByName(tab),h=TABS[tab];if(!sh){sh=ss.insertSheet(tab)}
  if(sh.getMaxColumns()<h.length)sh.insertColumnsAfter(sh.getMaxColumns(),h.length-sh.getMaxColumns());
  if(txt_(sh.getRange(1,h.length,1,1).getValues()[0][0])!==h[h.length-1])sh.getRange(1,1,1,h.length).setNumberFormat('@').setValues([h]);return sh}
function filaDe_(sh,tab,id){var row=buscar_(sh,id);if(!row)return null;var o={},v=sh.getRange(row,1,1,TABS[tab].length).getValues()[0];TABS[tab].forEach(function(h,i){o[h]=txt_(v[i])});o._row=row;return o}
function escribirFila_(sh,tab,row,o){if(!row){row=sh.getLastRow()+1;if(row>sh.getMaxRows())sh.insertRowsAfter(sh.getMaxRows(),20)}sh.getRange(row,1,1,TABS[tab].length).setNumberFormat('@').setValues([fila_(tab,o)]);return row}
function nuevaTareaFila_(o){var sh=ss_().getSheetByName('Tareas');cab_(sh);o.id=o.id||Utilities.getUuid().replace(/-/g,'').slice(0,10);escribirFila_(sh,'Tareas',0,o);return o.id}
function guardarPedido_(u,d){
  editaPedidos_(u);var p=d.p||{},sh=hoja_('Pedidos'),id=String(d.id||''),prev=id?filaDe_(sh,'Pedidos',id):null;
  if(!String(p.cliente||'').trim())throw new Error('Falta el cliente.');
  if(!String(p.ref||'').trim())throw new Error('Falta la referencia u OC.');
  var o=prev||{id:Utilities.getUuid().replace(/-/g,'').slice(0,10),creado:Utilities.formatDate(new Date(),TZ_,'yyyy-MM-dd')};
  o.cliente=String(p.cliente).trim();o.referencia=String(p.ref).trim();o.nota=String(p.nota||'');if(p.idsp!==undefined)o.idsp=String(p.idsp||'').trim();
  escribirFila_(sh,'Pedidos',prev?prev._row:0,o);
  log_(u,prev?'cambiar pedido':'crear pedido',{pedido:o.id,cliente:o.cliente,referencia:o.referencia},prev?'Datos del pedido actualizados':'Pedido creado');
  if(!prev&&d.diseno!==false){var s=leer_('Sectores').filter(function(x){return x.id==='diseno'})[0],ps=s?String(s.personas||'').split(',').map(function(x){return x.trim()}).filter(function(x){return x}):[];
    nuevaTareaFila_({tipo:'prod',cliente:o.cliente,referencia:o.referencia,sector:'diseno',quien:ps.length===1?ps[0]:'',desde:'',hasta:'',nota:'',hecha:'',modulos:'',pedido:o.id})}
  (d.vincular||[]).forEach(function(tid){var t=ss_().getSheetByName('Tareas'),r=buscar_(t,String(tid));if(r)t.getRange(r,TABS.Tareas.indexOf('pedido')+1,1,1).setNumberFormat('@').setValues([[o.id]])});
}
function borrarPedido_(u,d){editaPedidos_(u);var sh=hoja_('Pedidos'),p=filaDe_(sh,'Pedidos',String(d.id||''));if(p){sh.deleteRow(p._row);log_(u,'eliminar pedido',{pedido:p.id,cliente:p.cliente,referencia:p.referencia},'Pedido eliminado')}}
function historial_(d){var p=filaDe_(hoja_('Pedidos'),'Pedidos',String(d.id||''));if(!p)return[];var cli=sinAcento_(p.cliente),n=ocNum_(p.referencia);
  return leer_('Historial').filter(function(h){return h.pedido===p.id||(n&&sinAcento_(h.cliente)===cli&&ocNum_(h.referencia)===n)}).slice(-300)}
function sinAcento_(x){return String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function base_(){return DriveApp.getFolderById(String(cfg_().carpeta_pedidos||'1QVL2w0A2q2qiaLNgJANQhR4d0_RkWtoY'))}
function ocNum_(r){var m=String(r||'').match(/(\d{3,})/);return m?m[1]:''}
function pdfs_(u,d){
  editaPedidos_(u);var cli=sinAcento_(d.cliente),num=ocNum_(d.ref),b=base_(),fc=null,it=b.getFolders();
  while(it.hasNext()){var f=it.next();if(sinAcento_(f.getName())===cli){fc=f;break}}
  if(!fc)return{error:'No encontré la carpeta del cliente "'+d.cliente+'" dentro de '+b.getName()+'.'};
  var fo=null,it2=fc.getFolders();
  while(it2.hasNext()){var g=it2.next();var n=g.getName();if(num&&ocNum_(n)===num&&!/eko|rover|cnc/i.test(n)){fo=g;break}}
  if(!fo)return{error:'No encontré la carpeta de '+(d.ref||'la OC')+' dentro de '+fc.getName()+'.'};
  var out=[],fs=fo.getFilesByType(MimeType.PDF);
  while(fs.hasNext()){var x=fs.next();out.push({id:x.getId(),nombre:x.getName(),tam:x.getSize(),fecha:Utilities.formatDate(x.getLastUpdated(),TZ_,'dd/MM/yyyy HH:mm')})}
  out.sort(function(a,b){var fa=/final/i.test(a.nombre)?0:1,fb=/final/i.test(b.nombre)?0:1;return fa-fb||(a.nombre<b.nombre?-1:1)});
  return{carpeta:fo.getId(),ruta:b.getName()+' › '+fc.getName()+' › '+fo.getName(),archivos:out};
}
function dentroDeBase_(file){var b=base_().getId(),cola=[file.getParents()],n=0;
  while(cola.length&&n<40){var it=cola.shift();while(it.hasNext()){var f=it.next();n++;if(f.getId()===b)return true;cola.push(f.getParents())}}return false}
function pdf_(u,d){editaPedidos_(u);var f=DriveApp.getFileById(String(d.id||''));if(!dentroDeBase_(f))throw new Error('Ese archivo no está en la carpeta de pedidos.');
  return{nombre:f.getName(),b64:Utilities.base64Encode(f.getBlob().getBytes())}}
function aplicarPdf_(u,d){
  editaPedidos_(u);var sh=hoja_('Pedidos'),p=filaDe_(sh,'Pedidos',String(d.id||''));if(!p)throw new Error('El pedido ya no existe.');
  var ms=(d.modulos||[]).slice(0,300).map(function(m){return{m:String(m.m||'').replace(/[|;,]/g,' ').trim(),a:m.a||'',b:m.b||'',c:m.c||''}}).filter(function(m){return m.m});
  p.modulos=JSON.stringify(ms);p.procesos=(d.procesos||[]).join(',');p.pdf=String(d.pdf||'');p.pdfnombre=String(d.pdfnombre||'');p.carpeta=String(d.carpeta||'');
  escribirFila_(sh,'Pedidos',p._row,p);
  log_(u,'leer PDF',{pedido:p.id,cliente:p.cliente,referencia:p.referencia},ms.length+' módulos · procesos: '+((d.procesos||[]).map(nomSec_).join(', ')||'ninguno')+' · '+p.pdfnombre);
  var ya={};leer_('Tareas').forEach(function(t){if(t.pedido===p.id)ya[t.sector]=1});
  var secs={};leer_('Sectores').forEach(function(s){secs[s.id]=s});
  (d.procesos||[]).forEach(function(sid){if(ya[sid]||!secs[sid])return;var ps=String(secs[sid].personas||'').split(',').map(function(x){return x.trim()}).filter(function(x){return x});
    nuevaTareaFila_({tipo:'prod',cliente:p.cliente,referencia:p.referencia,sector:sid,quien:ps.length===1?ps[0]:'',desde:'',hasta:'',nota:'',hecha:'',modulos:'',pedido:p.id})});
}
/* ---------- avisos ---------- */
function avisar_(u,d){
  if(['admin','editor','encargado'].indexOf(u.rol)<0)throw new Error('permiso');
  var sh=hoja_('Avisos'),nombres={};leer_('Usuarios').forEach(function(x){nombres[String(x.nombre).toLowerCase()]=x.nombre});
  var txt=String(d.texto||'').slice(0,1000),f=Utilities.formatDate(new Date(),TZ_,"yyyy-MM-dd HH:mm");
  if(!txt.trim())throw new Error('El aviso está vacío.');
  (d.para||[]).forEach(function(n){var k=String(n).toLowerCase();if(!nombres[k])return;
    escribirFila_(sh,'Avisos',0,{id:Utilities.getUuid().replace(/-/g,'').slice(0,10),para:nombres[k],de:u.nombre,fecha:f,texto:txt,pedido:String(d.pedido||''),leido:''})});
}
function leido_(u,d){
  var sh=hoja_('Avisos'),ids={};(d.ids||[]).forEach(function(i){ids[String(i)]=1});
  var n=sh.getLastRow();if(n<2)return;var head=TABS.Avisos,v=sh.getRange(2,1,n-1,head.length).getValues(),ip=head.indexOf('para'),il=head.indexOf('leido');
  for(var i=0;i<v.length;i++)if(ids[txt_(v[i][0])]&&String(v[i][ip]).toLowerCase()===String(u.nombre).toLowerCase())sh.getRange(i+2,il+1,1,1).setNumberFormat('@').setValues([['SI']]);
}
/* al tildar, avisa a los encargados del galpón del sector (no al que tildó).
   Varios tildes del mismo día, de la misma persona y el mismo pedido se juntan en un solo aviso sin leer. */
function avisoTilde_(u,t,G,det){try{
  var para=encargadosDe_(t,G).filter(function(n){return n.toLowerCase()!==String(u.nombre).toLowerCase()});if(!para.length)return;
  var sh=hoja_('Avisos'),head=TABS.Avisos,f=ahora_(),cab=(t.cliente||'')+(t.referencia?' · '+t.referencia:'')+' · '+queEs_(t)+': ',ped=String(t.pedido||t.cliente+'|'+ocNum_(t.referencia)),
    n=sh.getLastRow(),v=n>1?sh.getRange(2,1,n-1,head.length).getValues():[];
  para.forEach(function(p){var hit=-1;
    for(var i=v.length-1;i>=0;i--){var r=v[i];if(txt_(r[6])===''&&txt_(r[1])===p&&txt_(r[2])===u.nombre&&txt_(r[5])===ped&&txt_(r[3]).slice(0,10)===f.slice(0,10)&&txt_(r[4]).indexOf(cab)===0){hit=i;break}}
    if(hit>=0){var tx=(txt_(v[hit][4])+' · '+det).slice(0,1000);sh.getRange(hit+2,head.indexOf('texto')+1,1,2).setNumberFormat('@').setValues([[tx,ped]]);sh.getRange(hit+2,head.indexOf('fecha')+1,1,1).setNumberFormat('@').setValues([[f]]);v[hit][4]=tx}
    else{var o={id:Utilities.getUuid().replace(/-/g,'').slice(0,10),para:p,de:u.nombre,fecha:f,texto:cab+det,pedido:ped,leido:''};escribirFila_(sh,'Avisos',0,o);v.push(head.map(function(h){return o[h]||''}))}});
}catch(e){}}
function autorizar(){Logger.log(base_().getName());Logger.log(CalendarApp.getDefaultCalendar().getName())}
function borrarTarea_(u,d){
  var sh=ss_().getSheetByName('Tareas'),head=TABS.Tareas,row=buscar_(sh,String(d.id||''));if(!row)return;
  var prev={},v=sh.getRange(row,1,1,head.length).getValues()[0];head.forEach(function(h,i){prev[h]=txt_(v[i])});
  if(!puede_(u,prev,galpones_()))throw new Error('permiso');
  sh.deleteRow(row);
  log_(u,'eliminar',prev,queEs_(prev)+' · '+(prev.quien||'sin persona')+' · '+fechas_(prev));
}
function guardarConfig_(d){
  var us=(d.usuarios||[]).filter(function(x){return x&&x.nombre&&x.codigo}),cods={},adm=false;
  us.forEach(function(x){var k=String(x.codigo).toLowerCase();if(!/^[A-Za-z0-9_-]{6,40}$/.test(String(x.codigo)))throw new Error('La clave de '+x.nombre+' tiene que tener al menos 6 letras o números, sin espacios.');if(cods[k])throw new Error('Hay un código repetido.');cods[k]=1;if(x.rol==='admin')adm=true});
  if(!adm)throw new Error('Tiene que quedar al menos un usuario que administre.');
  if(!(d.sectores||[]).length)throw new Error('Dejá al menos un sector.');
  escribir_('Sectores',d.sectores.map(function(s){return{id:s.id,nombre:s.nombre,personas:s.resp||'',galpon:s.g||'',avisar:s.av||''}}));
  escribir_('Config',[{clave:'instaladores',valor:d.instaladores||''},{clave:'terceros',valor:d.terceros||''},{clave:'otras_personas',valor:(d.personas||[]).join(', ')},{clave:'galpon_instalacion',valor:d.galponInst||''},{clave:'avisar_instalacion',valor:d.avisarInst||''},{clave:'sabados',valor:d.sabados?'1':''}]);
  escribir_('Feriados',(d.feriados||[]).map(function(f){return{fecha:f}}));
  escribir_('Cierres',d.cierres||[]);
  escribir_('Clientes',(d.clientes||[]).map(function(x){return{id:x.id,nombre:x.nombre,color:x.c}}));
  escribir_('Usuarios',us);
}
function api_(req){
  MEMO_={};
  try{
    req=req||{};var cod=String(req.u||'').trim().toLowerCase();
    var u=cod?leer_('Usuarios').filter(function(x){return String(x.codigo).toLowerCase()===cod})[0]:null;
    if(!u)return{ok:false,err:'codigo'};
    var a=req.a,d=req.d||{};
    if(a==='cargar')return{ok:true,datos:datos_(u)};
    if(a==='pdfs')return{ok:true,res:pdfs_(u,d)};
    if(a==='pdf')return{ok:true,res:pdf_(u,d)};
    if(a==='historial')return{ok:true,res:historial_(d)};
    if(a==='agenda')return{ok:true,res:agenda_(u,d)};
    var lock=LockService.getScriptLock();lock.waitLock(20000);
    try{
      if(a==='tarea')guardarTarea_(u,d);
      else if(a==='borrar')borrarTarea_(u,d);
      else if(a==='hecho')marcar_(u,d);
      else if(a==='pedido')guardarPedido_(u,d);
      else if(a==='borrarPedido')borrarPedido_(u,d);
      else if(a==='aplicarPdf')aplicarPdf_(u,d);
      else if(a==='avisar')avisar_(u,d);
      else if(a==='leido')leido_(u,d);
      else if(a==='mitarea')guardarMiTarea_(u,d);
      else if(a==='borrarMitarea')borrarMiTarea_(u,d);
      else if(a==='reunion')var resR=reunion_(u,d);
      else if(a==='config'){if(u.rol!=='admin')throw new Error('permiso');guardarConfig_(d);
        var yo=String(d.mio||'').toLowerCase();u=leer_('Usuarios').filter(function(x){return String(x.codigo).toLowerCase()===yo})[0]||u}
      else throw new Error('Acción desconocida.');
      tocar_();
    }finally{lock.releaseLock()}
    if(a==='reunion')return{ok:true,res:resR};
    if(d&&d.liviano)return{ok:true};/* el tilde no necesita devolver toda la planilla: la pantalla ya lo muestra */
    return{ok:true,datos:datos_(u)};
  }catch(e){var m=String((e&&e.message)||e);return{ok:false,err:m==='permiso'?'permiso':'error',msg:m}}
}
function doGet(e){
  var t=HtmlService.createTemplateFromFile('pagina');t.codigo=String((e&&e.parameter&&e.parameter.u)||'').replace(/[^A-Za-z0-9_-]/g,'').slice(0,40);
  return t.evaluate().setTitle('Planificación SILMAD').addMetaTag('viewport','width=device-width, initial-scale=1');
}
function instalar_(){
  var ss=ss_();
  if(!ss.getSheetByName('Tareas')){var s0=ss.getSheets()[0];if(s0.getRange(1,1,1,3).getValues()[0].map(txt_).join(',')==='id,tipo,cliente')s0.setName('Tareas')}
  Object.keys(TABS).forEach(function(tab){
    var sh=ss.getSheetByName(tab),nueva=!sh||sh.getLastRow()<1;
    if(tab==='Tareas')escribir_(tab,sh?leer_(tab):[]);
    else if(nueva)escribir_(tab,SEED[tab]||[]);
    ss.getSheetByName(tab).getRange(1,1,1,TABS[tab].length).setFontWeight('bold');
  });
  var cods=leer_('Usuarios');
  if(!cods.length){cods=[{nombre:'Luciano',codigo:cod_(),rol:'admin',galpon:''}];escribir_('Usuarios',cods)}
  tocar_();
  return'Listo. Usuarios: '+cods.map(function(x){return x.nombre+' = '+x.codigo}).join(', ');
}
function api(req){return api_(req)}
function doPost(e){var req={};try{req=JSON.parse(e.postData.contents)}catch(err){}
  return ContentService.createTextOutput(JSON.stringify(api_(req))).setMimeType(ContentService.MimeType.JSON)}
function instalar(){var r=instalar_();Logger.log(r);return r}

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
