import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {calculateSelection,EXTRAS} from '../dist/customer-quote.mjs';
import {normalizeQuote,customProduct,newQuote,numberQuoteReferences} from '../dist/customer-drafts.mjs';
import {AIRCOND_SERVICES,serviceId} from '../dist/aircond-services.mjs';
import {WIRING_PRODUCTS,WIRING_GROUPS,WIRING_CABLE_OPTIONS,LEGACY_WIRING} from '../dist/wiring-services.mjs';
import {quoteText,quoteSummary,quoteMarkup} from '../dist/customer-quote-ui.mjs';
import {quotationDefinition,wiringPricelistDefinition,catalogDefinition} from '../dist/customer-pdf.mjs';
import {CCTV_ACCESSORIES} from '../dist/cctv-accessories.mjs';
import {WIRING_ROWS,newWiringState,getWiringView,wiringSelectionText} from '../dist/wiring-browser.mjs';
const cctv=JSON.parse(readFileSync(new URL('../dist/cctv.json',import.meta.url),'utf8')).products;
const aircond=JSON.parse(readFileSync(new URL('../dist/aircond.json',import.meta.url),'utf8')).products;
const camera=cctv.find(p=>p.id==='tapo-c220'),ac=aircond.find(p=>p.series==='MSGD 3 STAR'&&p.hp===1);
const wiring={id:'wiring-pending',model:'Wiring',sector:'wiring',price:{amount:null},scope:'Semak tapak'};
const lookup=id=>[...cctv,...aircond,...EXTRAS,...AIRCOND_SERVICES,...WIRING_PRODUCTS,...LEGACY_WIRING,wiring].find(p=>p.id===id);
test('CCTV selling amount and additional charge total with aircond labour included once',()=>{
 assert.equal(camera.price.amount,175);
 const result=calculateSelection([{id:camera.id,quantity:2},{id:'extra-plug',quantity:1},{id:ac.id,quantity:1}],lookup);
 assert.equal(result.complete,true);assert.equal(result.subtotal,1620);
 assert.equal(result.lines[2].sellingRate,1150);
});
test('unknown or cleared prices remain pending and cannot become zero',()=>{
 const result=calculateSelection([{id:camera.id,quantity:1},{id:wiring.id,quantity:1},{id:'extra-cable',quantity:10}],lookup);
 assert.equal(result.complete,false);assert.equal(result.pending,2);assert.equal(result.subtotal,175);assert.equal(result.lines[1].total,null);
 assert.equal(calculateSelection([{id:camera.id,quantity:1,sellingRate:null}],lookup).lines[0].total,null);
});
test('direct sale overrides and decimal material quantities round at line level',()=>{
 const result=calculateSelection([{id:camera.id,quantity:2,sellingRate:200},{id:'extra-cable',quantity:1.25,sellingRate:2.1}],lookup);
 assert.equal(result.lines[0].total,400);assert.equal(result.lines[1].total,2.63);assert.equal(result.subtotal,402.63);
});
test('invalid quantities cannot produce complete totals',()=>{
 for(const quantity of ['',0,-1,1.5,Infinity])assert.equal(calculateSelection([{id:camera.id,quantity}],lookup).complete,false);
 for(const quantity of [.001,1.234,100000])assert.equal(calculateSelection([{id:'extra-cable',quantity,sellingRate:1}],lookup).complete,false);
});

test('draft restoration preserves selling snapshots and whitelists customer fields',()=>{
 const restored=normalizeQuote({id:'stable-draft',reference:'AWC / 2026 / 001',customer:{name:'Customer',location:'Kota Bharu',notes:'Hidden'},items:[{id:camera.id,quantity:2,sellingRate:173.75,cost:1,margin:25},{id:'unknown-model',quantity:1}],cost:1,margin:25},lookup);
 assert.equal(restored.id,'stable-draft');assert.equal(restored.reference,'AWC / 2026 / 001');
 assert.deepEqual(restored.customer,{name:'Customer',location:'Kota Bharu'});
 assert.deepEqual(restored.items,[{id:camera.id,quantity:2,sellingRate:173.75}]);
 assert.equal(calculateSelection(restored.items,lookup).subtotal,347.5);
});

