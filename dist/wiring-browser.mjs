import {WIRING_GROUPS,WIRING_CABLE_OPTIONS} from './wiring-services.mjs';

export const WIRING_ROWS=WIRING_GROUPS.flatMap(group=>group.rows.map(row=>({...row,groupId:group.id,groupName:group.name})));
export const newWiringState=()=>({query:'',category:'all',selectedOnly:false,page:1,pageSize:6,sort:'recommended',cableType:'sirim'});
export const wiringProduct=(row,cableType)=>row.options.find(product=>product.cableType===cableType)||row.options[0];

export function normalizeWiringSearch(value){
 let text=String(value??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 text=text.replace(/([a-z])(\d)/g,'$1 $2').replace(/(\d)([a-z])/g,'$1 $2').replace(/[^\p{L}\p{N}]+/gu,' ');
 const aliases=[
  [/\b(?:water\s*heater|pemanas\s*air)\b/g,'waterheater'],
  [/\b(?:heater)\b/g,'waterheater'],
  [/\b(?:air\s*cond|air\s*con|airconditioner|airconditioning|ac)\b/g,'aircond'],
  [/\b(?:ceiling\s*fan)\b/g,'kipas siling'],
  [/\b(?:distribution board|papan agihan|fuse box)\b/g,'db'],
  [/\b(?:socket|plug)\b/g,'soket'],[/\b(?:fan)\b/g,'kipas'],
  [/\b(?:exhaust|exzos)\b/g,'ekzos'],[/\b(?:light|lighting)\b/g,'lampu'],
  [/\b(?:earth|earthing|ground|grounding)\b/g,'pembumian'],
  [/\b(?:tripping|breaker)\b/g,'trip'],[/\b(?:phase)\b/g,'fasa'],
  [/\b(?:camera|kamera)\b/g,'cctv'],[/\b(?:network|lan|internet|rangkaian)\b/g,'network'],
  [/\b(?:doorbell|loceng)\b/g,'doorbell'],[/\b(?:autogate|auto gate|pagar)\b/g,'autogate'],
  [/\b(?:curtain|langsir)\b/g,'langsir'],[/\b(?:rail|rel)\b/g,'rel'],
  [/\b(?:cabinet|kabinet)\b/g,'kabinet'],[/\b(?:blinds|blind|bidai)\b/g,'bidai'],
  [/\b(?:tap|pili|paip)\b/g,'paip'],[/\b(?:sink|sinki)\b/g,'sinki'],
  [/\b(?:conceal|tanam)\b/g,'conceal']
 ];
 for(const [pattern,replacement] of aliases)text=text.replace(pattern,replacement);
 return text.replace(/\s+/g,' ').trim();
}

export function getWiringView(state,selection=[]){
 const selected=new Set(selection.map(item=>item.id));
 const tokens=normalizeWiringSearch(state.query).split(' ').filter(Boolean);
 const isSelected=row=>row.options.some(option=>selected.has(option.id));
 const matched=WIRING_ROWS.filter(row=>tokens.every(token=>normalizeWiringSearch(row.name+' '+row.description+' '+row.groupName).includes(token))&&(!state.selectedOnly||isSelected(row)));
 const counts=Object.fromEntries(WIRING_GROUPS.map(group=>[group.id,matched.filter(row=>row.groupId===group.id).length]));
 const rows=matched.filter(row=>state.category==='all'||row.groupId===state.category);
 if(state.sort!=='recommended')rows.sort((a,b)=>{
  if(state.sort==='name')return a.name.localeCompare(b.name,'ms');
  const price=row=>{const p=wiringProduct(row,state.cableType).price;return p.amount??p.min??null;};
  const aPrice=price(a),bPrice=price(b);
  if(aPrice===null)return bPrice===null?0:1;if(bPrice===null)return -1;
  return state.sort==='price-low'?aPrice-bPrice:bPrice-aPrice;
 });
 const pages=Math.max(1,Math.ceil(rows.length/state.pageSize)),page=Math.max(1,Math.min(state.page,pages));
 const start=rows.length?(page-1)*state.pageSize:0;
 return {rows:rows.slice(start,start+state.pageSize),total:rows.length,matched:matched.length,counts,page,pages,start:rows.length?start+1:0,end:Math.min(start+state.pageSize,rows.length),selectedRows:WIRING_ROWS.filter(isSelected).length};
}

export function wiringSelectionText(row,selection){
 return row.options.flatMap(product=>{
  const item=selection.find(item=>item.id===product.id);if(!item)return [];
  const grade=WIRING_CABLE_OPTIONS.find(option=>option.id===product.cableType)?.name;
  return [(grade?grade+': ':'')+(Number(item.quantity)||0)+' '+product.unit];
 }).join('; ');
}
