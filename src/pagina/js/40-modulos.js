/* ---------- módulos ---------- */
function modsDe(t){return String(t.mods||"").split(";").map(function(x){var p=x.split("|");return{m:String(p[0]||"").trim(),h:p[1]==="1",f:p[2]||"",p:p[3]||""}}).filter(function(x){return x.m})}
function modsTxt(a){return a.map(function(x){return String(x.m).replace(/[|;]/g," ").trim()+"|"+(x.h?"1":"0")}).join(";")}
function parseMods(s){var out=[],vis={};function add(x){x=String(x).trim();var k=x.toLowerCase();if(x&&!vis[k]){vis[k]=1;out.push(x)}}
  String(s||"").split(/[,;\n]+/).forEach(function(tok){tok=tok.trim();if(!tok)return;
    var r=tok.match(/^([A-Za-z]*)\s*(\d+)\s*(?:-|a|al|hasta)\s*[A-Za-z]*\s*(\d+)$/i),pf;
    if(r){pf=r[1]||"M";var a=+r[2],b=+r[3];if(b>=a&&b-a<80){for(var i=a;i<=b;i++)add(pf+i);return}}
    r=tok.match(/^([A-Za-z]*)\s*(\d+)((?:\s*\/\s*\d+)+)$/);
    if(r){pf=r[1]||"M";add(pf+r[2]);r[3].split("/").forEach(function(n){n=n.trim();if(n)add(pf+n)});return}
    add(/^\d+$/.test(tok)?"M"+tok:tok)});
  return out.slice(0,80)}
function modsHtml(t,pm){var ms=modsDe(t);if(!ms.length)return"";
  return'<span class="mods">'+ms.map(function(m){return'<span class="md'+(m.h?' on':'')+'"'+(pm?' data-mod="'+esc(m.m)+'" data-tid="'+esc(t.id)+'" role="checkbox" aria-checked="'+m.h+'" aria-label="Módulo '+esc(m.m)+' terminado"':'')+'>'+esc(m.m)+'</span>'}).join("")+'</span>'}
function toggleMod(id,m){var t=S.tareas.filter(function(x){return x.id===id})[0];if(!t)return;
  var ms=modsDe(t),x=ms.filter(function(y){return y.m===m})[0];if(!x)return;var pm=t.mods,ph=t.hecho;
  x.h=!x.h;t.mods=modsTxt(ms);t.hecho=ms.every(function(y){return y.h});render();
  api("hecho",{id:id,mod:m,hecho:x.h,liviano:true}).then(function(){},function(){t.mods=pm;t.hecho=ph;render();toast("No se pudo marcar el módulo.")})}
function modRows(a,b){var rows=[];
  S.tareas.filter(function(t){return t.tipo==="prod"&&pasa(t)&&(t.hasta||t.desde)>=a&&t.desde<=b&&(modsDe(t).length||t.sector==="armado")}).forEach(function(t){
    var ms=modsDe(t);if(!ms.length)rows.push({t:t,m:null});else ms.forEach(function(m){rows.push({t:t,m:m})})});
  function k(r){return[r.t.desde,nombres(r.t.quien).join(", ").toLowerCase()||"~",cliente(r.t).toLowerCase(),String(r.t.ref||"").toLowerCase()]}
  return rows.sort(function(x,y){var a=k(x),b=k(y);for(var i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]<b[i]?-1:1;
    return String(x.m?x.m.m:"").localeCompare(String(y.m?y.m.m:""),"es",{numeric:true})})}
