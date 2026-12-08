const fs=require('fs'),{JSDOM}=require('jsdom'),assert=require('assert');
function Sheet(name,data){this.name=name;this.d=data||[];this.max=1000}
Sheet.prototype={getLastColumn(){return this.d.reduce((m,r)=>Math.max(m,r.length),0)},getMaxColumns(){return 26},insertColumnsAfter(){},getDataRange(){const s=this;return{getValues:()=>s.d.map(r=>r.slice())}},getLastRow(){let n=this.d.length;while(n>0&&this.d[n-1].join('')==='')n--;return n},getMaxRows(){return this.max},insertRowsAfter(a,n){this.max+=n},deleteRow(r){this.d.splice(r-1,1)},setName(n){this.name=n},
 getRange(r,c,nr,nc){const s=this;const o={setNumberFormat(){return o},setFontWeight(){return o},clearContents(){return o},setValues(v){for(let i=0;i<nr;i++){while(s.d.length<r+i)s.d.push([]);for(let j=0;j<nc;j++)s.d[r-1+i][c-1+j]=v[i][j]}return o},getValues(){const out=[];for(let i=0;i<nr;i++){const row=s.d[r-1+i]||[];const x=[];for(let j=0;j<nc;j++)x.push(row[c-1+j]===undefined?'':row[c-1+j]);out.push(x)}return out}};return o}};
const sheets=[new Sheet('x',fs.readFileSync(require('path').join(__dirname,'fixtures/tareas.csv'),'utf8').trim().split('\n').map(l=>l.split(',')))],props={};
global.SpreadsheetApp={openById:()=>({getSheetByName:n=>sheets.find(s=>s.name===n)||null,insertSheet:n=>{const s=new Sheet(n);sheets.push(s);return s},getSheets:()=>sheets,getSpreadsheetTimeZone:()=>'UTC'})};
global.Utilities={formatDate:d=>d.toISOString().slice(0,10),getUuid:()=>require('crypto').randomUUID()};
global.PropertiesService={getScriptProperties:()=>({getProperty:k=>props[k]||null,setProperty:(k,v)=>{props[k]=v}})};
global.LockService={getScriptLock:()=>({waitLock(){},releaseLock(){}})};global.ScriptApp={getService:()=>({getUrl:()=>'x'})};
global.ContentService={MimeType:{JSON:'j'},createTextOutput:t=>({setMimeType(){return{body:t}}})};
const app=(new Function((function(){const p=require('path'),fs=require('fs'),R=p.join(__dirname,'..');let c=fs.readFileSync(p.join(R,'dist/Codigo.gs'),'utf8');const seed=fs.readFileSync(p.join(__dirname,'fixtures/seed.json'),'utf8');c=c.replace(/^var SEED=.*;$/m,()=>'var SEED='+JSON.stringify(JSON.parse(seed))+';');return c})()+'\n;return {post:doPost,instalar:instalar_};'))();
app.instalar();const cod=sheets.find(s=>s.name==='Usuarios').d[1][1];
async function sesion(query,stored,fn){
  const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src=[^>]*><\/script>\n?/g,'').replace(/<link rel="stylesheet"[^>]*>\n?/,'');
  const errs=[];
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://silmad.test/plan/'+query,beforeParse(w){
    w.innerWidth=1200;w.addEventListener('error',e=>errs.push(String(e.message)));
    if(stored)w.localStorage.setItem('pl-cod',stored);w.localStorage.setItem('pl-view2','semana');
    w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','')};w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open')};
    w.fetch=(u,o)=>{assert(u.indexOf('https://script.google.com/macros/s/')===0&&o.method==='POST'&&!o.headers&&!o.credentials);const body=app.post({postData:{contents:o.body}}).body;return Promise.resolve({json:()=>Promise.resolve(JSON.parse(body))})};
  }});
  const w=dom.window,$=id=>w.document.getElementById(id),wait=()=>new Promise(r=>setTimeout(r,40));
  await wait();await fn(w,$,wait);dom.window.close();if(errs.length)throw new Error('ERRORES JS: '+errs.join(' | '));
}
(async()=>{
  await sesion('?u='+cod,'',async(w,$,wait)=>{assert($('quien').textContent.includes('Luciano'));assert.strictEqual(w.location.search,'','clave fuera de la URL');assert.strictEqual(w.localStorage.getItem('pl-cod'),cod);
    assert($('grid').querySelectorAll('.chip').length>0);$('bCfg').click();assert($('cUsr').querySelector('.lk').value.indexOf('https://silmad.test/plan/?u=')===0);
    const add=[...$('grid').querySelectorAll('.add')].find(b=>b.dataset.sec==='corte');$('cfg').close();add.click();$('fCli').value='Cliente 1';$('fRef').value='API';$('frm').dispatchEvent(new w.Event('submit',{cancelable:true}));await wait();assert(!$('dlg').hasAttribute('open'),$('fErr').textContent)});
  assert(sheets.find(s=>s.name==='Tareas').d.some(r=>r[3]==='API'));
  await sesion('?u=viejaclave',cod,async(w,$,wait)=>{await wait();assert($('quien').textContent.includes('Luciano'),'cae a la clave guardada');assert(!$('log').hasAttribute('open'))});
  await sesion('',cod,async(w,$)=>{assert($('quien').textContent.includes('Luciano'))});
  await sesion('?u=nada','',async(w,$)=>{assert($('log').hasAttribute('open'))});
  await sesion('','',async(w,$)=>{assert($('log').hasAttribute('open'))});
  console.log('UI OK');
})().catch(e=>{console.error(e.message);process.exit(1)});
