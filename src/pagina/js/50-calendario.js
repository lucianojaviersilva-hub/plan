function addBtn(day,extra,g,sid){return!S.ready||!puede(g,sid)?"":'<button class="add" data-add="'+day+'" '+(extra||"")+' aria-label="Agregar tarea el '+day+'">+</button>'}
function cell(cls,col,row,span,inner){return'<div class="'+cls+'" style="grid-column:'+col+';grid-row:'+row+(span>1?' / span '+span:'')+'">'+(inner||"")+'</div>'}

function nD(){return S.view==="dia"?1:5}
function dias5(){var d=new Date(S.anchor.getFullYear(),S.anchor.getMonth(),S.anchor.getDate()),a=[],n=nD();while(a.length<n){if(habil(d))a.push(d);d=addD(d,1)}return a}
function sabOcultos(tipo,a,b){if(sab())return 0;var d=parse(a),e=parse(b),n={};
  while(d<=e){if(d.getDay()===6){var k=iso(d);S.tareas.forEach(function(t){if(t.tipo===tipo&&pasaCli(t)&&t.desde<=k&&(t.hasta||t.desde)>=k){var f=parse(t.desde),h=parse(t.hasta||t.desde),otro=false;while(f<=h){if(f.getDay()!==6&&f.getDay()!==0){otro=true;break}f=addD(f,1)}if(!otro)n[t.id]=1}})}d=addD(d,1)}
  return Object.keys(n).length}