test('quotation references start at AWC-001 and continue beyond three digits',()=>{
 const first=numberQuoteReferences([newQuote()]);
 assert.equal(first.quotes[0].reference,'AWC-001');assert.equal(first.sequence,1);
 const second=numberQuoteReferences([...first.quotes,newQuote()],first.sequence);
 assert.equal(second.quotes[1].reference,'AWC-002');
 assert.equal(numberQuoteReferences([newQuote()],999).quotes[0].reference,'AWC-1000');
 for(const invalid of ['invalid',-1,1.5,Infinity])assert.equal(numberQuoteReferences([newQuote()],invalid).quotes[0].reference,'AWC-001');
});

test('quotation reference migration shares draft IDs and scans existing numbers first',()=>{
 const legacy={...newQuote(),reference:'AWC-MJ49Y800-ABC',customer:{name:'Ali',location:'Kota Bharu'},items:[{id:camera.id,quantity:2,sellingRate:173.75}]};
 const existing={...newQuote(),reference:'AWC-027'};
 const result=numberQuoteReferences([legacy,{...legacy},existing]);
 assert.deepEqual(result.quotes.map(q=>q.reference),['AWC-028','AWC-028','AWC-027']);
 assert.equal(result.sequence,28);assert.equal(result.quotes[0].id,legacy.id);
 assert.deepEqual(result.quotes[0].items,legacy.items);assert.deepEqual(result.quotes[0].customer,legacy.customer);
 assert.equal(legacy.reference,'AWC-MJ49Y800-ABC');
 const restored=numberQuoteReferences(result.quotes,result.sequence);
 assert.deepEqual(restored,result);
 assert.equal(numberQuoteReferences([newQuote()],result.sequence).quotes[0].reference,'AWC-029');
});

test('staff reference edits survive migration and normalization never allocates numbers',()=>{
 const custom={...newQuote(),reference:'AWC / 2026 / 001'};
 const missing=normalizeQuote({id:'missing-reference',items:[]},lookup);
 assert.equal(missing.reference,'');
 const result=numberQuoteReferences([custom,{...custom,reference:'AWC-MJ49Y800-ABC'},missing]);
 assert.deepEqual(result.quotes.map(q=>q.reference),['AWC / 2026 / 001','AWC / 2026 / 001','AWC-001']);
 assert.equal(numberQuoteReferences([{...custom,reference:'AWC-105'},newQuote()],3).quotes[1].reference,'AWC-106');
 assert.equal(numberQuoteReferences([{...custom,reference:'AWC-CUSTOMER-001'}]).quotes[0].reference,'AWC-CUSTOMER-001');
});

test('custom draft items preserve names, units and decimal selling quantities',()=>{
 const restored=normalizeQuote({items:[{id:'custom-test',custom:{name:'Copper tambahan',unit:'m',notes:'Hidden'},quantity:2.5,sellingRate:35}]},lookup);
 const item=restored.items[0],product=customProduct(item);
 assert.deepEqual(item.custom,{name:'Copper tambahan',unit:'m'});
 assert.equal(calculateSelection(restored.items,id=>id===product.id?product:lookup(id)).subtotal,87.5);
 assert.equal(normalizeQuote({items:[{...item,sellingRate:null}]},lookup).items[0].sellingRate,null);
 assert.equal(normalizeQuote({items:[{...item,quantity:1.234}]},lookup).items[0].quantity,'');
});

