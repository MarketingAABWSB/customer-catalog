import {SERVICE_GROUPS,SERVICE_TYPES} from './aircond-services.mjs';
import {WIRING_GROUPS,TNB_GUIDANCE,wiringPriceLabel} from './wiring-services.mjs';
import {CCTV_ACCESSORIES} from './cctv-accessories.mjs';
const GREEN='#203B34',GRAY='#52675B',LIGHT='#F1F6F2';
const currency=v=>v==null?'BELUM DIISI':new Intl.NumberFormat('en-MY',{style:'currency',currency:'MYR'}).format(v);
const text=v=>String(v??'').normalize('NFKC').replaceAll('★',' Star');
const cache=new Map();
function script(file){
 if(!cache.has(file))cache.set(file,new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=new URL(file,import.meta.url).href;s.onload=resolve;s.onerror=()=>{s.remove();cache.delete(file);reject(Error('PDF library unavailable'));};document.head.append(s);}));return cache.get(file);
}
async function prepare(){await script('vendor/pdfmake-0.2.23.min.js');await script('vendor/pdfmake-0.2.23-fonts.js');}
async function photoData(file){
 const key='image:'+file;if(!cache.has(key))cache.set(key,new Promise((resolve,reject)=>{
  const img=new Image();img.onload=()=>{const canvas=document.createElement('canvas');canvas.width=360;canvas.height=220;const c=canvas.getContext('2d');c.fillStyle='#FFFFFF';c.fillRect(0,0,360,220);const scale=Math.min(350/img.naturalWidth,210/img.naturalHeight);c.drawImage(img,(360-img.naturalWidth*scale)/2,(220-img.naturalHeight*scale)/2,img.naturalWidth*scale,img.naturalHeight*scale);resolve(canvas.toDataURL('image/png'));};img.onerror=()=>{cache.delete(key);reject(Error('Image unavailable'));};img.src=new URL(file,import.meta.url).href;
 }));return cache.get(key);
}
const footer=(page,count)=>({text:`${page} / ${count}`,fontSize:8,color:GRAY,alignment:'right',margin:[38,12,38,0]});
const layout={hLineWidth:()=>.5,vLineWidth:()=>0,hLineColor:()=> '#DDE5DE',paddingTop:()=>8,paddingBottom:()=>8,paddingLeft:()=>6,paddingRight:()=>6,fillColor:row=>row>0&&row%2===0?LIGHT:null};
const headerCell=(value,right=false)=>({text:value,bold:true,color:'#FFFFFF',fillColor:GREEN,fontSize:8.5,alignment:right?'right':'left'});
function heading(title,date,logo){return {columns:[{width:130,image:logo,fit:[125,76]},{width:'*',alignment:'right',stack:[{text:title,fontSize:21,bold:true,margin:[0,12,0,5]},{text:'AZAM WORK CONSTRUCTION',bold:true,fontSize:9},{text:date,color:GRAY,fontSize:9,margin:[0,5,0,0]}]}],margin:[0,0,0,18]};}
const base={pageSize:'A4',pageMargins:[38,30,38,40],defaultStyle:{font:'Roboto',fontSize:9.5,color:GREEN,lineHeight:1.2},footer};
export function quotationDefinition(snapshot,logo){
 const q=snapshot.calculation;
 const rows=q.lines.map((l,i)=>[
  text(i+1),{stack:[{text:text(l.name),bold:true,fontSize:10},...(l.sector==='aircond'?[{text:'Unit + upah asas',color:GRAY,fontSize:8.5,margin:[0,4,0,0]}]:[]),...(l.pricingNote?[{text:text(l.pricingNote),color:GRAY,fontSize:8.5,margin:[0,4,0,0]}]:[])]},
  {text:l.quantity==null?'BELUM DIISI':text(l.quantity)+' '+text(l.unit==='permohonan'?'perm.':l.unit),alignment:'center'},
  {text:currency(l.sellingRate),alignment:'right'},
  {text:currency(l.total),alignment:'right',bold:true}
 ]);
 return {...base,info:{title:'AWC Sebut Harga Pelanggan',author:'Azam Work Construction'},content:[
  heading('Sebut harga',snapshot.date,logo),
  {text:snapshot.reference,bold:true,margin:[0,0,0,8]},
  {columns:[{width:'55%',stack:[{text:'PELANGGAN',bold:true,fontSize:8,color:GRAY},{text:text(snapshot.customer.name)||'Belum diisi',bold:true,fontSize:12,margin:[0,5,0,0]},{text:text(snapshot.customer.location)||'Lokasi belum diisi',margin:[0,5,0,0]}]},{width:'45%',text:'MYR / RM',bold:true,alignment:'right'}],margin:[0,0,0,12]},
  {table:{headerRows:1,keepWithHeaderRows:1,dontBreakRows:true,widths:[18,'*',50,68,73],body:[[headerCell('NO.'),headerCell('ITEM'),headerCell('KUANTITI'),headerCell('JUAL/UNIT',true),headerCell('JUMLAH',true)],...rows]},layout:{...layout,paddingTop:()=>6,paddingBottom:()=>6}},
  {unbreakable:true,stack:[
   {text:q.complete?'Jumlah: '+currency(q.subtotal):'Subtotal item berharga: '+currency(q.subtotal),bold:true,fontSize:15,alignment:'right',margin:[0,12,0,6]},
   ...(!q.complete?[{text:'JUMLAH BELUM LENGKAP',bold:true,color:'#805E23',alignment:'right',margin:[0,0,0,8]}]:[])
  ]}
 ]};
}
export function catalogDefinition(title,products,date,logo,photos){
 const rows=products.map(p=>[
  photos[p.id]?{image:photos[p.id],fit:[70,56],alignment:'center'}:{text:'Gambar belum tersedia',fontSize:8,color:GRAY},
  {stack:[{text:text(p.model),bold:true,fontSize:10},{text:text(p.category),color:GRAY,fontSize:8.5,margin:[0,4,0,0]}]},
  {text:text(p.summary),fontSize:8.5,color:GRAY},
  {stack:[{text:p.price.amount==null?'SEBUT HARGA':currency(p.price.amount),bold:true,alignment:'right'},...(p.sector==='aircond'?[{text:'Upah asas: '+currency(p.installationLabour),fontSize:8,alignment:'right',margin:[0,5,0,0]},{text:'Unit + upah: '+(p.baseTotal==null?'SEBUT HARGA':currency(p.baseTotal)),fontSize:8,alignment:'right',margin:[0,4,0,0]}]:[])]}
 ]);
 return {...base,info:{title:'AWC '+title,author:'Azam Work Construction'},content:[heading(title,date,logo),{text:`${products.length} pilihan | MYR / RM`,bold:true,margin:[0,0,0,8]},{table:{headerRows:1,keepWithHeaderRows:1,dontBreakRows:true,widths:[70,115,'*',85],body:[[headerCell('GAMBAR'),headerCell('MODEL'),headerCell('SPESIFIKASI'),headerCell('JUAL/UNIT',true)],...rows]},layout},...(products.some(p=>p.sector==='cctv')?[
  {text:'DVR, NVR & aksesori CCTV',pageBreak:'before',fontSize:18,bold:true,margin:[0,0,0,10]},
  {text:'Harga seunit. Model, bilangan channel, HDD dan harga recorder perlu disahkan. Semak keserasian kad storan dan bekalan kuasa dengan peralatan.',fontSize:9.5,color:GRAY,margin:[0,0,0,14]},
  {table:{headerRows:1,keepWithHeaderRows:1,dontBreakRows:true,widths:[130,'*',95],body:[
   [headerCell('ITEM'),headerCell('KETERANGAN'),headerCell('JUAL/UNIT',true)],
   ...CCTV_ACCESSORIES.map(p=>[{text:p.model,bold:true},{text:text(p.summary),fontSize:9,color:GRAY},{text:p.price.amount===null?'Ikut sebut harga':currency(p.price.amount),bold:true,alignment:'right'}])
  ]},layout}
 ]:[])]};
}
function blob(definition){return new Promise((resolve,reject)=>{try{globalThis.pdfMake.createPdf(definition).getBlob(resolve);}catch(e){reject(e);}});}
export function servicePricelistDefinition(date,logo){
 return {...base,info:{title:'AWC Harga Servis & Cucian Aircond',author:'Azam Work Construction'},content:[
  heading('Servis & cucian aircond',date,logo),
  ...SERVICE_GROUPS.map(group=>({unbreakable:true,stack:[
   {text:group.name,fontSize:12,bold:true,margin:[0,10,0,7]},
   {table:{headerRows:1,dontBreakRows:true,widths:['*',110,110,110],body:[
    [headerCell('KAPASITI'),...SERVICE_TYPES.map(type=>headerCell(type.name.toUpperCase(),true))],
    ...group.rows.map(row=>[{text:row.capacity,bold:true},...row.rates.map(rate=>({text:currency(rate),alignment:'right'}))])
   ]},layout:{...layout,paddingTop:()=>6,paddingBottom:()=>6}}
  ]}))
 ]};
}
export async function servicePricelistPdf(date){await prepare();return blob(servicePricelistDefinition(date,await photoData('assets/LOGO_AWC.png')));}
export function wiringPricelistDefinition(date,logo){
 let number=0;
 const rowsCount=WIRING_GROUPS.reduce((sum,group)=>sum+group.rows.length,0);
 const tables=WIRING_GROUPS.map(group=>({
  ...(['home','tnb'].includes(group.id)?{pageBreak:'before'}:{}),margin:[0,14,0,0],
  table:{headerRows:2,keepWithHeaderRows:1,dontBreakRows:true,widths:[20,'*',126],body:[
   [{colSpan:3,fillColor:LIGHT,stack:[{text:group.name,fontSize:12,bold:true},{text:group.description,fontSize:9,color:GRAY,margin:[0,5,0,0]}],margin:[0,5,0,5]},'',''],
   [headerCell('NO.'),headerCell('SERVIS & SKOP RINGKAS'),headerCell('HARGA RUJUKAN',true)],
   ...group.rows.map(row=>[
    {text:String(++number).padStart(2,'0'),color:GRAY,fontSize:9},
    {stack:[{text:row.name,bold:true,fontSize:10},{text:row.description,fontSize:9,color:GRAY,lineHeight:1.25,margin:[0,4,0,0]}]},
    {alignment:'right',stack:[
     ...row.options.map(product=>({text:(product.cableType?{standard:'Biasa',sirim:'SIRIM',jkr:'Spesifikasi JKR'}[product.cableType]+': ':'')+wiringPriceLabel(product),fontSize:9.5,bold:true,margin:[0,0,0,3]})),
     {text:'/ '+row.unit,fontSize:8.5,color:GRAY}
    ]}
   ])
  ]},layout:{...layout,paddingTop:()=>7,paddingBottom:()=>7}
 }));
 return {...base,pageMargins:[38,35,38,40],info:{title:'AWC Harga Wiring & Pemasangan',author:'Azam Work Construction'},
  header:page=>page>1?{text:'AWC | Wiring & pemasangan',fontSize:8,color:GRAY,margin:[38,14,38,0]}:null,
  content:[
   heading('Wiring & pemasangan',date,logo),
   {text:`${rowsCount} servis | ${WIRING_GROUPS.length} kategori | Harga dalam RM`,bold:true,fontSize:10,margin:[0,0,0,7]},
   {text:'Senarai penuh termasuk semua pilihan kabel. Harga rujukan tertakluk skop dan keadaan tapak. Harga julat, kadar bermula dan kerja khas perlu disahkan dalam sebut harga.',fontSize:9,color:GRAY,lineHeight:1.3,margin:[0,0,0,2]},
   ...tables,
   {text:'Bila perlu permohonan TNB?',bold:true,fontSize:13,margin:[0,22,0,9]},
   {text:'Penambahan point dinilai mengikut pendawaian dan kapasiti sedia ada. Keperluan naik taraf atau permohonan TNB dimaklumkan selepas semakan.',fontSize:9.5,color:GRAY,margin:[0,0,0,12]},
   ...TNB_GUIDANCE.cases.map(item=>({unbreakable:true,stack:[{text:item.name,bold:true,fontSize:10},{text:item.description,fontSize:9.5,color:GRAY,margin:[0,4,0,0]}],margin:[0,0,0,12]})),
   {text:'Untuk bekalan baharu atau naik taraf sehingga 100A, lantik kontraktor elektrik berdaftar dengan Suruhanjaya Tenaga untuk mengurus dokumen dan permohonan melalui myTNB. Meter dan sambungan bekalan dipasang oleh TNB.',fontSize:9.5,color:GRAY,margin:[0,0,0,12]},
   {text:'RM400 - RM1,000 ialah anggaran upah pengurusan kontraktor sahaja. Caj sambungan rasmi TNB, deposit keselamatan dan duti setem adalah berasingan, mengikut penilaian TNB.',fontSize:9.5,bold:true,color:GREEN,margin:[0,0,0,14]},
   {text:'Rujukan rasmi TNB',bold:true,fontSize:10,margin:[0,0,0,6]},
   ...[['Panduan permohonan',TNB_GUIDANCE.supplyUrl],['Perkhidmatan alih meter',TNB_GUIDANCE.relocationUrl],['Portal myTNB',TNB_GUIDANCE.portalUrl]].map(([label,url])=>({text:label+': '+url,link:url,color:GREEN,decoration:'underline',fontSize:8.5,margin:[0,0,0,6]})),
   {text:'Rujukan TNB disemak '+TNB_GUIDANCE.checked+'.',fontSize:8.5,color:GRAY,margin:[0,4,0,0]}
  ]};
}
export async function wiringPricelistPdf(date){await prepare();return blob(wiringPricelistDefinition(date,await photoData('assets/LOGO_AWC.png')));}
export async function quotationPdf(snapshot){await prepare();return blob(quotationDefinition(snapshot,await photoData('assets/LOGO_AWC.png')));}
export async function catalogPdf(title,products,date){await prepare();const photos={};await Promise.all(products.filter(p=>p.image).map(async p=>{try{photos[p.id]=await photoData(p.image);}catch{}}));return blob(catalogDefinition(title,products,date,await photoData('assets/LOGO_AWC.png'),photos));}
