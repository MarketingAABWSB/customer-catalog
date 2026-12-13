import {readFileSync,readdirSync,statSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve('dist');
const read=f=>JSON.parse(readFileSync(path.join(root,f),'utf8'));
const cctv=read('cctv.json').products,aircond=read('aircond.json').products;
const {EXTRAS,ADDITIONAL_CHARGES}=await import('../dist/customer-quote.mjs');
const {AIRCOND_SERVICES,SERVICE_GROUPS}=await import('../dist/aircond-services.mjs');
const {WIRING_PRODUCTS,WIRING_GROUPS,LEGACY_WIRING}=await import('../dist/wiring-services.mjs');
const {CCTV_ACCESSORIES}=await import('../dist/cctv-accessories.mjs');
assert.equal(cctv.length,74);assert.equal(aircond.length,70);
const ids=new Set(),blocked=/^(?:dtp|rrp|packages|supplier.*|.*cost|margin|materialReference|legacyModels|modelCorrections|installerNotes|suggestedPrice|priceStatus|addons)$/i;
function inspect(value){if(!value||typeof value!=='object')return;for(const [key,item]of Object.entries(value)){assert(!blocked.test(key),'Internal field in customer data: '+key);inspect(item);}}
const schemas={cctv:new Set(['id','brand','model','category','mp','resolutionLabel','form','useCase','summary','ai','audio','nightVision','panTilt','officialUrl','specs','image','tags','customer','sector','price','specSourceUrl','datasheetUrl','imageProof']),aircond:new Set(['id','brand','model','series','hp','inverter','category','sector','image','price','installationLabour','baseTotal','summary','modelNote','matchNote','officialUrl','imageProof'])};
let images=0;
for(const p of [...cctv,...aircond]){
 inspect(p);for(const key of Object.keys(p))assert(schemas[p.sector].has(key),`${p.model}: unexpected field ${key}`);
 assert(!ids.has(p.id));ids.add(p.id);assert(p.model&&p.brand&&p.summary);
 assert(p.price.amount===null||(Number.isFinite(p.price.amount)&&p.price.amount>0));
 if(p.sector==='aircond'){
  assert([1,1.5,2,2.5,3].includes(p.hp));assert.equal(p.installationLabour,p.hp<=1.5?300:p.hp<=2.5?400:450);
  assert.equal(p.baseTotal,p.price.amount==null?null:p.price.amount+p.installationLabour);
 }
 if(p.image){
  const file=path.resolve(root,p.image);assert(file.startsWith(root+path.sep)&&existsSync(file));assert(p.imageProof?.sourceAssetUrl.startsWith('https://'));
  assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'),p.imageProof.sha256,p.model+' image provenance');images++;
 }
}
assert.equal(aircond.filter(p=>p.price.amount===null).length,4);
assert.equal(images,cctv.length+aircond.length,'All catalog products must have a sourced image');
assert.equal(cctv.filter(p=>p.price.amount===null).length,0);
assert(cctv.every(p=>p.price.label==='Jual/unit'&&!p.price.url&&!p.price.sourceName));
assert.equal(cctv.find(p=>p.id==='tapo-c220').price.amount,175);
assert.equal(CCTV_ACCESSORIES.length,9);
for(const product of CCTV_ACCESSORIES){
 inspect(product);assert(!ids.has(product.id),'Duplicate accessory ID: '+product.id);ids.add(product.id);
 assert.equal(product.sector,'extra');assert.equal(product.unit,'unit');assert.equal(product.wholeUnits,true);assert(product.model&&product.scope&&product.rateLabel);
 if(product.groupId==='recorders')assert.equal(product.price.amount,null,'Recorder prices must remain pending until supplied');
 else assert(Number.isFinite(product.price.amount)&&product.price.amount>0);
}
assert.equal(EXTRAS.length,23);assert.equal(new Set(EXTRAS.map(p=>p.id)).size,23);
assert.equal(ADDITIONAL_CHARGES.length,14);assert(CCTV_ACCESSORIES.every(p=>EXTRAS.includes(p)));
assert.deepEqual(ADDITIONAL_CHARGES.filter(p=>p.price.amount!==null).map(p=>p.price.amount),[120,180,80]);
EXTRAS.forEach(inspect);
assert.equal(SERVICE_GROUPS.length,4);assert.equal(AIRCOND_SERVICES.length,45);
assert.deepEqual(SERVICE_GROUPS.map(group=>group.rows.length),[5,3,3,4]);
assert.equal(new Set(AIRCOND_SERVICES.map(p=>p.id)).size,45);
AIRCOND_SERVICES.forEach(p=>{inspect(p);assert.equal(p.sector,'service');assert.equal(p.unit,'unit');assert(Number.isFinite(p.price.amount)&&p.price.amount>0);});
assert.equal(WIRING_GROUPS.length,7);
for(const product of [...WIRING_PRODUCTS,...LEGACY_WIRING]){
 inspect(product);assert(!ids.has(product.id),'Duplicate wiring ID: '+product.id);ids.add(product.id);
 assert.equal(product.sector,'wiring');assert(product.model&&product.summary&&product.unit);
 assert(['fixed','range','from','quote'].includes(product.price.kind));
 if(product.price.kind==='fixed')assert(Number.isFinite(product.price.amount)&&product.price.amount>0);
 else assert.equal(product.price.amount,null,'Unconfirmed wiring rates must remain pending');
 if(['range','from'].includes(product.price.kind))assert(Number.isFinite(product.price.min)&&product.price.min>0);
 if(product.price.kind==='range')assert(product.price.max>=product.price.min);
}
const html=readFileSync(path.join(root,'index.html'),'utf8');
for(const [,file]of html.matchAll(/(?:href|src)="([^"]+)"/g))if(!file.startsWith('#')&&!/^[a-z]+:/i.test(file))assert(existsSync(path.join(root,file)),file+' missing');
for(const file of ['app.js','icons.mjs','aircond-services.mjs','cctv-accessories.mjs','cctv-components-ui.mjs','wiring-services.mjs','wiring-browser.mjs','wiring-ui.mjs','customer-quote.mjs','customer-quote-ui.mjs','customer-drafts.mjs','customer-pdf.mjs'])execFileSync(process.execPath,['--check',path.join(root,file)]);
for(const file of ['vendor/pdfmake-0.2.23.min.js','vendor/pdfmake-0.2.23-fonts.js','vendor/pdfmake-LICENSE.txt','vendor/Roboto-LICENSE.txt'])assert(existsSync(path.join(root,file)),file+' missing');
const walk=dir=>readdirSync(dir).flatMap(name=>{const p=path.join(dir,name);return statSync(p).isDirectory()?walk(p):[p];});
const files=walk(root);assert(!files.some(f=>/catalog-base\.json|catalog\.json|\.(docx|xlsx|csv)$|[\\/]downloads[\\/]|quote-exports|core\.mjs|customer-ui\.mjs/.test(f)),'Internal files copied into customer build');
assert(!html.includes('Internal only')&&!html.includes('page-sources')&&!html.includes('page-quote'));
console.log(`Validated customer build: ${cctv.length} CCTV selling prices, ${aircond.length} aircond HP options, ${images} image-backed records, 45 servicing options, ${WIRING_PRODUCTS.length} wiring options, ${EXTRAS.length} additional charges including ${CCTV_ACCESSORIES.length} CCTV components, and PDF exports. No internal data files.`);