test('servicing uses its own selling rates with no installation labour and restores in mixed drafts',()=>{
 const wall=serviceId('wall-mounted','1.0HP','normal'),canvas=serviceId('ceiling-cassette','3.0-3.5HP','canvas'),fcu=serviceId('fcu','12.50HP','chemical');
 const items=[{id:wall,quantity:2},{id:canvas,quantity:1},{id:fcu,quantity:2},{id:ac.id,quantity:1}];
 const result=calculateSelection(items,lookup);
 assert.deepEqual(result.lines.map(l=>l.sellingRate),[80,300,800,1150]);
 assert.equal(result.complete,true);assert.equal(result.subtotal,3210);
 const restored=normalizeQuote({items:items.map(item=>({...item,sellingRate:lookup(item.id).sector==='aircond'?1150:lookup(item.id).price.amount}))},lookup);
 assert.equal(calculateSelection(restored.items,lookup).subtotal,3210);
 assert.equal(calculateSelection([...restored.items,{id:wiring.id,quantity:1}],lookup).complete,false);
 const chemical=serviceId('wall-mounted','1.0HP','chemical');
 const distinct=calculateSelection([{id:wall,quantity:1},{id:chemical,quantity:1}],lookup);
 assert.equal(distinct.lines.length,2);assert.equal(distinct.subtotal,260);
});

test('Ref 1 wiring rates keep distinct cable choices and main DB price ranges',()=>{
 const rates={
  'wiring-light-point':[70,80,100],'wiring-fan-point':[80,90,110],
  'wiring-socket-13a':[90,120,200],'wiring-socket-double':[140,160,260],
  'wiring-aircond-25':[160,180,250],'wiring-heater-25':[160,180,250],
  'wiring-aircond-4':[280,320,430],'wiring-heater-4':[280,320,430],
  'wiring-earthing':[350,550,1800],'wiring-submain-16':[60,80,100],
  'wiring-submain-10':[40,60,80]
 };
 for(const [id,expected] of Object.entries(rates))assert.deepEqual(WIRING_CABLE_OPTIONS.map(c=>lookup(id+'-'+c.id).price.amount),expected);
 for(const [id,expected] of Object.entries({'wiring-db-single':[800,1200],'wiring-db-three':[2500,3800],'wiring-wall-chase':[500,1500]})){
  const p=lookup(id);assert.deepEqual([p.price.min,p.price.max],expected);assert.equal(p.price.amount,null);
 }
 assert.equal(WIRING_GROUPS.reduce((n,g)=>n+g.rows.length,0),59);
 assert.equal(WIRING_PRODUCTS.length,81);assert.equal(new Set(WIRING_PRODUCTS.map(p=>p.id)).size,81);
});

test('wiring metre quantities calculate decimals while point quantities remain whole',()=>{
 const items=[{id:'wiring-submain-16-sirim',quantity:2.5},{id:'wiring-light-point-sirim',quantity:1},{id:'wiring-light-point-jkr',quantity:1}];
 const result=calculateSelection(items,lookup);
 assert.equal(result.complete,true);assert.deepEqual(result.lines.map(l=>l.total),[200,80,100]);assert.equal(result.subtotal,380);
 assert.equal(calculateSelection([{id:'wiring-light-point-sirim',quantity:1.5}],lookup).complete,false);
 const restored=normalizeQuote({items:items.map(item=>({...item,sellingRate:lookup(item.id).price.amount}))},lookup);
 assert.equal(calculateSelection(restored.items,lookup).subtotal,380);assert.equal(restored.items[0].quantity,2.5);
});

test('wiring ranges and starting rates stay pending and retain notes in text and PDF exports',()=>{
 const items=[{id:'wiring-db-single',quantity:1},{id:'wiring-db-single-labour',quantity:1},{id:'wiring-tnb-application',quantity:1}];
 const calculation=calculateSelection(items,lookup);
 assert.equal(calculation.pending,3);assert.equal(calculation.subtotal,0);
 assert(calculation.lines.every(l=>l.total===null&&l.sellingRate===null&&l.pricingNote));
 const snapshot={calculation,customer:{name:'Test',location:'Test'},reference:'AWC-TEST',date:'7 Disember 2026'};
 for(const output of [quoteText(snapshot),JSON.stringify(quotationDefinition(snapshot,'logo'))]){
  assert.match(output,/RM800 - RM1,200/);assert.match(output,/Dari RM250/);
  assert.match(output,/Upah pengurusan sahaja; caj rasmi TNB, deposit dan duti setem berasingan/);
 }
 const confirmed=items.map((item,i)=>({...item,sellingRate:[1000,300,600][i]}));
 const restored=normalizeQuote({items:confirmed},lookup);
 assert.equal(calculateSelection(restored.items,lookup).subtotal,1900);
 assert.equal(calculateSelection(restored.items,lookup).complete,true);
});

