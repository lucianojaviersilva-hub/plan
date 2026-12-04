(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var DN=["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
var DEF_SEC=["Diseño","Corte","Filos","CNC","Pintura","Armado","CC"];
var S={view:"semana",anchor:new Date(),cli:"",tareas:[],cfg:null,ready:false,ro:false,editId:null,delArmed:false,sel:[],defSel:"",cols:{},clis:[],user:null,v:"",gal:"",usuarios:[],url:""};
var PAL=["#d62728","#f57c00","#f2c200","#8fc31f","#1b8a3a","#12a594","#29b6f6","#1565c0","#3f3d9e","#8e44ad","#d81b9a","#f48fb1","#8d5a3b","#c9a36b","#78858b"];
var db=null,PL=[];

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function p2(n){return(n<10?"0":"")+n}
function iso(d){return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate())}
function parse(s){var a=String(s).split("-");return new Date(+a[0],+a[1]-1,+a[2])}
function addD(d,n){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()+n);return x}
function monday(d){return addD(d,-((d.getDay()+6)%7))}
function dm(d){return p2(d.getDate())+"/"+p2(d.getMonth()+1)}
function sab(){return!!(S.cfg&&String(S.cfg.sabados||"")==="1")}
function habil(d){return d.getDay()!==0&&(d.getDay()!==6||sab())}
function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").trim()}
function slug(s){return norm(s).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"sector"}
function sectores(){return S.cfg&&Array.isArray(S.cfg.sectores)&&S.cfg.sectores.length?S.cfg.sectores:DEF_SEC.map(function(n){return{id:slug(n),nombre:n,resp:""}})}
function ferRaw(){return S.cfg&&Array.isArray(S.cfg.feriados)?S.cfg.feriados:[]}
function cierres(){return(S.cfg&&Array.isArray(S.cfg.cierres)?S.cfg.cierres:[]).filter(function(c){return c&&c.desde&&c.hasta&&c.hasta>=c.desde})}
/* Días sin actividad: feriados sueltos más cada día de un cierre o vacaciones. */
var NL={src:0,list:[],tag:{}};
function noLab(){if(NL.src!==S.cfg){var tag={};
  cierres().forEach(function(c){var d=parse(c.desde),e=parse(c.hasta),n=0;while(d<=e&&n<370){tag[iso(d)]=String(c.nombre||"cerrado").toLowerCase();d=addD(d,1);n++}});
  ferRaw().forEach(function(k){tag[k]="feriado"});NL={src:S.cfg,list:Object.keys(tag),tag:tag}}return NL}
function feriados(){return noLab().list}
function etiq(k){return noLab().tag[k]||""}
function instDef(){return S.cfg&&typeof S.cfg.instaladores==="string"?S.cfg.instaladores:""}
function tercDef(){return S.cfg&&typeof S.cfg.terceros==="string"?S.cfg.terceros:""}
function otras(){return(S.cfg&&Array.isArray(S.cfg.personas)?S.cfg.personas:[]).map(function(p){return typeof p==="string"?p:(p&&p.nombre)||""}).filter(Boolean)}
function sec(id){return sectores().filter(function(x){return x.id===id})[0]}
function secNombre(id){var s=sec(id);return s?s.nombre:"Sin sector"}
function nombres(q){return String(q||"").split(/\s*[,\/+]\s*|\s+y\s+/).map(function(x){return x.trim()}).filter(Boolean)}
function uniq(a){var seen={},o=[];a.forEach(function(n){var k=norm(n);if(k&&!seen[k]){seen[k]=1;o.push(n)}});return o}
function gente(){var a=[];sectores().forEach(function(s){a=a.concat(nombres(s.resp))});return uniq(a.concat(nombres(instDef()),nombres(tercDef()),otras()))}
function hash(s){var k=norm(s),h=0;for(var i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))%360;return h}
function hueP(n){var k=norm(n);for(var i=0;i<PL.length;i++)if(norm(PL[i])===k)return Math.round((i*137.5)%360);return hash(n)}
function cliente(t){if(t.cliente)return String(t.cliente).trim();var s=String(t.trabajo||"");return(s.indexOf(":")>0?s.split(":")[0]:s.split(" - ")[0]).trim()}
function cliC(t){var c=cliente(t);return S.cols[slug(c)]||"hsl("+hash(c)+" 25% 55%)"}
function clientes(){var m={};S.tareas.forEach(function(t){var c=cliente(t);if(c&&!m[norm(c)])m[norm(c)]=c});return Object.keys(m).sort().map(function(k){return m[k]})}
function on(day,t){return t.desde<=day&&day<=(t.hasta||t.desde)}
function gInst(){return String((S.cfg&&S.cfg.galponInst)||"")}
function gDe(t){if(t.tipo==="inst")return gInst();var s=sec(t.sector);return s?String(s.g||""):""}
function sDe(t){return t.tipo==="inst"?"inst":(t.sector||"")}
function enAmbito(g,sid){var u=S.user;if(!u)return false;return(String(g||"")!==""&&String(u.galpon||"")===String(g))||(!!u.sector&&u.sector===sid)}
function puede(g,sid){var u=S.user;if(!u)return false;if(u.rol==="admin"||u.rol==="editor")return true;return u.rol==="encargado"&&enAmbito(g,sid)}
function propia(t){var u=S.user;if(!u||u.rol==="lector")return false;var n=norm(u.nombre);return!!n&&nombres(t.quien).some(function(x){return norm(x)===n})}
function puedeMarcar(t){var u=S.user;return!!u&&S.ready&&(puede(gDe(t),sDe(t))||(u.rol==="marcador"&&enAmbito(gDe(t),sDe(t)))||propia(t))}
/* encargados que reciben el aviso cuando se tilda una tarea del sector */
function avisaA(g,sid){return(S.gente||[]).filter(function(x){return x.rol==="encargado"&&((String(g||"")!==""&&String(x.galpon||"")===String(g))||(!!x.sector&&x.sector===sid))}).map(function(x){return x.nombre})}
function enGal(g,sid){if(!S.gal)return true;if(S.gal.indexOf("s:")===0)return sid===S.gal.slice(2);return sid==="inst"||String(g||"")===""||String(g)===S.gal}
function pasaCli(t){return!S.cli||norm(cliente(t))===S.cli}
function pasa(t){return(!S.cli||norm(cliente(t))===S.cli)&&enGal(gDe(t),sDe(t))}
function sortT(a,b){return(a.tipo===b.tipo?0:a.tipo==="inst"?-1:1)||String(a.trabajo).localeCompare(String(b.trabajo))}
function toast(m){var t=$("toast");t.textContent=m;t.hidden=false;clearTimeout(toast.x);toast.x=setTimeout(function(){t.hidden=true},3200)}

