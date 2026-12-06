import {validQuantity} from './customer-quote.mjs';
export const CUSTOM_UNITS=['unit','m','point','kerja','lawatan','bulan','set','hari'];
export const newId=()=>globalThis.crypto.randomUUID();
export function newQuote(){return {id:newId(),reference:'AWC-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,5).toUpperCase(),customer:{name:'',location:''},items:[]};}
export function customProduct(item){
 if(!item?.custom||typeof item.id!=='string'||!/^custom-[A-Za-z0-9-]+$/.test(item.id))return null;
 return {id:item.id,model:String(item.custom.name||'Item tambahan').slice(0,200),unit:CUSTOM_UNITS.includes(item.custom.unit)?item.custom.unit:'unit',sector:'extra',category:'Caj tambahan',brand:'AWC',price:{amount:null,label:'Jual/unit'}};
}
export function normalizeQuote(value,lookup){
 if(!value||!Array.isArray(value.items))return null;
 const q=newQuote(),seen=new Set();
 if(typeof value.id==='string'&&/^[A-Za-z0-9-]{1,80}$/.test(value.id))q.id=value.id;
 if(typeof value.reference==='string'&&value.reference.trim())q.reference=value.reference.slice(0,80);
 for(const key of ['name','location'])if(typeof value.customer?.[key]==='string')q.customer[key]=value.customer[key].slice(0,key==='name'?200:300);
 for(const old of value.items){
  if(!old||seen.has(old.id))continue;
  const product=lookup(old.id)||customProduct(old);if(!product)continue;
  seen.add(old.id);const item={id:old.id,quantity:validQuantity(old.quantity,product)?Number(old.quantity):''};
  if(product.id.startsWith('custom-'))item.custom={name:product.model,unit:product.unit};
  if(Object.hasOwn(old,'sellingRate'))item.sellingRate=typeof old.sellingRate==='number'&&Number.isFinite(old.sellingRate)&&old.sellingRate>=0&&old.sellingRate<=9999999.99?Math.round(old.sellingRate*100)/100:null;
  q.items.push(item);
 }
 if(typeof value.savedAt==='string'&&Number.isFinite(Date.parse(value.savedAt)))q.savedAt=value.savedAt;
 return q;
}
