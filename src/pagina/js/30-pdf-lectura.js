/* lectura del PDF con pdf.js */
var PDFJS="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
function cargarPdfJs(){if(window.pdfjsLib)return Promise.resolve();return new Promise(function(ok,ko){var sc=document.createElement("script");sc.src=PDFJS+"pdf.min.js";sc.onload=function(){window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS+"pdf.worker.min.js";ok()};sc.onerror=function(){ko({message:"No se pudo cargar el lector de PDF."})};document.head.appendChild(sc)})}
function lineas(items){var ls=[];items.slice().sort(function(a,b){return b.y-a.y||a.x-b.x}).forEach(function(it){var l=ls[ls.length-1];if(l&&Math.abs(l.y-it.y)<=2.5)l.it.push(it);else ls.push({y:it.y,it:[it]})});
  return ls.map(function(l){l.it.sort(function(a,b){return a.x-b.x});return{y:l.y,txt:l.it.map(function(i){return i.s}).join(" ").replace(/\s+/g," ").trim(),it:l.it}})}
var MARCA=/^[☑☒✓✔✗✘■▣◉⬛✅xX]$/,CAJA=/^[☐□▢⬜❏❑◻]$/;
function leerPdfPedido(bytes){
  return cargarPdfJs().then(function(){return window.pdfjsLib.getDocument({data:bytes}).promise}).then(function(doc){
    var out={modulos:[],paginas:[],procesos:{encontrado:false,ids:[]}},vis={},n=doc.numPages,ch=Promise.resolve();
    for(var pn=1;pn<=n;pn++)(function(pn){ch=ch.then(function(){return doc.getPage(pn).then(function(pg){return pg.getTextContent().then(function(tc){
      var its=tc.items.filter(function(i){return i.str&&i.str.trim()}).map(function(i){return{s:i.str,x:i.transform[4],y:i.transform[5],w:i.width||0,f:i.fontName}});
      var lm=its.filter(function(i){return/Lista de Muebles/i.test(i.s)})[0],pr=its.filter(function(i){return/PROCESOS DEL PEDIDO/i.test(i.s)})[0],tareas=[];
      if(pr)tareas.push(procesosDe(pg,its,pr).then(function(r){out.procesos=r}));
      if(lm){var x0=lm.x-5,xmax=Infinity;if(pr&&pr.x>lm.x)xmax=pr.x-4;
        var fin=its.filter(function(i){return i.y<lm.y-2&&i.x>=x0&&i.x<xmax&&/^(Total|Lista de Corte)/i.test(i.s.trim())}).sort(function(a,b){return b.y-a.y})[0],ymin=fin?fin.y+1:-1;
        lineas(its.filter(function(i){return i.y<lm.y-2&&i.y>ymin&&i.x>=x0&&i.x<xmax})).forEach(function(l){
          var m=l.txt.match(/^(.*?)\s+(\d+(?:[.,]\d+)?)\s+(\d+(?:[.,]\d+)?)\s+(\d+(?:[.,]\d+)?)\s+(\d+)(?:\s.*)?$/);if(!m||/^(Nombre|Altura)/i.test(m[1]))return;
          var nom=m[1].trim(),q=Math.max(1,Math.min(20,+m[5]||1)),f=function(v){return String(+String(v).replace(",","."))};if(vis[nom])return;vis[nom]=1;
          for(var k=1;k<=q;k++)out.modulos.push({m:q>1?nom+" ("+k+" de "+q+")":nom,a:f(m[2]),b:f(m[3]),c:f(m[4])})});
        if(out.paginas.indexOf(pn)<0)out.paginas.push(pn)}
      return Promise.all(tareas)})})})})(pn);
    return ch.then(function(){return out})})}
function procesosDe(pg,its,pr){
  var reg=its.filter(function(i){return i.x>=pr.x-6&&i.y<pr.y-1&&i.y>pr.y-260&&i!==pr}),secs=sectores(),cand=[];
  reg.forEach(function(i){var t=i.s.trim(),g=t.charAt(0),rest=t;var mk=null;
    if(MARCA.test(g)&&t.length>1&&/\s/.test(t.charAt(1))){mk=true;rest=t.slice(1).trim()}else if(CAJA.test(g)){mk=false;rest=t.slice(1).trim()}
    var s=secs.filter(function(x){return norm(x.nombre)===norm(rest)})[0];if(!s)return;
    if(mk===null){var vec=reg.filter(function(o){return o!==i&&Math.abs(o.y-i.y)<4&&o.x<i.x&&i.x-o.x<25&&o.s.trim().length===1})[0];if(vec)mk=MARCA.test(vec.s.trim())?true:CAJA.test(vec.s.trim())?false:null}
    cand.push({id:s.id,mk:mk,f:i.f})});
  if(cand.some(function(c){return c.mk!==null}))return Promise.resolve({encontrado:true,ids:cand.filter(function(c){return c.mk}).map(function(c){return c.id})});
  return pg.getOperatorList().then(function(){var nf={};cand.forEach(function(c){try{var o=pg.commonObjs.get(c.f);nf[c.f]=/bold|black|heavy|semibold/i.test(o&&o.name||"")}catch(e){nf[c.f]=false}});
    var b=cand.filter(function(c){return nf[c.f]});return{encontrado:true,ids:(b.length&&b.length<cand.length?b:cand).map(function(c){return c.id})}},function(){return{encontrado:true,ids:cand.map(function(c){return c.id})}})}