function pills(q){var ns=nombres(q);return ns.length?ns.map(function(n){return'<span class="pill" style="--h:'+hueP(n)+'">'+esc(n)+'</span>'}).join(""):'<span class="pill falta">¿quién?</span>'}
/* Ubica cada tarea como una barra sobre los días visibles que ocupa y le asigna un carril para que no se pisen. */
function lay(keys,ts){
  var items=[];
  ts.forEach(function(t){var s=-1,e=-1;keys.forEach(function(k,i){if(on(k,t)){if(s<0)s=i;e=i}});
    if(s>=0)items.push({t:t,s:s,e:e,pre:t.desde<keys[s],post:(t.hasta||t.desde)>keys[e]})});
  items.sort(function(a,b){return a.s-b.s||(b.e-b.s)-(a.e-a.s)||sortT(a.t,b.t)});
  var ends=[];items.forEach(function(it){var l=0;while(l<ends.length&&ends[l]>=it.s)l++;ends[l]=it.e;it.lane=l});
  return{items:items,L:ends.length};
}
function chip(it,modo,col,row){
  var t=it.t,ns=nombres(t.quien),h,top;
  var ins=t.tipo==="inst",st=ins?(t.conf?'<span class="st ok">✓ Confirmada</span>':'<span class="st no">Tentativa</span>')+(t.terc?'<span class="st te">Tercerizada</span>':''):"";
  h=cliC(t);
  var pm=puedeMarcar(t),box=(pm||t.hecho)?'<span class="hx'+(t.hecho?' on':'')+'"'+(pm?' data-hecho="'+esc(t.id)+'" role="checkbox" aria-checked="'+(!!t.hecho)+'" aria-label="Terminada"':'')+'>'+(t.hecho?'✓':'')+'</span>':'';
  if(modo==="lugar"){top='<span class="pill neu">'+esc(t.tipo==="inst"?(t.terc?"Inst. tercerizada":"Instalación"):secNombre(t.sector))+'</span>'}
  else{top=pills(t.quien)}
  var lt=atrasada(t);if(lt)st+='<span class="st lt">Atrasada '+diasAtraso(t)+'d</span>';
  return '<button class="chip'+(t.hecho?' done':'')+(lt?' late':'')+(ins&&!t.conf?' tent':'')+(it.pre?' pre':'')+(it.post?' post':'')+'" data-id="'+esc(t.id)+'" style="--c:'+h+';grid-column:'+(col+it.s)+' / span '+(it.e-it.s+1)+';grid-row:'+(row+it.lane)+'" title="'+esc(t.nota||"")+'">'+
    box+'<span class="who">'+top+'</span><span class="t">'+(it.pre?'‹ ':'')+esc(t.trabajo)+(it.post?' ›':'')+'</span>'+st+(t.nota?'<span class="nt">'+esc(t.nota)+'</span>':'')+modsHtml(t,pm)+'</button>';
}