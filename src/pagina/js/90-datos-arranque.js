/* ---------- datos ---------- */
function showMsg(t){var m=$("msg");m.textContent=t||"";m.hidden=!t}
var API="https://script.google.com/macros/s/AKfycbzJnFlUX3N9e7y2WsQWQVfbv9Q5Q2YcVoIwRt-TQ0yzs5YSNWU6HrJCb3Ejtnsynfn3/exec",STO="",CODE=(function(){var c="";try{var q=new URLSearchParams(location.search);c=(q.get("u")||"").replace(/[^A-Za-z0-9_-]/g,"").slice(0,40);
  if(q.has("u")){q.delete("u");var r=q.toString();history.replaceState(null,"",location.pathname+(r?"?"+r:"")+location.hash)}}catch(e){}return c})(),ROLES={admin:"administra",editor:"edita todo",encargado:"encargado",marcador:"marca terminado",lector:"solo ve"};
try{STO=localStorage.getItem("pl-cod")||""}catch(e){}
if(!CODE){CODE=STO;STO=""}
try{var v=localStorage.getItem("pl-view2");if(v==="mi"||v==="dia"||v==="semana"||v==="inst"||v==="persona"||v==="mod"||v==="ped")S.view=v;else S.view="mi"}catch(e){S.view="mi"}
db={collection:function(){return{doc:function(id){return{set:function(d){return api("tarea",{id:id||"",t:d})},delete:function(){return api("borrar",{id:id})}}}}}};
var fallos=0;
/* una lectura que salió antes de un cambio (o mientras otro está en curso) trae datos viejos: no se aplica,
   así un tilde no "se destilda" cuando coincide con la actualización automática */
var REQ=0,ULT_CAMBIO=0,EN_CURSO=0,LECT={cargar:1,pdfs:1,pdf:1,historial:1,agenda:1};
function api(a,d,quiet){var id=++REQ,cambio=!LECT[a];if(cambio){ULT_CAMBIO=id;EN_CURSO++}
  var fin=function(){if(cambio)EN_CURSO--};
  return fetch(API,{method:"POST",body:JSON.stringify({u:CODE,a:a,d:d||null,v:S.v})}).then(function(x){return x.json()}).then(function(r){fin();
    if(r&&r.ok){fallos=0;var vieja=EN_CURSO>0||ULT_CAMBIO>id;if(r.datos&&!vieja)aplicar(r.datos);return r}
    if(r&&r.err==="codigo"){fallos++;if(!quiet||fallos>=3)pedirCodigo(CODE?"Esa clave no es válida. Pedile la tuya a quien administra el plan.":"")}
    throw {code:r&&r.err==="permiso"?"invalid_argument":(r&&r.err)||"unavailable",message:r&&r.err==="error"?r.msg:""};
  },function(){fin();throw {code:"unavailable"}})}
function aplicar(D){
  S.user=D.user;S.v=D.v;S.url=location.origin+location.pathname;S.usuarios=D.usuarios||[];S.cfg=D.config;
  var m={},l=[];(D.clientes||[]).forEach(function(c){if(c.nombre&&c.c){m[slug(c.nombre)]=c.c;l.push({id:slug(c.nombre),nombre:c.nombre,c:c.c})}});
  l.sort(function(a,b){return a.nombre.localeCompare(b.nombre)});S.cols=m;S.clis=l;
  S.mis=D.mis||[];
  S.todas=(D.tareas||[]).map(function(t){t.trabajo=t.cliente+(t.ref?": "+t.ref:"");return t}).filter(function(x){return x.id&&x.cliente});S.tareas=S.todas.filter(function(x){return x.desde});S.pedidos=D.pedidos||[];S.gente=D.gente||[];S.avisos=D.avisos||[];
  S.ro=S.user.rol==="lector";
  if(!S.ready){S.ready=true;S.gal=S.user.sector?"s:"+S.user.sector:String(S.user.galpon||"")}
  $("bCfg").hidden=S.user.rol!=="admin";$("bExp").hidden=false;
  $("quien").textContent=S.user.nombre+" · "+(ROLES[S.user.rol]||S.user.rol)+(S.user.sector?" · "+(S.user.sector==="inst"?"Instalación":secNombre(S.user.sector)):(S.user.galpon?" · galpón "+S.user.galpon:""));$("bSal").hidden=false;
  showMsg("");render();mostrarAvisos();
}
$("bSal").addEventListener("click",function(){CODE="";try{localStorage.removeItem("pl-cod")}catch(e){}S.user=null;S.ready=false;S.tareas=[];S.v="";S.gal="";
  $("quien").textContent="";$("bSal").hidden=true;$("bCfg").hidden=true;render();$("lCod").value="";pedirCodigo("")});
function pedirCodigo(msg){$("lErr").textContent=msg||"";if(!$("log").open)$("log").showModal()}
$("log").addEventListener("cancel",function(e){e.preventDefault()});
$("logF").addEventListener("submit",function(e){e.preventDefault();var c=$("lCod").value.trim();if(!c)return;CODE=c;S.v="";
  api("cargar").then(function(){try{localStorage.setItem("pl-cod",CODE)}catch(e){}$("log").close()},function(er){if(er.code!=="codigo")$("lErr").textContent="No se pudo conectar. Probá de nuevo."})});
function refrescar(){if(CODE&&S.ready&&!document.hidden&&!$("cfg").open)api("cargar",null,true).then(function(){},function(){})}
render();
function arrancar(){
  if(!CODE){pedirCodigo("");return}
  api("cargar",null,true).then(function(){try{localStorage.setItem("pl-cod",CODE)}catch(e){}},function(er){
    if(er.code==="codigo"&&STO&&STO!==CODE){CODE=STO;STO="";fallos=0;arrancar()}
    else if(er.code==="codigo"){fallos=0;pedirCodigo("Esa clave no es válida. Pedile la tuya a quien administra el plan.")}
    else showMsg("No se pudo leer el plan. Revisá la conexión y recargá la página.")})}
arrancar();
setInterval(refrescar,45000);
document.addEventListener("visibilitychange",refrescar);
})();