function finTxt(x,h){return h&&x.f?' <span class="sub" style="margin:0" title="'+esc(x.p?'por '+x.p:'')+'">'+esc(dmy(x.f.slice(0,10)))+'</span>':''}
function fechaR(t){return t.desde===(t.hasta||t.desde)?dm(parse(t.desde)):dm(parse(t.desde))+" al "+dm(parse(t.hasta))}
function semMod(){var m=monday(S.anchor);return{m:m,a:iso(m),b:iso(addD(m,6))}}
function renderMod(){
  var w=semMod(),rows=modRows(w.a,w.b),g=$("grid");g.classList.remove("uno");g.style.gridTemplateColumns="minmax(0,1fr)";
  $("period").textContent="Módulos por persona, "+dm(w.m)+" al "+dm(addD(w.m,6))+"/"+addD(w.m,6).getFullYear();
  var falt=rows.filter(function(r){return r.m&&!r.m.h}).length,sin=rows.filter(function(r){return!r.m}).length,prev="",h="";
  rows.forEach(function(r){var t=r.t,pm=puedeMarcar(t),ns=nombres(t.quien).join(", "),key=t.desde+"|"+ns,box;
    if(r.m)box='<span class="hx'+(r.m.h?' on':'')+'"'+(pm?' data-mod="'+esc(r.m.m)+'" data-tid="'+esc(t.id)+'" role="checkbox" aria-checked="'+r.m.h+'" aria-label="Módulo terminado"':'')+'>'+(r.m.h?'✓':'')+'</span>';
    else box='<span class="hx'+(t.hecho?' on':'')+'"'+(pm?' data-hecho="'+esc(t.id)+'" role="checkbox" aria-checked="'+(!!t.hecho)+'" aria-label="Tarea terminada"':'')+'>'+(t.hecho?'✓':'')+'</span>';
    h+='<tr data-id="'+esc(t.id)+'" class="'+(prev&&key!==prev?'sep ':'')+((r.m?r.m.h:t.hecho)?'ok':'')+'"><td>'+esc(fechaR(t))+'</td><td class="per">'+(ns?esc(ns):'<span class="sin">sin asignar</span>')+'</td><td>'+esc(cliente(t))+'</td><td>'+esc(t.ref||"")+'</td><td>'+esc(secNombre(t.sector))+'</td><td class="mo">'+(r.m?esc(r.m.m):'<span class="sin">sin módulos cargados</span>')+'</td><td>'+esc(t.nota||"")+'</td><td style="white-space:nowrap">'+box+finTxt(r.m||{f:t.finEl,p:t.finPor},(r.m?r.m.h:t.hecho))+'</td></tr>';prev=key});
  g.innerHTML='<div><div class="pbar"><button class="btn" data-act="mxls">Excel</button><button class="btn" data-act="mpdf">PDF</button><span class="sub">'+rows.filter(function(r){return r.m}).length+' módulos · '+falt+' sin terminar'+(sin?' · '+sin+(sin===1?' tarea de Armado sin módulos cargados':' tareas de Armado sin módulos cargados'):'')+'</span></div>'+
    (rows.length?'<table class="ptab"><thead><tr><th>Fecha</th><th>Persona</th><th>Cliente</th><th>Pedido</th><th>Sector</th><th>Módulo</th><th>Nota</th><th>Hecho</th></tr></thead><tbody>'+h+'</tbody></table>':'<p style="padding:14px" class="sub">No hay tareas de Armado ni módulos cargados en esta semana.</p>')+'</div>';
  $("note").textContent="Una fila por módulo. Salen las tareas de Armado y cualquier tarea que tenga módulos cargados. Para cargarlos, abrí la tarea y completá Módulos (por ejemplo M1, M2 o M1-M8). Tocá el cuadrado para marcar el módulo terminado; cuando están todos, la tarea queda terminada.";
}
function modExcel(){var w=semMod(),rows=modRows(w.a,w.b);if(!window.XLSX){toast("No se pudo cargar Excel.");return}
  var aoa=[["SILMAD - Módulos por persona - del "+dmy(w.a)+" al "+dmy(w.b)],[],["Desde","Hasta","Persona","Cliente","Pedido","Sector","Módulo","Nota","Terminado"]];
  rows.forEach(function(r){var t=r.t;aoa.push([dmy(t.desde),dmy(t.hasta||t.desde),nombres(t.quien).join(", "),cliente(t),t.ref||"",secNombre(t.sector),r.m?r.m.m:"(sin módulos cargados)",t.nota||"",(r.m?r.m.h:t.hecho)?"Sí":""])});
  var ws=XLSX.utils.aoa_to_sheet(aoa),wb=XLSX.utils.book_new();ws["!cols"]=[10,10,22,16,28,14,16,30,10].map(function(x){return{wch:x}});XLSX.utils.book_append_sheet(wb,ws,"Módulos");
  save("silmad-modulos-"+w.a+".xlsx",XLSX.write(wb,{type:"array",bookType:"xlsx"}))}
