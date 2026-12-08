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
function ahora_(){return Utilities.formatDate(new Date(),ss_().getSpreadsheetTimeZone(),'yyyy-MM-dd HH:mm')}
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