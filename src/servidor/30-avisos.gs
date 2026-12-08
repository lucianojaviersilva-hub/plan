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