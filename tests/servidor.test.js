const fs=require('fs');
function Sheet(name,data){this.name=name;this.d=data||[];this.max=Math.max(1000,this.d.length)}
Sheet.prototype={getLastColumn(){return this.d.reduce((m,r)=>Math.max(m,r.length),0)},getMaxColumns(){return 26},insertColumnsAfter(){},getDataRange(){const s=this;return{getValues:()=>s.d.map(r=>r.slice())}},getLastRow(){let n=this.d.length;while(n>0&&this.d[n-1].join('')==='')n--;return n},
 getMaxRows(){return this.max},insertRowsAfter(a,n){this.max+=n},clearContents(){this.d=[]},deleteRow(r){this.d.splice(r-1,1)},setName(n){this.name=n},
 getRange(r,c,nr,nc){const s=this;const o={setNumberFormat(){return o},setFontWeight(){return o},clearContents(){for(let i=0;i<nr;i++){const row=s.d[r-1+i];if(row)for(let j=0;j<nc;j++)row[c-1+j]=''}return o},
   setValues(v){if(r+nr-1>s.max)throw new Error('fuera de rango');for(let i=0;i<nr;i++){while(s.d.length<r+i)s.d.push([]);const row=s.d[r-1+i];for(let j=0;j<nc;j++)row[c-1+j]=v[i][j]}return o},
   getValues(){const out=[];for(let i=0;i<nr;i++){const row=s.d[r-1+i]||[];const x=[];for(let j=0;j<nc;j++)x.push(row[c-1+j]===undefined?'':row[c-1+j]);out.push(x)}return out}};return o}};
const csv=fs.readFileSync(require('path').join(__dirname,'fixtures/tareas.csv'),'utf8').trim().split('\n').map(l=>l.split(','));
// simulate CSV conversion: dates become Date objects
const conv=csv.map((r,i)=>i?r.map((v,j)=>(j===6||j===7)?new Date(v+'T00:00:00'):v):r);
const sheets=[new Sheet('Planificación SILMAD - datos',conv)];
const props={};
global.SpreadsheetApp={openById:()=>({getSheetByName:n=>sheets.find(s=>s.name===n)||null,insertSheet:n=>{const s=new Sheet(n);sheets.push(s);return s},getSheets:()=>sheets,getSpreadsheetTimeZone:()=>'America/Argentina/Buenos_Aires'})};
global.Utilities={formatDate:(d,tz,f)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+(f&&f.includes('HH')?' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'):''),getUuid:()=>require('crypto').randomUUID()};
global.PropertiesService={getScriptProperties:()=>({getProperty:k=>props[k]||null,setProperty:(k,v)=>{props[k]=v}})};
global.Utilities.parseDate=(t,tz,f)=>{const[a,b]=t.split(' ');const[y,m,d]=a.split('-').map(Number);const[h,mi]=(b||'00:00').split(':').map(Number);return new Date(y,m-1,d,h,mi)};
const CAL=[];global.CalendarApp={getDefaultCalendar:()=>({getName:()=>'cal',getId:()=>'dueno@silmad.com',getEvents:(a,b)=>CAL.filter(e=>e.ini>=a&&e.ini<=b).map(e=>({getId:()=>e.id,getTitle:()=>e.t,getStartTime:()=>e.ini,getEndTime:()=>e.fin,isAllDayEvent:()=>false,getLocation:()=>'',getGuestList:()=>e.g.map(m=>({getEmail:()=>m})),getMyStatus:()=>e.st||'OWNER'})),
  createEvent:(t,ini,fin,o)=>{const e={id:'ev'+(CAL.length+1),t,ini,fin,g:(o.guests||'').split(',').filter(Boolean),o};CAL.push(e);return{getId:()=>e.id}}})};
