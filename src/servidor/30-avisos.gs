/* ---------- avisos ---------- */
function avisar_(u,d){
  if(['admin','editor','encargado'].indexOf(u.rol)<0)throw new Error('permiso');
  var sh=hoja_('Avisos'),nombres={};leer_('Usuarios').forEach(function(x){nombres[String(x.nombre).toLowerCase()]=x.nombre});
  var txt=String(d.texto||'').slice(0,1000),f=Utilities.formatDate(new Date(),ss_().getSpreadsheetTimeZone(),"yyyy-MM-dd HH:mm");
  if(!txt.trim())throw new Error('El aviso está vacío.');
  (d.para||[]).forEach(function(n){var k=String(n).toLowerCase();if(!nombres[k])return;
    escribirFila_(sh,'Avisos',0,{id:Utilities.getUuid().replace(/-/g,'').slice(0,10),para:nombres[k],de:u.nombre,fecha:f,texto:txt,pedido:String(d.pedido||''),leido:''})});
}
function leido_(u,d){
  var sh=hoja_('Avisos'),ids={};(d.ids||[]).forEach(function(i){ids[String(i)]=1});
  var n=sh.getLastRow();if(n<2)return;var head=TABS.Avisos,v=sh.getRange(2,1,n-1,head.length).getValues(),ip=head.indexOf('para'),il=head.indexOf('leido');
  for(var i=0;i<v.length;i++)if(ids[txt_(v[i][0])]&&String(v[i][ip]).toLowerCase()===String(u.nombre).toLowerCase())sh.getRange(i+2,il+1,1,1).setNumberFormat('@').setValues([['SI']]);
}
function autorizar(){Logger.log(base_().getName())}