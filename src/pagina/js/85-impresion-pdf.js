/* PDF dibujado a mano: una tarea por recuadro, con quien la hace primero. */
function pdfTablas(v,a,b){
  var out=[],fer=feriados();
  if(v==="inst"){
    var m=monday(parse(a)),e=parse(b),rows=[],ts=S.tareas.filter(function(t){return t.tipo==="inst"&&pasaCli(t)&&(t.hasta||t.desde)>=a&&t.desde<=b});
    while(m<=e){var days=[];for(var j=0;j<(sab()?6:5);j++)days.push(addD(m,j));var keys=days.map(iso),L=lay(keys,ts);
      rows.push({fechas:days.map(function(d){var k=iso(d);return dm(d)+(fer.indexOf(k)>=0?"  "+etiq(k).toUpperCase():"")}),gris:keys.map(function(k){return fer.indexOf(k)>=0||k<a||k>b}),items:L.items,L:L.L});m=addD(m,7)}
    out.push({modo:"inst",cols:[1,2,3,4,5,6].slice(0,sab()?6:5).map(function(i){return DN[i]}),rows:rows});
  }else{
    var per=v==="persona",all=habiles(a,b),rws=per?rowsPersona(all.map(iso)):rowsSemana();
    for(var i=0;i<all.length;i+=5){(function(days){var keys=days.map(iso);
      out.push({modo:per?"per":"prod",cols:days.map(function(d){return DN[d.getDay()]+" "+dm(d)+(fer.indexOf(iso(d))>=0?" ("+etiq(iso(d))+")":"")}),
        gris:keys.map(function(k){return fer.indexOf(k)>=0}),
        rows:(function(){var rr=rws.map(function(r){var L=lay(keys,S.tareas.filter(function(t){return r.pred(t)&&pasa(t)}));return{label:r.label,items:L.items,L:L.L}});
          if(XOPT&&!XOPT.vac&&!XOPT.persona){rr=rr.filter(function(r){return r.items.length});if(!rr.length)rr=[{label:"Sin tareas",items:[],L:[]}]}return rr})()})})(all.slice(i,i+5))}
  }
  return out;
}
function pdfLineas(doc,it,modo,w){
  var t=it.t,L=[],p=partes(t),q=nombres(t.quien).join(", ").toUpperCase()||"SIN ASIGNAR",cp=(it.pre?"< ":"")+p.c+(p.r?" - "+p.r:"")+(it.post?" >":"");
  function add(x,st,sz){doc.setFont("helvetica",st);doc.setFontSize(sz);doc.splitTextToSize(String(x),w).forEach(function(l){L.push({x:l,st:st,sz:sz})})}
  if(modo==="per")add(t.tipo==="inst"?(t.terc?"INST. TERCERIZADA":"INSTALACIÓN"):secNombre(t.sector).toUpperCase(),"bold",10);
  if(modo==="inst"){add(cp,"bold",10);add(q,"normal",9.5)}
  else{if(modo!=="per")add(q,"bold",10.5);add(cp,"normal",9.5)}
  if(t.nota)add(t.nota,"italic",9);
  var ms=modsDe(t);if(ms.length)add("Mód.: "+ms.map(function(m){return m.m+(m.h?" (ok)":"")}).join(", "),"bold",8.5);
  if(t.tipo==="inst")add((t.conf?"CONFIRMADA":"TENTATIVA")+(t.terc?" - TERCERIZADA":""),"bold",7.5);
  if(t.hecho)add("TERMINADA","bold",7.5);
  return L;
}
function pdfDibujar(doc,tablas,titulo,nueva,PW,PH,y0){
  var M=8,W=PW-2*M,y=0,sig=!!y0&&y0<PH-60;
  function lh(sz){return sz*0.3528*1.2}
  function encabezado(T,primera){
    if(primera){var tt=12;if(sig){doc.setLineDashPattern([2,1.5],0);doc.setDrawColor(120);doc.setLineWidth(.3);doc.line(M,y0+5,PW-M,y0+5);doc.setLineDashPattern([],0);tt=y0+13}doc.setFont("helvetica","bold");doc.setFontSize(13);doc.setTextColor(0);doc.text(titulo,M,tt);y=tt+4}else y=M;
    var wl=T.modo==="inst"?0:(PW<250?25:30),cw=(W-wl)/T.cols.length;
    doc.setLineDashPattern([],0);doc.setDrawColor(70);doc.setLineWidth(.25);doc.setFont("helvetica","bold");doc.setFontSize(10);
    if(wl){doc.setFillColor(215);doc.rect(M,y,wl,7,"FD");doc.text(T.modo==="per"?"PERSONA":"SECTOR",M+1.5,y+4.8)}
    T.cols.forEach(function(c,i){doc.setFillColor(215);doc.rect(M+wl+i*cw,y,cw,7,"FD");doc.text(String(c).toUpperCase(),M+wl+i*cw+1.5,y+4.8)});
    y+=7;return{wl:wl,cw:cw};
  }
  tablas.forEach(function(T,ti){
    if(ti>0||(nueva&&!sig))doc.addPage();
    var g=encabezado(T,true);sig=false;var inst=T.modo==="inst",box=inst?0:4.4,top=inst?6.5:1.2;
    T.rows.forEach(function(R){
      var lanes=[];
      R.items.forEach(function(it){var w=(it.e-it.s+1)*g.cw-2-1.6-2.4-box;it.L=pdfLineas(doc,it,T.modo,w);it.h=it.L.reduce(function(a,l){return a+lh(l.sz)},0)+2.2;lanes[it.lane]=Math.max(lanes[it.lane]||0,it.h)});
      var hh=top+lanes.reduce(function(a,x){return a+x+1.2},0)+.6,minH=inst?22:9.5;
      if(g.wl){var lt=String(R.label).toUpperCase(),lz=10;doc.setFont("helvetica","bold");while(lz>7&&lt.split(/\s+/).some(function(w){doc.setFontSize(lz);return doc.getTextWidth(w)>g.wl-3}))lz-=.5;doc.setFontSize(lz);var lab=doc.splitTextToSize(lt,g.wl-3);minH=Math.max(minH,lab.length*lh(lz)+3)}
      hh=Math.max(hh,minH);
      if(y+hh>PH-M&&y>30){doc.addPage();g=encabezado(T,false)}
      doc.setLineDashPattern([],0);doc.setDrawColor(70);doc.setLineWidth(.25);doc.setTextColor(0);
      if(g.wl){doc.setFillColor(236);doc.rect(M,y,g.wl,hh,"FD");doc.setFont("helvetica","bold");doc.setFontSize(lz);doc.text(lab,M+1.5,y+4.6)}
      T.cols.forEach(function(c,i){var gr=(R.gris||T.gris||[])[i];if(gr){doc.setFillColor(238);doc.rect(M+g.wl+i*g.cw,y,g.cw,hh,"FD")}else doc.rect(M+g.wl+i*g.cw,y,g.cw,hh,"S");
        if(inst){doc.setFont("helvetica","bold");doc.setFontSize(9.5);doc.text(R.fechas[i],M+g.wl+i*g.cw+1.5,y+4.4)}});
      var ly=y+top,off=[];lanes.forEach(function(x,i){off[i]=ly;ly+=x+1.2});
      R.items.forEach(function(it){
        var bx=M+g.wl+it.s*g.cw+1,bw=(it.e-it.s+1)*g.cw-2,by=off[it.lane],bh=it.h,t=it.t;
        doc.setFillColor(255);doc.setDrawColor(40);doc.setLineWidth(.3);
        if(t.tipo==="inst"&&!t.conf)doc.setLineDashPattern([1.4,1],0);else doc.setLineDashPattern([],0);
        doc.rect(bx,by,bw,bh,"FD");doc.setLineDashPattern([],0);
        doc.setFillColor(t.tipo==="inst"&&!t.conf?150:0);doc.rect(bx,by,1.6,bh,"F");
        if(box){doc.setLineWidth(.35);doc.rect(bx+2.6,by+1.3,3,3,"S");if(t.hecho){doc.line(bx+2.6,by+1.3,bx+5.6,by+4.3);doc.line(bx+5.6,by+1.3,bx+2.6,by+4.3)}}
        var ty=by+1.1;it.L.forEach(function(l){doc.setFont("helvetica",l.st);doc.setFontSize(l.sz);ty+=lh(l.sz);doc.text(l.x,bx+1.6+1.4+box,ty-lh(l.sz)*.24)});
      });
      y+=hh;
    });
  });
  return y;
}
$("ePdf").addEventListener("click",function(){
  var x=prep();if(!x)return;var o=expOpts(),doc=nuevoPdf(o);generar(doc,o,$("eDesde").value,$("eHasta").value);
  guardarPrefsExp(o);save(nombreArch(x,o)+".pdf",doc.output("arraybuffer"));
});
$("eImp").addEventListener("click",function(){
  var x=prep();if(!x)return;var o=expOpts(),doc=nuevoPdf(o);generar(doc,o,$("eDesde").value,$("eHasta").value);guardarPrefsExp(o);
  doc.autoPrint();var w=null;try{w=window.open(doc.output("bloburl"),"_blank")}catch(e){}
  if(w)$("exp").close();else toast("El navegador bloqueó la ventana. Usá Descargar PDF e imprimilo desde ahí.");
});
