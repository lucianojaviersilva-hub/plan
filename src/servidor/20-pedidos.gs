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
  var o=prev||{id:Utilities.getUuid().replace(/-/g,'').slice(0,10),creado:Utilities.formatDate(new Date(),ss_().getSpreadsheetTimeZone(),'yyyy-MM-dd')};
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
  while(fs.hasNext()){var x=fs.next();out.push({id:x.getId(),nombre:x.getName(),tam:x.getSize(),fecha:Utilities.formatDate(x.getLastUpdated(),ss_().getSpreadsheetTimeZone(),'dd/MM/yyyy HH:mm')})}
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