/* Vista previa: dibuja lo mismo que el PDF sobre <canvas>; mide el texto con jsPDF para que corte las líneas igual. */
function Lienzo(W,H,cont,ref){this.W=W;this.H=H;this.cont=cont;this.ref=ref;this.K=3*Math.min(2,window.devicePixelRatio||1);this.n=0;this.st={f:"normal",sz:10,tc:0,dc:0,fc:0,lw:.2,dash:[]};this.addPage()}
Lienzo.prototype={
  addPage:function(){var c=document.createElement("canvas");c.width=Math.round(this.W*this.K);c.height=Math.round(this.H*this.K);if(this.W<this.H)c.className="vert";this.cont.appendChild(c);this.c=c.getContext("2d");this.c.fillStyle="#fff";this.c.fillRect(0,0,c.width,c.height);this.n++;return this},
  gris:function(v){return"rgb("+v+","+v+","+v+")"},
  setFont:function(f,st){this.st.f=st||"normal";this.ref.setFont(f,st);return this},
  setFontSize:function(z){this.st.sz=z;this.ref.setFontSize(z);return this},
  setTextColor:function(v){this.st.tc=v;return this},setDrawColor:function(v){this.st.dc=v;return this},setFillColor:function(v){this.st.fc=v;return this},
  setLineWidth:function(w){this.st.lw=w;return this},setLineDashPattern:function(a){this.st.dash=a||[];return this},
  splitTextToSize:function(t,w){return this.ref.splitTextToSize(t,w)},getTextWidth:function(t){return this.ref.getTextWidth(t)},
  trazo:function(){var c=this.c,K=this.K;c.strokeStyle=this.gris(this.st.dc);c.lineWidth=Math.max(1,this.st.lw*K);c.setLineDash(this.st.dash.map(function(x){return x*K}))},
  rect:function(x,y,w,h,m){var c=this.c,K=this.K;m=m||"S";if(m.indexOf("F")>=0){c.fillStyle=this.gris(this.st.fc);c.fillRect(x*K,y*K,w*K,h*K)}if(m==="S"||m.indexOf("D")>=0){this.trazo();c.strokeRect(x*K,y*K,w*K,h*K)}return this},
  line:function(a,b,x,y){var c=this.c,K=this.K;this.trazo();c.beginPath();c.moveTo(a*K,b*K);c.lineTo(x*K,y*K);c.stroke();return this},
  text:function(t,x,y){var c=this.c,K=this.K,st=this.st.f,pt=this.st.sz*0.3528;c.setLineDash([]);c.fillStyle=this.gris(this.st.tc);
    c.font=(st.indexOf("italic")>=0?"italic ":"")+(st.indexOf("bold")>=0?"bold ":"")+(pt*K).toFixed(2)+"px Helvetica, Arial, sans-serif";
    (Array.isArray(t)?t:[t]).forEach(function(l,i){c.fillText(String(l),x*K,(y+i*pt*1.15)*K)});return this}
};
function previa(){
  var box=$("ePrev");box.innerHTML="";$("ePrevN").textContent="";
  if(!(window.jspdf&&window.jspdf.jsPDF)){$("ePrevW").hidden=true;return}
  $("ePrevW").hidden=false;$("eErr").textContent="";var x=prep();if(!x)return;
  var o=expOpts(),d=dims(o);
  try{var L=new Lienzo(d[0],d[1],box,nuevoPdf(o));generar(L,o,$("eDesde").value,$("eHasta").value);$("ePrevN").textContent=L.n===1?"1 hoja":L.n+" hojas"}
  catch(e){box.textContent="No se pudo armar la vista previa."}
}
var tPrev=0;function pedirPrevia(){clearTimeout(tPrev);tPrev=setTimeout(previa,150)}
["eGal","ePer","eDesde","eHasta","eOri","eInst","eVac"].forEach(function(id){$(id).addEventListener("change",pedirPrevia)});
$("eVista").addEventListener("change",function(){$("eOri").value=oriDef(this.value);visOpts();pedirPrevia()});
$("eXlsx").addEventListener("click",function(){
  var x=prep();if(!x)return;var o=expOpts(),a=$("eDesde").value,b=$("eHasta").value,wb=XLSX.utils.book_new(),gs=galsDe(o.sel);
  var usados={};function hoja(n){n=String(n).replace(/[\[\]:*?\/\\]/g," ").slice(0,28)||"Plan";var k=n,i=2;while(usados[k.toLowerCase()])k=n+" "+(i++);usados[k.toLowerCase()]=1;return k}
  conOpts(o,function(){gs.forEach(function(gv){S.gal=gv;persDe(o,a,b).forEach(function(pn){XOPT.persona=pn;var bl=bloques(o.v,a,b);
    if((o.sel==="each-s"||o.per==="each")&&!bl.some(function(b){return b.body.some(function(r){return r.slice(1).some(function(c){return String(c||"").trim()})})}))return;
    var aoa=[[pn?"SILMAD - Tareas de "+pn+" - del "+dmy(a)+" al "+dmy(b):x.title+alcance(o.v,gv)],[]];
    bl.forEach(function(b){aoa.push(b.head);b.body.forEach(function(r){aoa.push(r)});aoa.push([])});
    var ws=XLSX.utils.aoa_to_sheet(aoa);ws["!cols"]=(bl[0]?bl[0].head:[0]).map(function(_,i){return{wch:i===0&&o.v!=="inst"?22:34}});
    XLSX.utils.book_append_sheet(wb,ws,hoja(pn||(gv.indexOf("s:")===0?secNombre(gv.slice(2)):gs.length>1?"Galpón "+gv:"Plan")))});XOPT.persona=null})});
  if(!wb.SheetNames.length){$("eErr").textContent="No hay tareas en ese período.";return}
  guardarPrefsExp(o);save(nombreArch(x,o)+".xlsx",XLSX.write(wb,{type:"array",bookType:"xlsx"}));
});