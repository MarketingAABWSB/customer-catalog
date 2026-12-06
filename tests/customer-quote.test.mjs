import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {calculateSelection,EXTRAS} from '../dist/customer-quote.mjs';
import {normalizeQuote,customProduct} from '../dist/customer-drafts.mjs';
const cctv=JSON.parse(readFileSync(new URL('../dist/cctv.json',import.meta.url),'utf8')).products;
const aircond=JSON.parse(readFileSync(new URL('../dist/aircond.json',import.meta.url),'utf8')).products;
const camera=cctv.find(p=>p.id==='tapo-c220'),ac=aircond.find(p=>p.series==='MSGD 3 STAR'&&p.hp===1);
const wiring={id:'wiring-pending',model:'Wiring',sector:'wiring',price:{amount:null},scope:'Semak tapak'};
const lookup=id=>[...cctv,...aircond,...EXTRAS,wiring].find(p=>p.id===id);
test('CCTV selling amount and additional charge total with aircond labour included once',()=>{
 assert.equal(camera.price.amount,173.75);
 const result=calculateSelection([{id:camera.id,quantity:2},{id:'extra-plug',quantity:1},{id:ac.id,quantity:1}],lookup);
 assert.equal(result.complete,true);assert.equal(result.subtotal,1617.5);
 assert.equal(result.lines[2].sellingRate,1150);
});
test('unknown or cleared prices remain pending and cannot become zero',()=>{
 const result=calculateSelection([{id:camera.id,quantity:1},{id:wiring.id,quantity:1},{id:'extra-cable',quantity:10}],lookup);
 assert.equal(result.complete,false);assert.equal(result.pending,2);assert.equal(result.subtotal,173.75);assert.equal(result.lines[1].total,null);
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

test('custom draft items preserve names, units and decimal selling quantities',()=>{
 const restored=normalizeQuote({items:[{id:'custom-test',custom:{name:'Copper tambahan',unit:'m',notes:'Hidden'},quantity:2.5,sellingRate:35}]},lookup);
 const item=restored.items[0],product=customProduct(item);
 assert.deepEqual(item.custom,{name:'Copper tambahan',unit:'m'});
 assert.equal(calculateSelection(restored.items,id=>id===product.id?product:lookup(id)).subtotal,87.5);
 assert.equal(normalizeQuote({items:[{...item,sellingRate:null}]},lookup).items[0].sellingRate,null);
 assert.equal(normalizeQuote({items:[{...item,quantity:1.234}]},lookup).items[0].quantity,'');
});
