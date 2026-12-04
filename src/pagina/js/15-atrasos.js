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
function abrirAtrasos(){var ls=atrasadas();
  $("ldlgB").innerHTML='<h2>Tareas atrasadas</h2><p class="sub">Tareas de producción cuya fecha de fin ya pasó y no están tildadas como terminadas. Tocá una fila para abrirla.</p>'+
    (ls.length?'<table class="ptab"><thead><tr><th>Pedido</th><th>Sector</th><th>Quién</th><th>Fin</th><th>Atraso</th></tr></thead><tbody>'+ls.map(function(t){var d=diasAtraso(t);
      return'<tr data-tid="'+esc(t.id)+'" style="cursor:pointer"><td>'+esc(t.trabajo)+'</td><td>'+esc(secNombre(t.sector))+'</td><td class="per">'+(t.quien?esc(nombres(t.quien).join(", ")):'<span class="sin">sin asignar</span>')+'</td><td>'+esc(dmy(finK(t)))+'</td><td><b style="color:#c0392b">'+d+(d===1?' día':' días')+'</b></td></tr>'}).join("")+'</tbody></table>':'<p class="sub">No hay tareas atrasadas.</p>')+
    '<div class="acts"><button type="button" class="btn pri" data-lc="1">Cerrar</button></div>';
  $("ldlg").showModal()}
$("lateBar").addEventListener("click",function(e){if(e.target.closest("[data-late]"))abrirAtrasos()});
$("ldlg").addEventListener("click",function(e){if(e.target.closest("[data-lc]")){$("ldlg").close();return}
  var tr=e.target.closest("tr[data-tid]");if(tr){var t=(S.todas||[]).filter(function(x){return x.id===tr.dataset.tid})[0];if(t){$("ldlg").close();openTask(t,false)}}});
