function marcar_(u,d){
  var sh=ss_().getSheetByName('Tareas'),head=TABS.Tareas,row=buscar_(sh,String(d.id||''));if(!row)throw new Error('La tarea ya no existe.');
  cab_(sh);
  var prev={},v=sh.getRange(row,1,1,head.length).getValues()[0];head.forEach(function(h,i){prev[h]=txt_(v[i])});
  var G=galpones_();if(!(puede_(u,prev,G)||(u.rol==='marcador'&&ambito_(u,prev,G))))throw new Error('permiso');
  var ms=modsLee_(prev.modulos),hecha=!!d.hecho;
  if(d.mod!==undefined&&d.mod!==null){var m=ms.filter(function(x){return x.m===String(d.mod)})[0];if(!m)throw new Error('El módulo ya no existe.');m.h=!!d.hecho;hecha=ms.every(function(x){return x.h})}
  else if(hecha)ms.forEach(function(x){x.h=true});
  sh.getRange(row,head.indexOf('hecha')+1,1,1).setNumberFormat('@').setValues([[hecha?'SI':'']]);
  if(ms.length)sh.getRange(row,head.indexOf('modulos')+1,1,1).setNumberFormat('@').setValues([[modsTxt_(ms)]]);
}
/* módulos guardados como "M1|1;M2|0" (1 = terminado) */
function modsLee_(s){return String(s||'').split(';').map(function(x){var p=x.split('|');return{m:String(p[0]||'').trim(),h:p[1]==='1'}}).filter(function(x){return x.m})}
function modsTxt_(a){if(typeof a==='string')a=modsLee_(a);return(a||[]).map(function(x){return String(x.m||'').replace(/[|;]/g,' ').trim()+'|'+(x.h?'1':'0')}).filter(function(x){return x.charAt(0)!=='|'}).slice(0,80).join(';')}
function datos_(u){
  var c=cfg_();
  return{
    user:{nombre:u.nombre,rol:u.rol||'lector',galpon:u.galpon||'',sector:u.sector||''},v:ver_(),url:String(ScriptApp.getService().getUrl()||'').replace(/\/a\/(?:macros\/[^\/]+|[^\/]+\/macros)\//,'/macros/'),
    config:{sectores:leer_('Sectores').map(function(s){return{id:s.id,nombre:s.nombre,resp:s.personas||'',g:s.galpon||''}}),
      instaladores:c.instaladores||'',terceros:c.terceros||'',galponInst:c.galpon_instalacion||'',sabados:String(c.sabados||''),
      personas:String(c.otras_personas||'').split(',').map(function(x){return x.trim()}).filter(function(x){return x}),
      feriados:leer_('Feriados').map(function(f){return f.fecha}).filter(function(x){return x}),cierres:leer_('Cierres')},
    clientes:leer_('Clientes').map(function(x){return{id:x.id,nombre:x.nombre,c:x.color}}),
    tareas:leer_('Tareas').map(function(t){return{id:t.id,tipo:t.tipo,cliente:t.cliente,ref:t.referencia||'',sector:t.sector||'',quien:t.quien||'',desde:t.desde,hasta:t.hasta||t.desde,conf:si_(t.confirmada),terc:si_(t.tercerizada),nota:t.nota||'',hecho:si_(t.hecha),mods:t.modulos||'',pedido:t.pedido||''}}),
    pedidos:leer_('Pedidos').map(function(p){var m=[];try{m=JSON.parse(p.modulos||'[]')}catch(e){}return{id:p.id,cliente:p.cliente,ref:p.referencia||'',nota:p.nota||'',carpeta:p.carpeta||'',pdf:p.pdf||'',pdfnombre:p.pdfnombre||'',modulos:m,procesos:String(p.procesos||'').split(',').filter(function(x){return x}),creado:p.creado||''}}),
    usuarios:u.rol==='admin'?leer_('Usuarios'):[],
    gente:leer_('Usuarios').map(function(x){return{nombre:x.nombre,rol:x.rol||'',galpon:x.galpon||'',sector:x.sector||''}}),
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
    confirmada:t.tipo==='inst'?(t.conf?'SI':'NO'):'',tercerizada:t.tipo==='inst'&&t.terc?'SI':'',nota:t.nota||'',hecha:t.hecho?'SI':'',modulos:t.mods===undefined?(prev?prev.modulos||'':''):modsTxt_(t.mods),pedido:t.pedido===undefined?(prev?prev.pedido||'':''):String(t.pedido||'')};
  if(t.tipo!=='prod')o.modulos='';
  sh.getRange(row,1,1,head.length).setNumberFormat('@').setValues([fila_('Tareas',o)]);
}