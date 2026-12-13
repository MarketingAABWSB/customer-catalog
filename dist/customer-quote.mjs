import {CCTV_ACCESSORIES} from './cctv-accessories.mjs';
export const ADDITIONAL_CHARGES=[
 ['extra-cable','Kabel Cat6 / RG59 tambahan','m',null,'Harga ikut sebut harga','Panjang kabel tambahan mengikut ukuran sebenar dan sistem kamera.'],
 ['extra-conduit','PVC / GI conduit','m',null,'Harga ikut sebut harga','Jenis dan panjang pelindung kabel mengikut laluan pemasangan.'],
 ['extra-junction','Junction box / connector','unit',null,'Harga ikut sebut harga','Aksesori serasi mengikut model kamera dan lokasi.'],
 ['extra-power','Power supply / adapter','unit',null,'Harga ikut sebut harga','Bekalan kuasa mengikut voltan dan keperluan peralatan.'],
 ['extra-plug','Plug dari punca sesuai','point',120,'Dari RM120 / point','Kadar bermula dari; harga akhir mengikut jarak, laluan dan skop tapak.'],
 ['extra-db','Plug dari DB','point',180,'Dari RM180 / point','Kadar bermula dari; kapasiti DB, saiz kabel dan laluan perlu disahkan.'],
 ['extra-storage','HDD / microSD upgrade','unit',null,'Harga ikut sebut harga','Kapasiti storan dan keserasian mengikut kamera atau recorder.'],
 ['extra-high','Pemasangan di tempat tinggi','kerja',null,'Harga ikut sebut harga','Ketinggian, tangga khas, platform atau scaffolding dinilai di tapak.'],
 ['extra-drill','Hacking / drilling','kerja',null,'Harga ikut sebut harga','Laluan tersembunyi dan kerja tebuk dinyatakan mengikut skop.'],
 ['extra-underground','Underground / tiang PTZ','kerja',null,'Harga ikut sebut harga','Laluan bawah tanah, tiang dan punca kuasa mengikut keperluan projek.'],
 ['extra-check','Checking / troubleshooting','lawatan',80,'RM80–RM120 / lawatan','Kadar awal RM80. Kadar sebenar dalam julat rujukan dimaklumkan sebelum lawatan.'],
 ['extra-install','Upah pemasangan CCTV','point',null,'Harga ikut sebut harga','Kerja pemasangan, konfigurasi dan ujian mengikut skop. Jangan tambah jika sudah termasuk.'],
 ['extra-transport','Transport / kerja tapak','kerja',null,'Harga ikut sebut harga','Caj perjalanan atau kerja tapak khas mengikut lokasi.'],
 ['extra-data','SIM, data & cloud','bulan',null,'Ikut pelan dipilih','Caj berulang. Kuantiti ialah bilangan bulan; nyatakan pelan dan tempoh langganan.']
].map(([id,model,unit,amount,rateLabel,summary])=>({id,model,unit,rateLabel,summary,scope:summary,sector:'extra',category:'Caj tambahan',brand:'AWC',price:{amount,label:'Jual/unit'}}));
export const EXTRAS=[...ADDITIONAL_CHARGES,...CCTV_ACCESSORIES];
export const roundMoney=value=>Math.round((value+Number.EPSILON)*100)/100;
export const allowsDecimalQuantity=product=>(product.sector==='extra'&&!product.wholeUnits)||(product.sector==='wiring'&&product.unit==='m');
export function validQuantity(value,product){const n=Number(value),decimal=allowsDecimalQuantity(product);return value!==''&&value!==null&&Number.isFinite(n)&&n>=(decimal ? 0.01 : 1)&&n<=(decimal?99999:99)&&(decimal?Math.abs(n*100-Math.round(n*100))<1e-7:Number.isInteger(n));}
export function saleRate(item,product){
 if(Object.hasOwn(item,'sellingRate'))return item.sellingRate;
 return product.sector==='aircond'?product.baseTotal:product.price.amount;
}
export function lineScope(product){
 if(product.sector==='aircond')return `${product.hp}HP ${product.category}. Jual/unit bagi set + upah asas wall-mounted. Copper, wiring, bracket, drain dan kerja tambahan belum termasuk.`;
 if(product.sector==='cctv')return 'Kamera / kit sahaja. Pemasangan, storan dan bahan tambahan mengikut skop sebut harga.';
 return product.scope||product.summary;
}
export function calculateSelection(items,lookup){
 const lines=items.map(item=>{
  const product=lookup(item.id),rate=saleRate(item,product),quantity=Number(item.quantity);
  const qtyValid=validQuantity(item.quantity,product),rateValid=typeof rate==='number'&&Number.isFinite(rate)&&rate>=0&&rate<=9999999.99;
  const total=qtyValid&&rateValid?Math.round(Math.round(rate*100)*quantity)/100:null;
  return {id:item.id,name:product.model,sector:product.sector,quantity:qtyValid?quantity:null,unit:product.unit||(product.sector==='wiring'?'point / kerja':'unit'),sellingRate:rateValid?roundMoney(rate):null,total,scope:lineScope(product),pricingNote:product.quoteNote||'',pending:total===null};
 });
 const pending=lines.filter(x=>x.pending).length;
 return {lines,pending,complete:lines.length>0&&pending===0,subtotal:roundMoney(lines.reduce((n,x)=>n+(x.total??0),0))};
}