test('legacy wiring drafts preserve their original service names and pending prices',()=>{
 const ids=['wiring-plug','wiring-db','wiring-aircond','wiring-check'];
 assert.deepEqual(ids.map(id=>lookup(id).model),['Plug point tambahan','Point dari DB','Point aircond & water heater','Pemeriksaan & troubleshooting']);
 const restored=normalizeQuote({items:ids.map(id=>({id,quantity:1,sellingRate:null}))},lookup);
 assert.equal(restored.items.length,4);assert.equal(calculateSelection(restored.items,lookup).pending,4);
});

test('additional Ref 2 services preserve exact ranges and scoped casing lengths',()=>{
 const ranges={'wiring-socket-looping':[80,120],'wiring-light-fan-casing':[80,140],'wiring-water-heater-casing':[160,250],'wiring-aircond-casing':[160,250],'wiring-tv-bracket':[80,150],'wiring-wall-rack':[60,150],'wiring-curtain-rail':[50,120],'wiring-blinds':[50,120],'wiring-sink-tap':[80,160]};
 for(const [id,bounds] of Object.entries(ranges)){
  const product=lookup(id);assert.deepEqual([product.price.min,product.price.max],bounds);assert.equal(product.price.amount,null);
  if(id.includes('casing')||id==='wiring-socket-looping')assert.match(product.summary,/10 kaki/);
 }
 assert.equal(calculateSelection(Object.keys(ranges).map(id=>({id,quantity:1})),lookup).pending,9);
});

test('wiring search matches customer aliases, multiple words and category filters',()=>{
 const findRows=query=>getWiringView({...newWiringState(),query,pageSize:24}).rows.map(row=>row.id);
 assert(findRows('socket looping').includes('wiring-socket-looping'));
 assert(findRows('pemanas air').includes('wiring-water-heater-casing'));
 assert(findRows('3-phase DB').includes('wiring-db-three'));
 assert(findRows('bracket tv').includes('wiring-tv-bracket'));
 assert(findRows('curtain rail').includes('wiring-curtain-rail'));
 assert(findRows('ground').includes('wiring-earthing'));
 assert.equal(getWiringView({...newWiringState(),query:'unmatched service zzz'}).total,0);
 const view=getWiringView({...newWiringState(),query:'kipas',category:'installation'});
 assert(view.rows.every(row=>row.groupId==='installation'));assert(view.counts.special>0);
});

test('wiring pagination bounds results and selected-only includes every cable grade',()=>{
 const state=newWiringState(),first=getWiringView(state);
 assert.equal(first.rows.length,6);assert.equal(first.total,59);assert.equal(first.pages,10);
 const ids=Array.from({length:first.pages},(_,index)=>getWiringView({...state,page:index+1}).rows).flat().map(row=>row.id);
 assert.equal(new Set(ids).size,WIRING_ROWS.length);
 assert.equal(getWiringView({...state,page:999}).page,10);
 const selection=[{id:'wiring-light-point-jkr',quantity:2}],view=getWiringView({...state,selectedOnly:true},selection);
 assert.equal(view.rows.length,1);assert.equal(view.rows[0].id,'wiring-light-point');
 assert.equal(wiringSelectionText(view.rows[0],selection),'Spesifikasi JKR: 2 point');
 assert.equal(getWiringView({...state,selectedOnly:true},[]).total,0);
 const sorted=getWiringView({...state,sort:'price-low',pageSize:24});
 assert.equal(sorted.rows[0].options[0].price.amount,20);
});

