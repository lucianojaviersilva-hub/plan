/* ---------- exportar ---------- */
function txt(t,pref){var p=partes(t);return(pref?pref+": ":"")+(nombres(t.quien).join(", ").toUpperCase()||"SIN ASIGNAR")+" | "+p.c+(p.r?" - "+p.r:"")+(t.nota?" | "+t.nota:"")+(modsDe(t).length?" | Módulos: "+modsDe(t).map(function(m){return m.m+(m.h?" (ok)":"")}).join(", "):"")+(t.tipo==="inst"?(t.conf?" [confirmada]":" [tentativa]")+(t.terc?" [tercerizada]":""):"")+(t.hecho?" [terminada]":"")}
function dmy(k){var d=parse(k);return dm(d)+"/"+d.getFullYear()}
function habiles(a,b){var o=[],d=parse(a),e=parse(b);while(d<=e){if(habil(d))o.push(d);d=addD(d,1)}return o}
function celda(k,pred,pref,f){f=f||pasa;return S.tareas.filter(function(t){return on(k,t)&&pred(t)&&f(t)}).sort(sortT).map(function(t){return txt(t,pref?(t.tipo==="inst"?(t.terc?"Inst. tercerizada":"Instalación"):secNombre(t.sector)):"")}).join("\n")}
function bloques(vista,a,b){
  var out=[],fer=feriados();
  if(vista==="inst"){
    var m=monday(parse(a)),e=parse(b),body=[],esInst=function(t){return t.tipo==="inst"};
    while(m<=e){var row=[];for(var j=0;j<6;j++){var d=addD(m,j),k=iso(d);row.push(k<a||k>b?"":dm(d)+(fer.indexOf(k)>=0?" "+etiq(k).toUpperCase():"")+"\n"+celda(k,esInst,false,pasaCli))}body.push(row);m=addD(m,7)}
    out.push({head:[1,2,3,4,5,6].map(function(i){return DN[i]}),body:body});
  }else{
    var per=vista==="persona",all=habiles(a,b),rows=per?rowsPersona(all.map(iso)):rowsSemana();
    for(var i=0;i<all.length;i+=5){(function(days){var keys=days.map(iso);
      out.push({head:[per?"Persona":"Sector"].concat(days.map(function(d){return DN[d.getDay()]+" "+dm(d)+(fer.indexOf(iso(d))>=0?" ("+etiq(iso(d))+")":"")})),
        body:rows.map(function(r){return[r.label].concat(keys.map(function(k){return celda(k,r.pred,per)}))})})})(all.slice(i,i+5))}
  }
  return out;
}
$("bExp").addEventListener("click",function(){
  var a,b;if(S.view==="inst"){var w=semanas4();a=w[0][0];b=w[3][w[3].length-1]}else{var d=dias5();a=d[0];b=d[d.length-1]}
  $("eVista").value=S.view==="dia"?"semana":S.view;$("eDesde").value=iso(a);$("eHasta").value=iso(b);$("eErr").textContent="";
  var f=$("filtro");$("eNota").textContent=S.cli?"Se exporta solo el cliente filtrado: "+f.options[f.selectedIndex].text+".":"Se exportan todos los clientes. Para exportar uno solo, elegilo antes en el filtro de clientes.";
  $("eXlsx").hidden=!window.XLSX;$("ePdf").hidden=!(window.jspdf&&window.jspdf.jsPDF);$("eGal").value="cur";$("ePer").value="";listasExp();$("eImp").hidden=$("ePdf").hidden;
  var pe=prefsExp();$("eOri").value=oriDef($("eVista").value);$("eInst").checked=pe.inst!==false;$("eVac").checked=!!pe.vac;visOpts();
  $("exp").showModal();previa();
});
$("eCan").addEventListener("click",function(){$("exp").close()});
function prep(){
  var v=$("eVista").value,a=$("eDesde").value,b=$("eHasta").value;
  if(!a||!b){$("eErr").textContent="Completá las dos fechas.";return null}
  if(b<a){$("eErr").textContent="La fecha final es anterior a la inicial.";return null}
  if((parse(b)-parse(a))/864e5>92){$("eErr").textContent="El período máximo es de 3 meses.";return null}
  var bl=bloques(v,a,b);if(!bl.length){$("eErr").textContent="Ese período no tiene días hábiles.";return null}
  var f=$("filtro"),nom={semana:"Producción",inst:"Instalaciones",persona:"Por persona"}[v];
  return{v:v,bl:bl,title:"SILMAD - "+nom+" del "+dmy(a)+" al "+dmy(b)+(S.cli?" - "+f.options[f.selectedIndex].text:""),file:slug(nom)+"-"+a+"-a-"+b+(S.cli?"-"+slug(S.cli):"")};
}
function save(name,data){$("exp").close();try{var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data]));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.parentNode.removeChild(a)},3000);toast("Archivo descargado")}catch(e){toast("No se pudo exportar desde este dispositivo.")}}
function expOpts(){var v=$("eVista").value;return{v:v,ori:$("eOri").value,inst:$("eInst").checked,vac:$("eVac").checked,sel:v==="inst"?"cur":$("eGal").value,per:v==="persona"?$("ePer").value:""}}
function galsDe(sel){return sel==="all"?[""]:sel==="1"?["1"]:sel==="2"?["2"]:sel==="12"?["1","2"]:sel==="each-s"?sectores().map(function(x){return"s:"+x.id}):sel.indexOf("s:")===0?[sel]:[S.gal]}
/* personas a imprimir: null = todas juntas; "each" = las que tienen tareas en el período (con el filtro de galpón/sector vigente) */
function persDe(o,a,b){if(o.v!=="persona"||!o.per)return[null];if(o.per!=="each")return[o.per];var ks=habiles(a,b).map(iso),px=XOPT;XOPT={inst:o.inst,vac:true};try{return rowsPersona(ks).filter(function(r){return r.label!=="Sin asignar"&&S.tareas.some(function(t){return r.pred(t)&&pasa(t)&&ks.some(function(k){return on(k,t)})})}).map(function(r){return r.label})}finally{XOPT=px}}
function tieneTareas(tabs){return tabs.some(function(T){return T.rows.some(function(r){return r.items&&r.items.length})})}
function alcance(v,gv){return v==="inst"||!gv?"":gv.indexOf("s:")===0?" - "+(gv==="s:inst"?"Instalación":secNombre(gv.slice(2))):" - Galpón "+gv}
function conOpts(o,fn){var prev=S.gal,px=XOPT;XOPT=o;try{return fn()}finally{S.gal=prev;XOPT=px}}
function prefsExp(){try{return JSON.parse(localStorage.getItem("pl-exp")||"{}")||{}}catch(e){return{}}}
function guardarPrefsExp(o){var p=prefsExp();p.ori=p.ori||{};p.ori[o.v]=o.ori;if(o.v!=="inst"){p.inst=o.inst;p.vac=o.vac}try{localStorage.setItem("pl-exp",JSON.stringify(p))}catch(e){}}
function oriDef(v){var p=prefsExp();return p.ori&&p.ori[v]||(v==="inst"?"h":"v")}
function visOpts(){var v=$("eVista").value,i=v==="inst";$("eGalW").hidden=i;$("eInstW").hidden=i;$("eVacW").hidden=i;$("ePerW").hidden=v!=="persona"}
function listasExp(){var gs=$("eGal").value,ps=$("ePer").value;
  $("eGalS").innerHTML=sectores().map(function(x){return'<option value="s:'+esc(x.id)+'">'+esc(x.nombre)+'</option>'}).join("");
  $("ePerS").innerHTML=PL.slice().sort(function(a,b){return a.localeCompare(b,"es")}).map(function(n){return'<option value="'+esc(n)+'">'+esc(n)+'</option>'}).join("");
  $("eGal").value=gs||"cur";if(!$("eGal").value)$("eGal").value="cur";$("ePer").value=ps;if($("ePer").value!==ps)$("ePer").value=""}