function semanas4(){var m=monday(S.anchor),w=[];for(var i=0;i<4;i++){var r=[];for(var j=0;j<(sab()?6:5);j++)r.push(addD(m,i*7+j));w.push(r)}return w}
function rowsSemana(){
  var secs=sectores(),ids=secs.map(function(s){return s.id});
  var rows=[{label:"Instalación",g:gInst(),sid:"inst",cls:"inst",pred:function(t){return t.tipo==="inst"&&!t.terc},add:'data-tipo="inst"'},
    {label:"Instalación tercerizada",g:gInst(),sid:"inst",cls:"inst",pred:function(t){return t.tipo==="inst"&&!!t.terc},add:'data-tipo="inst" data-terc="1"'}];
  secs.forEach(function(s){rows.push({label:s.nombre,g:String(s.g||""),sid:s.id,pred:function(t){return t.tipo==="prod"&&t.sector===s.id},add:'data-tipo="prod" data-sec="'+esc(s.id)+'"'})});
  if(S.tareas.some(function(t){return t.tipo==="prod"&&ids.indexOf(t.sector)<0}))rows.push({label:"Sin sector",g:"",sid:"",pred:function(t){return t.tipo==="prod"&&ids.indexOf(t.sector)<0},add:'data-tipo="prod"'});
  return rows.filter(function(r){return enGal(r.g,r.sid)&&!(XOPT&&!XOPT.inst&&r.sid==="inst")});
}
var XOPT=null;
function rowsPersona(days){
  var list=PL.slice();
  S.tareas.forEach(function(t){if(days.some(function(d){return on(d,t)}))list=list.concat(nombres(t.quien))});
  var rows=uniq(list).map(function(n){var k=norm(n);return{label:n,persona:true,pred:function(t){return!(XOPT&&!XOPT.inst&&t.tipo==="inst")&&nombres(t.quien).some(function(x){return norm(x)===k})}}});
  if(S.tareas.some(function(t){return!nombres(t.quien).length&&days.some(function(d){return on(d,t)})}))rows.push({label:"Sin asignar",sub:"falta responsable",pred:function(t){return!nombres(t.quien).length}});
  if(XOPT&&XOPT.persona){var kp=norm(XOPT.persona);rows=rows.filter(function(r){return norm(r.label)===kp})}
  return rows;
}
function renderSemana(persona){
  var days=dias5(),keys=days.map(iso),fer=feriados(),hoy=iso(new Date()),rows=persona?rowsPersona(keys):rowsSemana();
  var g=$("grid"),nd=days.length;g.classList.toggle("uno",nd===1);g.style.gridTemplateColumns=nd===1?"112px minmax(0,1fr)":"132px repeat(5,minmax(0,1fr))";
  var h=cell("hd",1,1,1,persona?"Persona":"Sector");
  days.forEach(function(d,i){var k=keys[i];h+=cell("hd"+(k===hoy?" today":"")+(fer.indexOf(k)>=0?" hol":""),i+2,1,1,DN[d.getDay()]+'<small>'+dm(d)+(k===hoy?' · hoy':'')+(fer.indexOf(k)>=0?' · '+esc(etiq(k)):'')+'</small>')});
  var r=2;
  if(!rows.length){h+=cell("lab",1,2,1,"—")+'<div class="bg" style="grid-column:2 / span '+nd+';grid-row:2;padding:10px">Todavía no hay personas cargadas. Agregalas en Configuración.</div>'}
  rows.forEach(function(row){
    var L=lay(keys,S.tareas.filter(function(t){return row.pred(t)&&pasa(t)})),n=Math.max(L.L,1)+1;
    h+=cell("lab",1,r,n,(row.persona?'<span class="pill" style="--h:'+hueP(row.label)+'">'+esc(row.label)+'</span>':esc(row.label))+(row.sub?'<small>'+esc(row.sub)+'</small>':''));
    keys.forEach(function(k,i){h+=cell("bg"+(row.cls?" "+row.cls:"")+(fer.indexOf(k)>=0?" hol":""),i+2,r,n)});
    L.items.forEach(function(it){h+=chip(it,persona?"lugar":"quien",2,r)});
    keys.forEach(function(k,i){var c=L.items.filter(function(it){return it.s<=i&&i<=it.e}).length;
      h+=cell("ft",i+2,r+n-1,1,persona?(c>2?'<span class="count">'+c+' tareas el mismo día</span>':''):addBtn(k,row.add,row.g,row.sid))});
    r+=n;
  });
  g.innerHTML=h;
  $("period").textContent=nd===1?DN[days[0].getDay()]+" "+dm(days[0])+"/"+days[0].getFullYear():(persona?"Por persona, ":"Producción, ")+dm(days[0])+" al "+dm(days[nd-1])+"/"+days[nd-1].getFullYear();
  $("note").textContent=persona?"Un renglón por persona, en los mismos 5 días hábiles. Un renglón vacío es alguien sin tarea asignada.":
    (nd===1?"Tareas del día por sector. ":"5 días hábiles desde hoy. ")+"Cada tarea es una sola barra que ocupa los días que dura y muestra quién la hace; el color de la barra es del cliente y la etiqueta, de la persona. Tocá una tarea para editarla o el + para agregar.";
}
function renderInst(){
  var hoy=iso(new Date()),fer=feriados(),ws=semanas4(),g=$("grid");
  g.classList.remove("uno");var nd=ws[0].length;g.style.gridTemplateColumns="repeat("+nd+",minmax(0,1fr))";
  var h="",r=2;for(var i=1;i<=nd;i++)h+=cell("hd",i,1,1,DN[i]);
  ws.forEach(function(w){
    var keys=w.map(iso),L=lay(keys,S.tareas.filter(function(t){return t.tipo==="inst"&&pasaCli(t)})),n=1+Math.max(L.L,1)+1;
    w.forEach(function(d,i){var k=keys[i];
      h+=cell("bg"+(k<hoy?" out":"")+(fer.indexOf(k)>=0?" hol":""),i+1,r,n);
      h+=cell("daynum"+(k===hoy?" today":""),i+1,r,1,'<b>'+dm(d)+(k===hoy?' · hoy':'')+'</b>'+(fer.indexOf(k)>=0?'<span class="tag">'+esc(etiq(k))+'</span>':''));
      h+=cell("ft",i+1,r+n-1,1,addBtn(k,'data-tipo="inst"',gInst(),"inst"))});
    L.items.forEach(function(it){h+=chip(it,"quien",1,r+1)});
    r+=n;
  });
  g.innerHTML=h;
  var a=ws[0][0],b=ws[3][nd-1],ocu=sabOcultos("inst",iso(a),iso(addD(ws[3][0],6)));
  $("period").textContent="Instalaciones, "+dm(a)+" al "+dm(b)+"/"+b.getFullYear()+(ocu?" · ⚠ "+ocu+(ocu===1?" instalación en sábado no se ve":" instalaciones en sábado no se ven"):"");
  $("note").textContent="Solo instalaciones, 4 semanas desde la semana actual. El color es del cliente; las fechas sin confirmar aparecen con borde punteado y la palabra Tentativa. Para mandarle la captura a un cliente, elegilo en el filtro: la hoja queda solo con sus fechas.";
}
function render(){
  PL=gente();
  var cs=clientes(),o='<option value="">Todos los clientes</option>'+cs.map(function(c){return'<option value="'+esc(norm(c))+'">'+esc(c)+'</option>'}).join("");
  var og='<option value="">Todos los sectores</option><option value="1">Galpón 1</option><option value="2">Galpón 2</option><optgroup label="Solo un sector"><option value="s:inst">Instalación</option>'+sectores().map(function(x){return'<option value="s:'+esc(x.id)+'">'+esc(x.nombre)+'</option>'}).join("")+'</optgroup>',fg=$("fgal");
  if(fg.dataset.o!==og){fg.innerHTML=og;fg.dataset.o=og}fg.value=S.gal;if(S.ready&&fg.value!==S.gal){S.gal="";fg.value=""}
  var f=$("filtro");if(f.dataset.o!==o){f.innerHTML=o;f.dataset.o=o}f.value=S.cli;if(f.value!==S.cli){S.cli="";f.value=""}
  document.querySelectorAll("[data-view]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.view===S.view))});
  if(S.view==="mi")renderMi();else if(S.view==="inst")renderInst();else if(S.view==="mod")renderMod();else if(S.view==="ped")renderPed();else renderSemana(S.view==="persona");
  if(S.cli)$("period").textContent+=" · "+f.options[f.selectedIndex].text;
  var sp=sinProg();$("bdgPed").hidden=!sp;$("bdgPed").textContent=sp;$("bdgPed").title=sp+" tareas sin fecha";
  if($("pdlg").open&&!S.pedPdf)pintarPed();
  pintarLateBar();
}
