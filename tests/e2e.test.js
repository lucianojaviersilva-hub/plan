const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),assert=require('assert');
const NM=path.join(__dirname,'..','node_modules');
function Sheet(name,data){this.name=name;this.d=data||[];this.max=1000}
Sheet.prototype={getLastColumn(){return this.d.reduce((m,r)=>Math.max(m,r.length),0)},getMaxColumns(){return 26},insertColumnsAfter(){},getDataRange(){const s=this;return{getValues:()=>s.d.map(r=>r.slice())}},getLastRow(){let n=this.d.length;while(n>0&&this.d[n-1].join('')==='')n--;return n},getMaxRows(){return this.max},insertRowsAfter(a,n){this.max+=n},deleteRow(r){this.d.splice(r-1,1)},setName(n){this.name=n},
 getRange(r,c,nr,nc){const s=this;const o={setNumberFormat(){return o},setFontWeight(){return o},clearContents(){return o},setValues(v){for(let i=0;i<nr;i++){while(s.d.length<r+i)s.d.push([]);for(let j=0;j<nc;j++)s.d[r-1+i][c-1+j]=v[i][j]}return o},getValues(){const out=[];for(let i=0;i<nr;i++){const row=s.d[r-1+i]||[];const x=[];for(let j=0;j<nc;j++)x.push(row[c-1+j]===undefined?'':row[c-1+j]);out.push(x)}return out}};return o}};
const sheets=[new Sheet('x',[['a']])],props={};
global.SpreadsheetApp={openById:()=>({getSheetByName:n=>sheets.find(s=>s.name===n)||null,insertSheet:n=>{const s=new Sheet(n);sheets.push(s);return s},getSheets:()=>sheets,getSpreadsheetTimeZone:()=>'UTC'})};
const CAL=[];global.CalendarApp={getDefaultCalendar:()=>({getName:()=>'cal',getId:()=>'dueno@silmad.com',getEvents:(a,b)=>CAL.filter(e=>e.ini>=a&&e.ini<=b).map(e=>({getId:()=>e.id,getTitle:()=>e.t,getStartTime:()=>e.ini,getEndTime:()=>e.fin,isAllDayEvent:()=>false,getLocation:()=>'',getGuestList:()=>e.g.map(m=>({getEmail:()=>m}))})),
  createEvent:(t,ini,fin,o)=>{const e={id:'ev'+(CAL.length+1),t,ini,fin,g:(o.guests||'').split(',').filter(Boolean)};CAL.push(e);return{getId:()=>e.id}}})};
