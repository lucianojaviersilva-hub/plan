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
