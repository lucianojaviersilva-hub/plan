/* ---------- atrasos y semáforo de pedidos ---------- */
function hoyK(){return iso(new Date())}
function finK(t){return t.hasta||t.desde||""}
/* una tarea de producción está atrasada si su fecha de fin ya pasó y no está terminada */
function atrasada(t){return t.tipo==="prod"&&!t.hecho&&!!t.desde&&finK(t)<hoyK()}
function diasAtraso(t){return Math.round((parse(hoyK())-parse(finK(t)))/864e5)}
function atrasadas(){return(S.tareas||[]).filter(function(t){return atrasada(t)&&pasa(t)}).sort(function(a,b){return finK(a)<finK(b)?-1:1})}
/* estado del pedido: atrasado > en riesgo > sin entrega > terminado / en término */
var RIESGO_DIAS=14;
function estadoPed(p){var ts=tareasPed(p).filter(function(t){return t.tipo==="prod"}),e=entregaPed(p),pen=ts.filter(function(t){return!t.hecho}),mot=[];
  var at=pen.filter(atrasada);if(at.length)return{k:"at",n:"Atrasado",m:at.length+(at.length===1?" tarea vencida sin terminar":" tareas vencidas sin terminar")};
  if(ts.length&&!pen.length)return{k:"ok",n:"Terminado",m:"Producción terminada"};
  if(!e)return{k:"se",n:"Sin entrega",m:"No tiene instalación cargada"};
  var tarde=pen.filter(function(t){return t.desde&&finK(t)>e.desde}),dias=Math.round((parse(e.desde)-parse(hoyK()))/864e5),sinF=pen.filter(function(t){return!t.desde});
  if(tarde.length)mot.push(tarde.length+(tarde.length===1?" proceso termina":" procesos terminan")+" después de la entrega");
  if(sinF.length&&dias<=RIESGO_DIAS)mot.push(sinF.length+" sin fecha y faltan "+Math.max(dias,0)+" días");
  if(mot.length)return{k:"ri",n:"En riesgo",m:mot.join(" · ")};
  return{k:"ok",n:"En término",m:""}}
function semHtml(s){return'<span class="sem '+s.k+'" title="'+esc(s.m)+'">'+esc(s.n)+'</span>'}
function pintarLateBar(){var b=$("lateBar"),n=S.ready&&S.view!=="ped"?atrasadas().length:0;b.hidden=!n;
  if(n)b.innerHTML='⚠ <b>'+n+'</b> '+(n===1?'tarea atrasada':'tareas atrasadas')+' sin terminar <button type="button" class="btn sm" data-late="1">Ver</button>'}
/* lista de atrasadas: ordenada por fecha de fin (la más vieja primero), filtrable por persona y puesto, con tilde de terminada */
function abrirAtrasos(){S.lf=S.lf||{p:"",s:""};pintarAtrasos();$("ldlg").showModal()}
function pintarAtrasos(){var all=atrasadas(),f=S.lf,ps={},ss={};
  all.forEach(function(t){nombres(t.quien).forEach(function(n){ps[n]=1});ss[t.sector]=secNombre(t.sector)});
  if(f.p)ps[f.p]=1;if(f.s)ss[f.s]=secNombre(f.s);
  var ls=all.filter(function(t){return(!f.p||nombres(t.quien).indexOf(f.p)>=0)&&(!f.s||t.sector===f.s)});
  var op=function(v,txt,sel){return'<option value="'+esc(v)+'"'+(v===sel?' selected':'')+'>'+esc(txt)+'</option>'};
  $("ldlgB").innerHTML='<h2>Tareas atrasadas</h2><p class="sub">Tareas de producción cuya fecha de fin ya pasó y no están tildadas como terminadas, de la más vieja a la más nueva. Tildá las que ya están hechas; tocá la fila para abrir la tarea.</p>'+
    '<div class="bar2"><select id="lfP" aria-label="Persona">'+op("","Todas las personas",f.p)+Object.keys(ps).sort(function(a,b){return a.localeCompare(b,"es")}).map(function(n){return op(n,n,f.p)}).join("")+'</select>'+
    '<select id="lfS" aria-label="Puesto">'+op("","Todos los puestos",f.s)+Object.keys(ss).sort(function(a,b){return ss[a].localeCompare(ss[b],"es")}).map(function(k){return op(k,ss[k],f.s)}).join("")+'</select>'+
    '<span class="sub" style="margin:0">'+ls.length+(ls.length===all.length?'':' de '+all.length)+'</span></div>'+
    (ls.length?'<table class="ptab"><thead><tr><th>Terminada</th><th>Fin</th><th>Atraso</th><th>Quién</th><th>Puesto</th><th>Pedido</th></tr></thead><tbody>'+ls.map(function(t){var d=diasAtraso(t),pm=puedeMarcar(t);
      return'<tr data-tid="'+esc(t.id)+'" style="cursor:pointer"><td>'+(pm?'<span class="hx" data-lh="'+esc(t.id)+'" role="checkbox" aria-checked="false" aria-label="Marcar terminada"></span>':'')+'</td><td>'+esc(dmy(finK(t)))+'</td><td><b style="color:#c0392b">'+d+(d===1?' día':' días')+'</b></td><td class="per">'+(t.quien?esc(nombres(t.quien).join(", ")):'<span class="sin">sin asignar</span>')+'</td><td>'+esc(secNombre(t.sector))+'</td><td>'+esc(t.trabajo)+'</td></tr>'}).join("")+'</tbody></table>':'<p class="sub">No hay tareas atrasadas'+(all.length?' con ese filtro':'')+'.</p>')+
    '<div class="acts"><button type="button" class="btn pri" data-lc="1">Cerrar</button></div>'}
function terminarAtrasada(id){var t=(S.tareas||[]).filter(function(x){return x.id===id})[0];if(!t)return;var pm=t.mods;
  t.hecho=true;if(t.mods)t.mods=modsTxt(modsDe(t).map(function(m){m.h=true;return m}));render();pintarAtrasos();
  api("hecho",{id:id,hecho:true,liviano:true}).then(function(){if($("ldlg").open)pintarAtrasos()},function(){t.hecho=false;t.mods=pm;render();if($("ldlg").open)pintarAtrasos();toast("No se pudo marcar la tarea.")})}
$("lateBar").addEventListener("click",function(e){if(e.target.closest("[data-late]"))abrirAtrasos()});
$("ldlg").addEventListener("change",function(e){if(e.target.id==="lfP")S.lf.p=e.target.value;else if(e.target.id==="lfS")S.lf.s=e.target.value;else return;pintarAtrasos()});
$("ldlg").addEventListener("click",function(e){if(e.target.closest("[data-lc]")){$("ldlg").close();return}
  var lh=e.target.closest("[data-lh]");if(lh){terminarAtrasada(lh.dataset.lh);return}
  var tr=e.target.closest("tr[data-tid]");if(tr){var t=(S.todas||[]).filter(function(x){return x.id===tr.dataset.tid})[0];if(t){$("ldlg").close();openTask(t,false)}}});