function modPdf(){var w=semMod(),rows=modRows(w.a,w.b);if(!(window.jspdf&&window.jspdf.jsPDF)){toast("No se pudo cargar el PDF.");return}
  var doc=new window.jspdf.jsPDF({orientation:"portrait",unit:"mm",format:"a4"}),M=8,PH=297,y=0,
    C=[{n:"FECHA",w:20},{n:"PERSONA",w:34},{n:"CLIENTE",w:24},{n:"PEDIDO",w:38},{n:"MÓDULO",w:30},{n:"NOTA",w:38},{n:"OK",w:10}];
  function head(){doc.setFont("helvetica","bold");doc.setFontSize(9);doc.setFillColor(215);doc.setDrawColor(70);doc.setLineWidth(.25);var x=M;C.forEach(function(c){doc.setFillColor(215);doc.rect(x,y,c.w,7,"FD");doc.setTextColor(0);doc.text(c.n,x+1.5,y+4.8);x+=c.w});y+=7}
  doc.setFont("helvetica","bold");doc.setFontSize(13);doc.text("SILMAD - Módulos por persona - del "+dmy(w.a)+" al "+dmy(w.b)+(S.cli?" - "+$("filtro").options[$("filtro").selectedIndex].text:""),M,12);y=16;head();
  var prev="";
  rows.forEach(function(r){var t=r.t,ns=nombres(t.quien).join(", "),vals=[fechaR(t),(ns||"sin asignar").toUpperCase(),cliente(t),t.ref||"",r.m?r.m.m:"sin módulos",t.nota||"",""],st=["normal","bold","normal","normal","bold","italic","normal"],L=[],hh=0;
    vals.forEach(function(v,i){doc.setFont("helvetica",st[i]);doc.setFontSize(9.5);L[i]=doc.splitTextToSize(String(v),C[i].w-3);hh=Math.max(hh,L[i].length)});hh=hh*4.1+3;
    if(y+hh>PH-M){doc.addPage();y=M;head();prev=""}
    var key=t.desde+"|"+ns;if(prev&&key!==prev){doc.setDrawColor(0);doc.setLineWidth(.7);doc.line(M,y,M+194,y)}prev=key;
    var x=M;doc.setDrawColor(70);doc.setLineWidth(.25);
    C.forEach(function(c,i){doc.rect(x,y,c.w,hh,"S");doc.setFont("helvetica",st[i]);doc.setFontSize(9.5);doc.setTextColor(0);doc.text(L[i],x+1.5,y+4.6);x+=c.w});
    var bx=M+194-10+3.2,by=y+1.6,done=r.m?r.m.h:t.hecho;doc.setLineWidth(.35);doc.rect(bx,by,3.6,3.6,"S");if(done){doc.line(bx,by,bx+3.6,by+3.6);doc.line(bx+3.6,by,bx,by+3.6)}
    y+=hh});
  if(!rows.length){doc.setFont("helvetica","normal");doc.setFontSize(10);doc.text("No hay tareas de Armado ni módulos cargados en esta semana.",M,y+6)}
  save("silmad-modulos-"+w.a+".pdf",doc.output("arraybuffer"))}