global.LockService={getScriptLock:()=>({waitLock(){},releaseLock(){}})};
global.ScriptApp={getService:()=>({getUrl:()=>'https://script.google.com/x/exec'})};
const app=(new Function((function(){const p=require('path'),fs=require('fs'),R=p.join(__dirname,'..');let c=fs.readFileSync(p.join(R,'dist/Codigo.gs'),'utf8');const seed=fs.readFileSync(p.join(__dirname,'fixtures/seed.json'),'utf8');c=c.replace(/^var SEED=.*;$/m,()=>'var SEED='+JSON.stringify(JSON.parse(seed))+';');return c})()+'\n;return {api:api_,instalar:instalar_};'))();
const assert=require('assert');
console.log(app.instalar());
assert.deepStrictEqual(sheets.map(s=>s.name),['Tareas','Historial','Avisos','Pedidos','Clientes','Sectores','Config','Feriados','Cierres','Usuarios','MisTareas']);
const cod=sheets.find(s=>s.name==='Usuarios').d[1][1];
assert.strictEqual(app.api({u:'zzz',a:'cargar'}).err,'codigo');
let r=app.api({u:cod,a:'cargar'});assert(r.ok);const D=r.datos;
assert.strictEqual(D.tareas.length,33);assert.strictEqual(D.tareas[0].desde,'2026-11-02');assert.strictEqual(D.tareas.find(t=>t.id==='i06').conf,true);
assert.strictEqual(D.config.sectores.find(s=>s.id==='enchapados').g,'1');assert.strictEqual(D.config.galponInst,'1');assert.strictEqual(D.clientes.length,9);assert.strictEqual(D.usuarios.length,1);
// nueva tarea
r=app.api({u:cod,a:'tarea',d:{id:'',t:{tipo:'prod',cliente:'Cliente 5',ref:'OC 9',sector:'armado',quien:'Persona 10',desde:'2026-11-11',hasta:'2026-11-12',nota:''}}});
assert(r.ok,JSON.stringify(r));assert.strictEqual(r.datos.tareas.length,34);const nt=r.datos.tareas.find(t=>t.ref==='OC 9');assert(nt&&nt.sector==='armado');
// editar
r=app.api({u:cod,a:'tarea',d:{id:nt.id,t:{tipo:'prod',cliente:'Cliente 5',ref:'OC 9b',sector:'corte',quien:'Persona 7',desde:'2026-11-11',hasta:'2026-11-11'}}});
assert(r.ok&&r.datos.tareas.length===34&&r.datos.tareas.find(t=>t.id===nt.id).ref==='OC 9b');
// usuarios y permisos
const us=[{nombre:'Luciano',codigo:cod,rol:'admin',galpon:''},{nombre:'Enc1',codigo:'enc111',rol:'encargado',galpon:'1'},{nombre:'Enc2',codigo:'enc222',rol:'encargado',galpon:'2'},{nombre:'Lec',codigo:'lec333',rol:'lector',galpon:''}];
const cfg={sectores:D.config.sectores,instaladores:D.config.instaladores,terceros:D.config.terceros,personas:D.config.personas,feriados:D.config.feriados,cierres:D.config.cierres,galponInst:'1',clientes:D.clientes,usuarios:us,mio:cod};
r=app.api({u:cod,a:'config',d:cfg});assert(r.ok,JSON.stringify(r));assert.strictEqual(r.datos.usuarios.length,4);assert.strictEqual(r.datos.config.sectores.length,D.config.sectores.length);assert.strictEqual(r.datos.clientes[0].c,D.clientes[0].c);
assert.strictEqual(app.api({u:'enc111',a:'config',d:cfg}).err,'permiso');
const T=(sec,tipo)=>({id:'',t:{tipo:tipo||'prod',cliente:'Cliente 6',ref:'x',sector:sec,quien:'',desde:'2026-11-13',hasta:'2026-11-13'}});
assert(app.api({u:'enc111',a:'tarea',d:T('corte')}).ok);
assert.strictEqual(app.api({u:'enc111',a:'tarea',d:T('armado')}).err,'permiso');
assert(app.api({u:'enc111',a:'tarea',d:T('','inst')}).ok);
assert.strictEqual(app.api({u:'enc222',a:'tarea',d:T('','inst')}).err,'permiso');
assert(app.api({u:'enc222',a:'tarea',d:T('armado')}).ok);
assert.strictEqual(app.api({u:'lec333',a:'tarea',d:T('corte')}).err,'permiso');
assert.strictEqual(app.api({u:'enc222',a:'borrar',d:{id:nt.id}}).err,'permiso'); // corte = galpón 1
assert.strictEqual(app.api({u:'enc222',a:'tarea',d:{id:nt.id,t:T('armado').t}}).err,'permiso'); // no puede mover una ajena
r=app.api({u:'enc111',a:'borrar',d:{id:nt.id}});assert(r.ok&&!r.datos.tareas.find(t=>t.id===nt.id));
assert.strictEqual(r.datos.usuarios.length,0);assert.strictEqual(r.datos.user.galpon,'1');
assert.strictEqual(app.api({u:cod,a:'tarea',d:{id:'',t:{tipo:'prod',cliente:'',desde:'2026-11-13'}}}).err,'error');
us.push({nombre:'Dis',codigo:'dis444',rol:'marcador',galpon:'',sector:'diseno'});cfg.usuarios=us;r=app.api({u:cod,a:'config',d:cfg});assert(r.ok,JSON.stringify(r));
r=app.api({u:cod,a:'tarea',d:T('diseno')});const dt=r.datos.tareas.find(t=>t.sector==='diseno');assert(dt&&dt.hecho===false);
assert.strictEqual(app.api({u:'dis444',a:'tarea',d:T('diseno')}).err,'permiso');
r=app.api({u:'dis444',a:'hecho',d:{id:dt.id,hecho:true}});assert(r.ok&&r.datos.tareas.find(t=>t.id===dt.id).hecho===true&&r.datos.user.sector==='diseno',JSON.stringify(r).slice(0,300));
const ct=r.datos.tareas.find(t=>t.sector==='corte');assert.strictEqual(app.api({u:'dis444',a:'hecho',d:{id:ct.id,hecho:true}}).err,'permiso');
assert(app.api({u:'enc111',a:'hecho',d:{id:ct.id,hecho:true}}).ok);assert.strictEqual(app.api({u:'lec333',a:'hecho',d:{id:ct.id,hecho:false}}).err,'permiso');
assert.strictEqual(app.api({u:cod,a:'config',d:Object.assign({},cfg,{usuarios:us.concat([{nombre:'X',codigo:'abc',rol:'lector'}])})}).err,'error');
assert.strictEqual(sheets.find(s=>s.name==='Tareas').d[0][11],'hecha');assert.strictEqual(sheets.find(s=>s.name==='Usuarios').d[0][4],'sector');
// reinstalar no pisa nada
const antes=JSON.stringify(sheets.map(s=>s.d));app.instalar();assert.strictEqual(JSON.stringify(sheets.map(s=>s.d)),antes);
// historial, fecha real de terminado, módulos con fecha, ID Softpedidos
{const H=()=>app.api({u:cod,a:'cargar'}).datos;
 let x=app.api({u:cod,a:'tarea',d:{id:'',t:{tipo:'prod',cliente:'Cliente 8',ref:'OC 777',sector:'armado',quien:'Persona 2',desde:'2026-11-20',hasta:'2026-11-21',mods:[{m:'M1',h:false},{m:'M2',h:false}]}}});assert(x.ok,JSON.stringify(x));
 const tk=x.datos.tareas.find(t=>t.ref==='OC 777');assert.strictEqual(tk.finEl,'');
 x=app.api({u:cod,a:'hecho',d:{id:tk.id,mod:'M1',hecho:true}});let t2=x.datos.tareas.find(t=>t.id===tk.id);assert(/^M1\|1\|\d{4}-\d\d-\d\d[ \d:]*\|/.test(t2.mods),t2.mods);assert(/M2\|0$/.test(t2.mods));
 const m1=t2.mods.split(';')[0];
 x=app.api({u:cod,a:'tarea',d:{id:tk.id,t:{tipo:'prod',cliente:'Cliente 8',ref:'OC 777',sector:'armado',quien:'Persona 3',desde:'2026-11-22',hasta:'2026-11-22',mods:[{m:'M1',h:true},{m:'M2',h:true}],hecho:true}}});assert(x.ok);
 t2=x.datos.tareas.find(t=>t.id===tk.id);assert.strictEqual(t2.mods.split(';')[0],m1,'conserva la fecha del módulo ya terminado');assert(t2.finEl&&t2.finPor,JSON.stringify(t2));
 x=app.api({u:cod,a:'pedido',d:{p:{cliente:'Cliente 8',ref:'OC 777',idsp:'P0000344'}}});assert(x.ok,JSON.stringify(x).slice(0,300));
 const pd=x.datos.pedidos.find(p=>p.ref==='OC 777'||p.referencia==='OC 777');assert(pd&&pd.idsp==='P0000344',JSON.stringify(x.datos.pedidos).slice(0,300));
 const hi=app.api({u:cod,a:'historial',d:{id:pd.id}});assert(hi.ok);const det=hi.res.map(h=>h.accion+':'+h.detalle).join('\n');
 assert(/crear:Armado/.test(det)&&/Módulo M1 terminado/.test(det)&&/fecha 2026-11-20 al 2026-11-21 → 2026-11-22/.test(det)&&/quién Persona 2 → Persona 3/.test(det)&&/terminada/.test(det)&&/crear pedido/.test(det),det);
 x=app.api({u:cod,a:'hecho',d:{id:tk.id,hecho:false}});t2=x.datos.tareas.find(t=>t.id===tk.id);assert.strictEqual(t2.finEl,'');
}
// cada armador tilda lo suyo y se avisa al encargado del galpón (armado = galpón 2 -> Enc2)
{us.push({nombre:'Persona 4',codigo:'arm555',rol:'marcador',galpon:'',sector:''});cfg.usuarios=us;assert(app.api({u:cod,a:'config',d:cfg}).ok);
 let x=app.api({u:cod,a:'tarea',d:{id:'',t:{tipo:'prod',cliente:'Cliente 9',ref:'OC 888',sector:'armado',quien:'Persona 4',desde:'2026-11-23',hasta:'2026-11-23',mods:[{m:'M1',h:false},{m:'M2',h:false}]}}});
 const tk=x.datos.tareas.find(t=>t.ref==='OC 888'),otra=x.datos.tareas.find(t=>t.sector==='corte'&&!/Persona 4/.test(t.quien||''));
 const AV=()=>app.api({u:'enc222',a:'cargar'}).datos.avisos;const n0=AV().length;
 assert(app.api({u:'arm555',a:'hecho',d:{id:tk.id,mod:'M1',hecho:true}}).ok,'tilda su propio módulo');
 assert(app.api({u:'arm555',a:'hecho',d:{id:tk.id,mod:'M2',hecho:true}}).ok);
 assert.strictEqual(app.api({u:'arm555',a:'hecho',d:{id:otra.id,hecho:true}}).err,'permiso','no tilda tareas ajenas');
 const av=AV();assert.strictEqual(av.length,n0+1,'un solo aviso que junta los dos tildes');const last=av[av.length-1].texto;
 assert(/OC 888/.test(last)&&/Módulo M1 terminado/.test(last)&&/Módulo M2 terminado/.test(last)&&/tarea terminada/.test(last),last);
 assert.strictEqual(app.api({u:'enc111',a:'cargar'}).datos.avisos.filter(a=>/OC 888/.test(a.texto)).length,0,'galpón 1 no se entera de armado');
 const mine=app.api({u:'arm555',a:'cargar'}).datos.avisos.length;assert.strictEqual(mine,0);
 assert(app.api({u:'enc222',a:'hecho',d:{id:tk.id,hecho:false}}).ok);assert.strictEqual(AV().length,n0+1,'el encargado no se avisa a sí mismo');
}
// a quién avisa: configurable por sector (Diseño -> Luciano), si no, el encargado del galpón
{const c2=JSON.parse(JSON.stringify(cfg));c2.sectores=c2.sectores.map(x=>x.id==='diseno'?Object.assign(x,{av:'luciano'}):x);c2.avisarInst='Enc2';
 let x=app.api({u:cod,a:'config',d:c2});assert(x.ok,JSON.stringify(x));assert.strictEqual(x.datos.config.sectores.find(s=>s.id==='diseno').av,'luciano');assert.strictEqual(x.datos.config.avisarInst,'Enc2');
 x=app.api({u:cod,a:'tarea',d:{id:'',t:{tipo:'prod',cliente:'Cliente 9',ref:'OC 999',sector:'diseno',quien:'Persona 4',desde:'2026-11-23',hasta:'2026-11-23'}}});
 const td=x.datos.tareas.find(t=>t.ref==='OC 999');const n0=app.api({u:cod,a:'cargar'}).datos.avisos.length;
 assert(app.api({u:'arm555',a:'hecho',d:{id:td.id,hecho:true}}).ok);
 assert.strictEqual(app.api({u:cod,a:'cargar'}).datos.avisos.length,n0+1,'Diseño avisa a Luciano');
 assert.strictEqual(app.api({u:'enc111',a:'cargar'}).datos.avisos.filter(a=>/OC 999/.test(a.texto)).length,0,'y no al encargado del galpón');
}
{const t=app.api({u:cod,a:'cargar'}).datos.tareas.find(x=>x.tipo==='prod'&&!x.hecho);const x=app.api({u:cod,a:'hecho',d:{id:t.id,hecho:true,liviano:true}});
 assert(x.ok&&!x.datos,'tilde liviano sin datos');assert(app.api({u:cod,a:'cargar'}).datos.tareas.find(y=>y.id===t.id).hecho);}