test('wiring PDF includes every service, all cable grades, units and reference price types',()=>{
 const definition=wiringPricelistDefinition('7 Disember 2026','logo'),tables=definition.content.filter(item=>item.table);
 assert.equal(tables.length,7);
 const rows=tables.flatMap(item=>item.table.body.slice(2));
 assert.equal(rows.length,59);assert.deepEqual(rows.map(row=>row[0].text),Array.from({length:59},(_,index)=>String(index+1).padStart(2,'0')));
 assert.deepEqual(rows.map(row=>row[1].stack[0].text),WIRING_GROUPS.flatMap(group=>group.rows.map(row=>row.name)));
 const contents=JSON.stringify(definition.content);
 for(const value of ['2.5 mm²','Submain 16 mm² × 4','Biasa: RM350','SIRIM: RM550','Spesifikasi JKR: RM1,800','RM800 - RM1,200','RM2,500 - RM3,800','Dari RM250','Dari RM450','Ikut sebut harga','/ permohonan','/ m'])assert(contents.includes(value),value);
 assert(contents.includes('RM400 - RM1,000 ialah anggaran upah pengurusan kontraktor sahaja'));
 assert(contents.includes('deposit keselamatan dan duti setem adalah berasingan'));
 assert.equal(definition.content.filter(item=>item.link).length,3);
});

test('CCTV accessories restore in drafts, use whole units and leave recorder prices pending',()=>{
 const items=[{id:'tapo-c220',quantity:1},...CCTV_ACCESSORIES.map(p=>({id:p.id,quantity:1}))];
 const result=calculateSelection(items,lookup);
 assert.equal(result.subtotal,1310);assert.equal(result.pending,2);assert.equal(result.complete,false);
 assert(result.lines.filter(l=>['cctv-dvr','cctv-nvr'].includes(l.id)).every(l=>l.total===null&&l.pricingNote.includes('channel')));
 assert.equal(calculateSelection([{id:'cctv-microsd-64gb',quantity:1.5}],lookup).complete,false);
 const confirmed=items.map(item=>({...item,sellingRate:lookup(item.id).price.amount??300}));
 const restored=normalizeQuote({items:confirmed},lookup);
 assert.equal(restored.items.length,10);assert.equal(calculateSelection(restored.items,lookup).subtotal,1910);
 assert(restored.items.filter(item=>item.id!=='tapo-c220').every(item=>lookup(item.id).sector==='extra'));
 const summary=quoteSummary(result);
 assert.match(summary,/Produk & servis<\/span><strong>RM\s*175\.00/);
 assert.match(summary,/Caj tambahan<\/span><strong>RM\s*1,135\.00/);
 const snapshot={calculation:result,customer:{name:'Test',location:'Test'},reference:'AWC-TEST',date:'13 Disember 2026'};
 for(const output of [quoteText(snapshot),JSON.stringify(quotationDefinition(snapshot,'logo'))]){
  for(const name of ['DVR','NVR','MicroSD 512GB','Power supply 12V 20A'])assert(output.includes(name));
 }
 const markup=quoteMarkup(snapshot,items,lookup,{sector:'cctv',drafts:[],extras:EXTRAS});
 assert.match(markup,/Produk & servis <span class="quote-item-count">1<\/span>/);
 assert.match(markup,/Caj tambahan <span class="quote-item-count">9<\/span>/);
});

test('camera and aircond catalog PDFs contain their products while components stay in additional charges',()=>{
 const catalog=catalogDefinition('Katalog CCTV',cctv,'13 Disember 2026','logo',{});
 const table=catalog.content.at(-1).table;
 assert.equal(catalog.content.length,3);assert.equal(table.body.length,cctv.length+1);
 assert(CCTV_ACCESSORIES.every(product=>!table.body.slice(1).some(row=>row[1].stack[0].text===product.model)));
 assert.equal(EXTRAS.length,23);assert(CCTV_ACCESSORIES.every(product=>EXTRAS.includes(product)));
 assert.equal(catalogDefinition('Katalog Aircond',aircond,'13 Disember 2026','logo',{}).content.length,3);
});