function dims(o){return o.ori==="h"?[297,210]:[210,297]}
function nuevoPdf(o){return new window.jspdf.jsPDF({orientation:o.ori==="h"?"landscape":"portrait",unit:"mm",format:"a4"})}
function generar(doc,o,a,b){
  var d=dims(o),f=$("filtro"),nom={semana:"Producción",inst:"Instalaciones",persona:"Por persona"}[o.v],n=0;
  var varias=o.sel==="each-s"||o.per==="each",yy=0;
  conOpts(o,function(){galsDe(o.sel).forEach(function(gv){S.gal=gv;persDe(o,a,b).forEach(function(pn){XOPT.persona=pn;
    var tabs=pdfTablas(o.v,a,b);if(varias&&!tieneTareas(tabs))return;
    yy=pdfDibujar(doc,tabs,"SILMAD - "+(pn?"Tareas de "+pn.toUpperCase():nom+alcance(o.v,gv))+" - del "+dmy(a)+" al "+dmy(b)+(S.cli?" - "+f.options[f.selectedIndex].text:""),n>0,d[0],d[1],o.per==="each"&&n>0?yy:0);n++})});XOPT.persona=null});
  if(!n)pdfDibujar(doc,[{modo:"prod",cols:["Sin tareas en ese período"],rows:[]}],"SILMAD - "+nom+" - del "+dmy(a)+" al "+dmy(b),false,d[0],d[1]);
  return n;
}
function nombreArch(x,o){var sel=o.sel.indexOf("s:")===0?o.sel.slice(2):o.sel==="each-s"?"por-sector":o.sel==="12"?"galpon-1-y-2":o.sel==="all"?"":"galpon-"+o.sel;return x.file+(o.v==="inst"||o.sel==="cur"||!sel?"":"-"+sel)+(o.per?"-"+(o.per==="each"?"por-persona":slug(o.per)):"")}