// Mi día: tareas propias (privadas) y reuniones en el calendario
{const c3=JSON.parse(JSON.stringify(cfg));c3.usuarios=us.map(x=>Object.assign({},x,x.nombre==='Enc2'?{mail:'enc2@gmail.com'}:x.nombre==='Enc1'?{mail:'',veagenda:''}:x.nombre==='Lec'?{mail:'socia@silmad.com',veagenda:'SI'}:{}));
 assert(app.api({u:cod,a:'config',d:c3}).ok);
 let x=app.api({u:'enc222',a:'mitarea',d:{fecha:'2026-12-08',texto:'Pedir tornillos'}});assert(x.ok,JSON.stringify(x));const mt=x.datos.mis[0];assert.strictEqual(mt.texto,'Pedir tornillos');
 assert.strictEqual(app.api({u:'enc111',a:'cargar'}).datos.mis.length,0,'privadas');assert.strictEqual(app.api({u:'enc111',a:'mitarea',d:{id:mt.id,hecha:true}}).err,'permiso');
 x=app.api({u:'enc222',a:'mitarea',d:{id:mt.id,hecha:true,liviano:true}});assert(x.ok&&!x.datos);assert(app.api({u:'enc222',a:'cargar'}).datos.mis[0].hecha);
 assert(app.api({u:'enc222',a:'borrarMitarea',d:{id:mt.id}}).ok);assert.strictEqual(app.api({u:'enc222',a:'cargar'}).datos.mis.length,0);
 assert.strictEqual(app.api({u:'enc222',a:'reunion',d:{titulo:'x',fecha:'2026-12-09',hora:'10:00'}}).err,'permiso','solo quien ve la agenda agenda');
 x=app.api({u:cod,a:'reunion',d:{titulo:'Encargados',fecha:'2026-12-09',hora:'10:00',dur:60,invitados:['Enc2','Enc1','Lec']}});assert(x.ok,JSON.stringify(x));
 assert.deepStrictEqual(x.res.sinMail,['Enc1']);assert.deepStrictEqual(CAL[0].g,['enc2@gmail.com','socia@silmad.com']);assert(CAL[0].o.sendInvites);
 CAL.push({id:'evp',t:'Médico',ini:new Date(2026,11,9,15,0),fin:new Date(2026,11,9,16,0),g:[]});
 const ag=u=>app.api({u,a:'agenda',d:{desde:'2026-12-08',hasta:'2026-12-14'}}).res;
 assert.deepStrictEqual(ag(cod).eventos.map(e=>e.titulo),['Encargados','Médico'],'el dueño ve todo');
 CAL.push({id:'evn',t:'Rechazada',ini:new Date(2026,11,10,9,0),fin:new Date(2026,11,10,10,0),g:[],st:'NO'});assert(!ag(cod).eventos.some(e=>e.titulo==='Rechazada'),'no muestra las rechazadas');
 assert.deepStrictEqual(ag(us.find(u=>u.nombre==='Lec').codigo).eventos.map(e=>e.titulo),['Encargados','Médico'],'la socia ve todo');
 const e2=ag('enc222');assert.deepStrictEqual(e2.eventos.map(e=>e.titulo),['Encargados'],'el encargado solo lo suyo');assert.strictEqual(e2.eventos[0].inicio,'2026-12-09 10:00');
 assert.deepStrictEqual(ag(cod).eventos[0].invitados,['Enc2','Lec']);assert(ag('enc111').sinMail);
 assert.strictEqual(app.api({u:'enc222',a:'cargar'}).datos.user.conMail,true);
}
console.log('TODO OK',app.api({u:cod,a:'cargar'}).datos.tareas.length);