global.Utilities={parseDate:(t)=>{const[a,b]=t.split(' ');const[y,m,d]=a.split('-').map(Number);const[h,mi]=(b||'00:00').split(':').map(Number);return new Date(y,m-1,d,h,mi)},formatDate:(d,tz,f)=>f&&f.includes('HH')?d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'):d.toISOString().slice(0,10),getUuid:()=>require('crypto').randomUUID(),base64Encode:b=>Buffer.from(b).toString('base64')};
global.PropertiesService={getScriptProperties:()=>({getProperty:k=>props[k]||null,setProperty:(k,v)=>{props[k]=v}})};
global.LockService={getScriptLock:()=>({waitLock(){},releaseLock(){}})};global.ScriptApp={getService:()=>({getUrl:()=>'https://script.google.com/macros/s/X/exec'})};
global.ContentService={createTextOutput:x=>x,MimeType:{JSON:1}};

function It(a){let i=0;return{hasNext:()=>i<a.length,next:()=>a[i++]}}
function Fo(id,name,parent){this.id=id;this.name=name;this.parent=parent;this.fo=[];this.fi=[]}
Fo.prototype={getId(){return this.id},getName(){return this.name},getFolders(){return It(this.fo)},getFilesByType(){return It(this.fi)},getParents(){return It(this.parent?[this.parent]:[])},add(f){f.parent=this;(f instanceof Fo?this.fo:this.fi).push(f);return f}};
function Fi(id,name,path){this.id=id;this.name=name;this.path=path}
Fi.prototype={getId(){return this.id},getName(){return this.name},getSize(){return fs.statSync(this.path).size},getLastUpdated(){return new Date('2026-11-30T10:53:00Z')},getBlob(){const p=this.path;return{getBytes:()=>fs.readFileSync(p)}},getParents(){return It([this.parent])}};
const root=new Fo('root','Produccion'),cnc=root.add(new Fo('1QVL2w0A2q2qiaLNgJANQhR4d0_RkWtoY','CNC')),ld=cnc.add(new Fo('ld','Cliente 1'));
const o48=ld.add(new Fo('o48','OC 1648'));o48.add(new Fi('f48','Cliente 1 - OC 1648 FINAL.pdf',path.join(__dirname,'fixtures/pedido_demo.pdf')));
const all={};(function w(f){all[f.id]=f;(f.fo||[]).forEach(w);(f.fi||[]).forEach(x=>all[x.id]=x)})(root);
global.DriveApp={getFolderById:id=>all[id],getFileById:id=>{if(!all[id])throw new Error('no existe');return all[id]}};
global.MimeType={PDF:'application/pdf'};
const app=(new Function((function(){let c=fs.readFileSync(path.join(__dirname,'..','dist/Codigo.gs'),'utf8');return c.replace(/^var SEED=.*;$/m,()=>'var SEED='+JSON.stringify(JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/seed.json'),'utf8')))+';')})()+'\n;return {api:api_,instalar:instalar_};'))();
app.instalar();const cod=sheets.find(s=>s.name==='Usuarios').d[1][1];
sheets.find(s=>s.name==='Usuarios').d.push(['Persona 3','enc123','encargado','2','','p3@gmail.com','']);sheets.find(s=>s.name==='Usuarios').d.push(['Persona 6','lec666','lector','','','','']);
sheets.find(s=>s.name==='Tareas').d.push(['vencida1','prod','Cliente 2','Varios','corte','Persona 1','2026-11-24','2026-11-26','','','','','','']);
sheets.find(s=>s.name==='Tareas').d.push(['vencida2','prod','Cliente 3','Otros','filos','Persona 2','2026-11-19','2026-11-20','','','','','','']);
const A=k=>{const r=app.api({u:cod,a:'tarea',d:{id:'',t:k}});assert(r.ok,JSON.stringify(r))};
A({tipo:'inst',cliente:'Cliente 1',ref:'OC 1648 - Varios',quien:'Persona 5',desde:'2026-12-16',hasta:'2026-12-18',conf:true});
A({tipo:'prod',cliente:'Cliente 1',ref:'OC 1648',sector:'corte',quien:'Persona 7',desde:'2026-12-02',hasta:'2026-12-02'});
const T=()=>sheets.find(x=>x.name==='Tareas').d,PD=()=>sheets.find(x=>x.name==='Pedidos').d,AV=()=>sheets.find(x=>x.name==='Avisos').d;
function rutas(p){return p.route('**/*',r=>{const u=r.request().url();
  if(u.startsWith('file:'))return r.continue();
  const js=f=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(NM,f),'utf8')});
  if(u.includes('xlsx'))return js('xlsx/dist/xlsx.full.min.js');
  if(u.includes('pdf.worker'))return js('pdfjs-dist/build/pdf.worker.min.js');
  if(u.includes('pdf.js/'))return js('pdfjs-dist/build/pdf.min.js');
  if(u.includes('jspdf'))return js('jspdf/dist/jspdf.umd.min.js');
  if(u.includes('script.google.com')){const q=JSON.parse(r.request().postData());if(q.a==='cargar'&&globalThis.SLOW){const snap=JSON.stringify(app.api(q));return new Promise(ok=>setTimeout(ok,800)).then(()=>r.fulfill({contentType:'application/json',body:snap}))}return r.fulfill({contentType:'application/json',body:JSON.stringify(app.api(q))})}
  return r.fulfill({contentType:'text/css',body:''})})}
(async()=>{
  const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:1400,height:950}}),p=await ctx.newPage(),errs=[];
  await ctx.addInitScript('(()=>{const R=Date,f=new R(2026,11,1,9,0,0).getTime();class D extends R{constructor(...a){if(a.length===0)super(f);else super(...a)}static now(){return f}}window.Date=D})()');
  p.on('pageerror',e=>errs.push(e.message));await rutas(p);
  const URL='file://'+path.join(__dirname,'..','index.html');
  await p.goto(URL+'?u='+cod);await p.waitForTimeout(1200);
  // pedidos desde el calendario
  await p.click('[data-view="ped"]');await p.click('[data-act="importp"]');await p.waitForTimeout(1500);
  assert.strictEqual(PD().length-1,1,'se crea el pedido OC 1648');
  // leer el PDF del pedido
  await p.click('tr[data-pid] [data-act="vped"]');await p.click('[data-pa="buscar"]');await p.waitForTimeout(500);await p.click('[data-pa="leer"]');
  await p.waitForSelector('#pPdf [data-pa="aplicar"]',{timeout:60000});
  assert.strictEqual(await p.$$eval('#pPdf input[data-mod]',a=>a.length),17,'módulos de la Lista de Muebles');
  assert.strictEqual(await p.$$eval('#pPdf input[data-sec]:checked',a=>a.map(x=>x.dataset.sec).join(',')),'corte,filos,cnc1,pintura,armado,cc','procesos del cuadro');
  await p.click('[data-pa="aplicar"]');await p.waitForTimeout(800);
  const sinFecha=T().slice(1).filter(r=>!r[6]).map(r=>r[4]).sort().join(',');assert.strictEqual(sinFecha,'armado,cc,cnc1,filos,pintura','una tarea sin fecha por proceso nuevo');
  // armado masivo: dos armadores -> dos tareas
  await p.click('#pdlg tr[data-tid]:has-text("Armado")');await p.waitForTimeout(300);
  for(const n of ['Persona 3','Persona 9'])await p.click('#fTogs >> text="'+n+'"');
  await p.fill('#fDesde','2026-12-09');await p.fill('#fHasta','2026-12-10');await p.click('#bSave');await p.waitForTimeout(1200);
  assert.strictEqual(T().slice(1).filter(r=>r[4]==='armado'&&r[6]==='2026-12-09').length,2,'una tarea por armador');
  if(await p.$eval('#avsdlg',d=>d.open))await p.click('#avsNo');
  // módulos con los botones del pedido
  await p.click('[data-view="semana"]');await p.click('#bNext');await p.waitForTimeout(300);
  await p.click('.chip:has-text("Persona 3")');await p.waitForTimeout(300);
  for(const m of ['M1','M2'])await p.click('#fModP [data-m="'+m+'"]');await p.click('#bSave');await p.waitForTimeout(800);
  assert.strictEqual(T().slice(1).find(r=>r[4]==='armado'&&r[5]==='Persona 3')[12],'M1|0;M2|0');
  if(await p.$eval('#avsdlg',d=>d.open))await p.click('#avsNo');
  // aviso al cambiar la fecha de entrega
  await p.click('[data-view="inst"]');await p.waitForTimeout(300);await p.click('.chip:has-text("OC 1648")');await p.waitForTimeout(300);
  await p.fill('#fDesde','2026-12-21');await p.fill('#fHasta','2026-12-22');await p.click('#bSave');await p.waitForTimeout(1000);
  assert(await p.$eval('#avsdlg',d=>d.open),'pregunta si avisar');
  assert((await p.$$eval('#avsL input:checked',a=>a.map(x=>x.value))).includes('Persona 3'),'sugiere al encargado');
  await p.click('#avsSi');await p.waitForTimeout(600);assert.strictEqual(AV().length-1,1);
  // semáforo, ID Softpedidos e historial
  await p.click('[data-view="ped"]');await p.waitForTimeout(300);
  assert(await p.$('tr[data-pid] .sem'),'semáforo en la lista');
  await p.click('tr[data-pid] [data-act="vped"]');await p.waitForTimeout(300);
  await p.fill('#pIdsp','P0000344');await p.click('#pdlg [data-pa="guardar"]');await p.waitForTimeout(800);
  const hP=PD()[0];assert.strictEqual(PD()[1][hP.indexOf('idsp')],'P0000344','guarda el ID Softpedidos');
  await p.waitForSelector('#pHist div');const hist=await p.$eval('#pHist',e=>e.textContent);
  assert(/leer PDF|módulos · procesos/.test(hist)&&/quién/.test(hist)&&/Pedido creado|Datos del pedido/.test(hist),hist);
  await p.click('#pdlg [data-pa="cerrar"]');
  assert(await p.$eval('tr[data-pid]',e=>e.textContent.includes('P0000344')));
  // atrasos: el cartel lista las tareas vencidas sin terminar
  await p.click('[data-view="semana"]');await p.waitForTimeout(300);
  const late=await p.evaluate(()=>{const b=document.getElementById('lateBar');return b.hidden?0:+b.querySelector('b').textContent});
  assert(late>=2,'muestra el cartel de atrasadas');await p.click('#bPrev');await p.click('#bPrev');await p.waitForTimeout(300);assert(await p.$('.chip.late:has-text("Atrasada")'),'chip en rojo');
  // lista de atrasadas: orden por fecha, filtros y tilde
  await p.click('#lateBar [data-late]');assert.strictEqual(await p.$$eval('#ldlg tr[data-tid]',a=>a.length),late);
  assert.deepStrictEqual(await p.$$eval('#ldlg tr[data-tid]',a=>a.map(x=>x.dataset.tid)),['vencida2','vencida1'],'la más vieja primero');
  await p.selectOption('#lfP','Persona 1');assert.deepStrictEqual(await p.$$eval('#ldlg tr[data-tid]',a=>a.map(x=>x.dataset.tid)),['vencida1']);
  await p.selectOption('#lfP','');await p.selectOption('#lfS','filos');assert.deepStrictEqual(await p.$$eval('#ldlg tr[data-tid]',a=>a.map(x=>x.dataset.tid)),['vencida2']);
  await p.click('#ldlg [data-lh="vencida2"]');await p.waitForTimeout(600);
  assert.strictEqual(T().find(r=>r[0]==='vencida2')[11],'SI','queda terminada');assert.strictEqual(await p.$$eval('#ldlg tr[data-tid]',a=>a.length),0);
  await p.click('#ldlg [data-lc]');assert.strictEqual(await p.$eval('#lateBar b',e=>+e.textContent),late-1);
  // un tilde no se destilda si coincide con la actualización automática
  globalThis.SLOW=1;await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await p.click('.chip:has-text("Varios") .hx');await p.waitForTimeout(1500);globalThis.SLOW=0;
  assert.strictEqual(await p.$eval('.chip:has-text("Varios") .hx',e=>e.getAttribute('aria-checked')),'true','sigue tildada');
  assert.strictEqual(T().find(r=>r[0]==='vencida1')[11],'SI');
  console.log('  atrasadas en el fixture:',late);
  // configuración: a quién avisa cada sector; módulos solo en Armado
  await p.click('#bCfg');await p.waitForTimeout(300);
  const av=await p.$$eval('#cRows .crow',rs=>rs.map(r=>(r.querySelector('.sn').value||'')+'='+((r.querySelector('.avisa')||{}).textContent||'')));
  assert(av.some(x=>/^Armado=.*Automático: Persona 3/.test(x)),av.join(' | '));
  await p.click('#cTabs [data-t="Sectores"]');await p.click('#cRows .crow:has(.sn[value="Diseño"]) [data-op="av"][data-n="Luciano"]');
  assert(/^\s*$/.test(await p.$eval('#cRows .crow:has(.sn[value="Diseño"]) .av-auto',e=>e.textContent)));
  await p.click('#cfgF button[type="submit"]');await p.waitForTimeout(800);
  const SE=sheets.find(x=>x.name==='Sectores').d;assert.strictEqual(SE.find(r=>r[0]==='diseno')[SE[0].indexOf('avisar')],'Luciano','guarda a quién avisa');
  await p.click('[data-view="ped"]');await p.click('tr[data-pid] [data-act="vped"]');await p.click('#pdlg tr[data-tid]:has-text("Corte")');await p.waitForTimeout(300);
  assert(await p.$eval('#fModW',e=>e.hidden),'sin módulos fuera de Armado');await p.selectOption('#fSec','armado');assert(!(await p.$eval('#fModW',e=>e.hidden)));await p.click('#bCan');
  // Mi día: tareas propias, reunión con invitación y agenda
  await p.click('[data-view="mi"]');await p.click('#bHoy');await p.waitForTimeout(400);
  assert(/Mi día · Luciano/.test(await p.textContent('#period')));
  await p.fill('#miTx','Llamar a Häfele');await p.fill('#miF','2026-12-02');await p.press('#miTx','Enter');await p.waitForTimeout(500);
  const MT=()=>sheets.find(x=>x.name==='MisTareas').d;assert(MT().some(r=>r.includes('Llamar a Häfele')),'guarda la tarea propia');
  await p.click('.mc-top:has-text("Llamar a Häfele") [data-mt]');await p.waitForTimeout(500);assert.strictEqual(MT().find(r=>r.includes('Llamar a Häfele'))[4],'SI','tilde de tarea propia');
  await p.click('[data-mi="reunion"]');await p.fill('#rT','Reunión de encargados');await p.fill('#rF','2026-12-03');await p.fill('#rH','10:30');
  await p.click('#rdlg [data-ri="Persona 3"]');assert(await p.$eval('#rdlg [data-ri="Persona 6"]',e=>e.disabled),'sin mail no se puede invitar');
  await p.click('#rdlg [data-rg]');await p.waitForTimeout(900);
  assert.strictEqual(CAL.length,1);assert.deepStrictEqual(CAL[0].g,['p3@gmail.com']);
  await p.waitForSelector('.mc-ev');assert(/10:30–11:30/.test(await p.textContent('.mc-ev:has-text("Reunión de encargados")')));
  // semana laboral (lun a vie) o un día, navegando
  assert.strictEqual(await p.$$eval('.mc-day',x=>x.length),5);assert(/30\/11 al 04\/12/.test(await p.textContent('#period')),await p.textContent('#period'));
  await p.click('[data-mimodo="dia"]');assert.strictEqual(await p.$$eval('.mc-day',x=>x.length),1);await p.click('#bNext');assert(/Miércoles 02\/12/.test(await p.textContent('#period')),await p.textContent('#period'));
  await p.click('[data-mimodo="sem"]');await p.click('#bNext');assert(/07\/12 al 11\/12/.test(await p.textContent('#period')));await p.click('#bHoy');
  await p.click('.mc-hd[data-k="2026-12-03"]');assert(/Jueves 03\/12/.test(await p.textContent('#period')));await p.click('[data-mimodo="sem"]');
  await p.click('[data-view="semana"]');
  const p2=await ctx.newPage();await rutas(p2);await p2.goto(URL+'?u=enc123');await p2.waitForTimeout(1200);
  assert(await p2.$eval('#avdlg',d=>d.open),'le aparece el aviso');await p2.click('#avOk');await p2.waitForTimeout(600);await p2.click('[data-view="mi"]');await p2.evaluate(()=>{});await p2.click('#bHoy');await p2.evaluate(()=>{});await p2.waitForSelector('.mc-ev');assert(!(await p2.$('[data-mi="reunion"]')),'el encargado no agenda');assert(!(await p2.textContent('#grid')).includes('Llamar a Häfele'),'no ve tareas ajenas');await p2.click('[data-view="semana"]');
  assert.strictEqual(AV()[1][6],'SI');await p2.reload();await p2.waitForTimeout(1200);assert(!(await p2.$eval('#avdlg',d=>d.open)));
  await b.close();if(errs.length)throw new Error('Errores JS: '+errs.join(' | '));
  console.log('E2E OK');
})().catch(e=>{console.error(e.stack);process.exit(1)});
