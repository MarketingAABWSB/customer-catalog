import {EXTRAS,ADDITIONAL_CHARGES,calculateSelection,saleRate,validQuantity,allowsDecimalQuantity} from './customer-quote.mjs';
import {quoteMarkup,quoteText,quoteSummary} from './customer-quote-ui.mjs';
import {newQuote,newId,customProduct,normalizeQuote,numberQuoteReferences,CUSTOM_UNITS} from './customer-drafts.mjs';
import {icon} from './icons.mjs';
import {SERVICE_GROUPS,SERVICE_TYPES,AIRCOND_SERVICES,serviceId} from './aircond-services.mjs';
import {WIRING_PRODUCTS,LEGACY_WIRING} from './wiring-services.mjs';
import {wiringMarkup,wiringResultsMarkup,wiringPaginationMarkup,WIRING_CATEGORY_LABELS,WIRING_SELECT_LABELS} from './wiring-ui.mjs';
import {WIRING_ROWS,newWiringState,getWiringView,wiringSelectionText} from './wiring-browser.mjs';
import {CCTV_ACCESSORIES,CCTV_ACCESSORY_GROUPS} from './cctv-accessories.mjs';
import {componentChoices,componentPickerMarkup,updateComponentPicker} from './cctv-components-ui.mjs';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>v==null?'Harga ikut sebut harga':new Intl.NumberFormat('en-MY',{style:'currency',currency:'MYR'}).format(v);
const date=v=>v?new Date(v+'T12:00:00+08:00').toLocaleDateString('ms-MY',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kuala_Lumpur'}):'';
const safeLink=(url,label)=>/^https:\/\//.test(url||'')?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`:'';
const svg=(kind='aircond')=>`<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${kind==='wiring'?'<path d="M19 7v12m12-12v12M13 19h24v9a12 12 0 0 1-12 12v5a9 9 0 0 0 18 0v-9M39 27h8v9h-8z"/>':'<rect x="6" y="14" width="52" height="26" rx="5"/><path d="M10 31h44M17 36h30M21 46v8m11-8v11m11-11v8M45 22h6"/>'}</svg>`;
let products=[],sector='cctv',currentPage='cctv',query='',quick='All models',filters={},sort='recommended',view='grid',page=1,pageSize=12,compare=[],storageAvailable=true;
const CCTV_QUICK=[['All models','grid'],['Indoor','home'],['Outdoor','outdoor'],['Solar','sun'],['4G','wifi'],['Dual lens','camera'],['Doorbell','home']];
const initialQuote=newQuote();
let selection=[],customer=initialQuote.customer,quoteReference=initialQuote.reference,draftId=initialQuote.id,drafts=[];
const storageKey='awc-customer-selling-quote-v2';
const draftsKey='awc-customer-drafts-v1';
const referenceSequenceKey='awc-customer-quote-sequence-v1';
let referenceSequence=0;
let toastTimer;
let pendingQuoteDeletion=null;
const serviceFeedbackTimers=new WeakMap();
const wiringState=newWiringState(),wiringOpenRows=new Set();
const componentVariants=componentChoices();
const find=id=>products.find(p=>p.id===id)||customProduct(selection.find(item=>item.id===id));
const wiring=[...WIRING_PRODUCTS,...LEGACY_WIRING];
const cctvSpecLabels={resolution:'Resolusi',connectivity:'Sambungan',power:'Bekalan kuasa',storage:'Storan',nightVision:'Penglihatan malam',audio:'Audio',ai:'Pengesanan',coverage:'Liputan',lens:'Lensa',frameRate:'Kadar bingkai',protocols:'Protokol',weather:'Kegunaan & cuaca'};
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3300);}
function restore(){
 let currentReadable=false,draftsReadable=false;
 try{
  const stored=JSON.parse(localStorage.getItem(storageKey)||localStorage.getItem('awc-customer-enquiry-v1')||'null');
  const current=normalizeQuote(stored,id=>products.find(p=>p.id===id));if(current)applyQuote(current);currentReadable=stored===null||!!current;
 }catch{storageAvailable=false;}
 try{const stored=JSON.parse(localStorage.getItem(draftsKey)||'[]');if(Array.isArray(stored)){const seen=new Set();drafts=stored.map(q=>normalizeQuote(q,id=>products.find(p=>p.id===id))).filter(q=>q&&!seen.has(q.id)&&seen.add(q.id));draftsReadable=true;}}catch{storageAvailable=false;}
 const previousDrafts=drafts;
 const numbered=numberReferences([...drafts].reverse().concat(currentReadable?[storedQuote()]:[]));
 if(currentReadable)applyQuote(numbered.pop());drafts=numbered.reverse();
 if(draftsReadable&&drafts.some((draft,index)=>draft.reference!==previousDrafts[index].reference))try{localStorage.setItem(draftsKey,JSON.stringify(drafts));}catch{storageAvailable=false;}
 if(currentReadable)save();
}
function numberReferences(quotes){
 try{const stored=Number(localStorage.getItem(referenceSequenceKey));if(Number.isSafeInteger(stored)&&stored>=0)referenceSequence=Math.max(referenceSequence,stored);}catch{storageAvailable=false;}
 const numbered=numberQuoteReferences(quotes,referenceSequence);referenceSequence=numbered.sequence;
 try{localStorage.setItem(referenceSequenceKey,String(referenceSequence));}catch{storageAvailable=false;}
 return numbered.quotes;
}
function applyQuote(q){selection=structuredClone(q.items);customer={...q.customer};quoteReference=q.reference;draftId=q.id;}
function storedQuote(){return {id:draftId,reference:quoteReference,customer:{...customer},items:selection.map(item=>({...structuredClone(item),sellingRate:saleRate(item,find(item.id))}))};}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(storedQuote()));}catch{storageAvailable=false;}updateCounts();}
function hasQuote(){return selection.length||customer.name.trim()||customer.location.trim();}
function saveDraft(render=true){
 if(!hasQuote()){if(render)toast('Tambah item atau maklumat pelanggan dahulu.');return true;}
 const snapshot={...storedQuote(),savedAt:new Date().toISOString()},next=[snapshot,...drafts.filter(q=>q.id!==draftId)];
 try{localStorage.setItem(draftsKey,JSON.stringify(next));drafts=next;save();if(render){renderEnquiry();toast('Draf disimpan.');}return true;}
 catch{storageAvailable=false;toast('Draf tidak dapat disimpan.');return false;}
}
function startQuote(){
 if(hasQuote()&&!saveDraft(false))return;
 const existing=hasQuote()||quoteReference.trim()?[storedQuote()]:[];
 const numbered=numberReferences([...drafts].reverse().concat(existing,newQuote()));
 const next=numbered.pop(),previous=existing.length?numbered.pop():null,numberedDrafts=numbered.reverse();
 if(numberedDrafts.some((draft,index)=>draft.reference!==drafts[index].reference)){
  try{localStorage.setItem(draftsKey,JSON.stringify(numberedDrafts));drafts=numberedDrafts;}
  catch{storageAvailable=false;if(previous)applyQuote(previous);save();renderEnquiry();toast('Draf tidak dapat disimpan.');return;}
 }
 applyQuote(next);save();renderEnquiry();toast('Sebut harga baharu.');
}
function loadDraft(id){
 const target=drafts.find(q=>q.id===id);if(!target)return;
 if(draftId!==id&&hasQuote()&&!saveDraft(false))return;
 applyQuote(target);save();renderEnquiry();toast('Draf dibuka.');
}
function requestQuoteDeletion({draft=false,name,commit,focusAfter}){
 const dialog=$('#quote-delete-dialog');if(dialog.open)return;
 $('#quote-delete-title').textContent=draft?'Padam draf ini?':'Buang item ini?';
 $('#quote-delete-description').textContent=draft?'Draf ini akan dipadam daripada simpanan pelayar dan tidak boleh dipulihkan.':'Item ini akan dibuang daripada sebut harga semasa. Jumlah akan dikemas kini.';
 $('#quote-delete-kind').textContent=draft?'Draf tersimpan':'Item sebut harga';
 $('#quote-delete-name').textContent=name;
 $('.quote-delete-confirm').textContent=draft?'Padam draf':'Buang item';
 pendingQuoteDeletion={commit,focusAfter,trigger:document.activeElement};
 dialog.showModal();$('#quote-delete-cancel').focus({preventScroll:true});
}
function finishQuoteDeletion(confirmed=false){
 const pending=pendingQuoteDeletion;pendingQuoteDeletion=null;
 $('#quote-delete-dialog').close();if(!pending)return;
 if(confirmed){pending.commit();pending.focusAfter()?.focus();}
 else if(pending.trigger?.isConnected&&pending.trigger.getClientRects().length)pending.trigger.focus({preventScroll:true});
}
function quoteDeletionFocus(selector,index){const buttons=$$(selector);return buttons[Math.min(index,buttons.length-1)]||$('#page-enquiry [data-action="save-draft"]');}
function deleteDraft(id){
 const draft=drafts.find(q=>q.id===id);if(!draft)return;
 const index=$$('[data-delete-draft]').findIndex(button=>button.dataset.deleteDraft===id);
 requestQuoteDeletion({draft:true,name:draft.reference,focusAfter:()=>quoteDeletionFocus('[data-delete-draft]',index),commit:()=>{
  if(!drafts.some(q=>q.id===id))return;
  const next=drafts.filter(q=>q.id!==id);
  try{localStorage.setItem(draftsKey,JSON.stringify(next));drafts=next;renderEnquiry();toast('Draf dipadam.');}catch{toast('Draf tidak dapat dipadam.');}
 }});
}
function removeQuoteItem(id){
 const item=selection.find(item=>item.id===id);if(!item)return;
 const index=$$('[data-remove]').findIndex(button=>button.dataset.remove===id);
 requestQuoteDeletion({name:find(id).model,focusAfter:()=>quoteDeletionFocus('[data-remove]',index),commit:()=>{
  if(!selection.some(item=>item.id===id))return;
  selection=selection.filter(item=>item.id!==id);save();renderEnquiry();
 }});
}
function addCustom(){const id='custom-'+newId();selection.push({id,custom:{name:'Item tambahan',unit:'unit'},quantity:1,sellingRate:null});save();renderEnquiry();$('[data-custom-name="'+id+'"]').focus();}
function updateCounts(){const n=selection.length;$$('#nav-count,#heading-count,#extras-quote-count').forEach(el=>el.textContent=n);$('#extras-quote-count')?.closest('a').setAttribute('aria-label',`Buka sebut harga, ${n} item`);updateServiceQuote();updateWiringSelection();}
function add(id){
 if(!find(id))return;const item=selection.find(x=>x.id===id);
 const limit=allowsDecimalQuantity(find(id))?99999:99;if(item&&Number(item.quantity)+1>limit){toast('Kuantiti maksimum telah dicapai.');return;}
 if(item)item.quantity=(Number(item.quantity)||0)+1;else selection.push({id,quantity:1});save();
 if(currentPage==='aircond-service'&&find(id).sector==='service'){
  confirmAddedButton(id);
  toast(`Ditambah ke sebut harga. Kuantiti servis ini: ${selection.find(item=>item.id===id).quantity} unit.`);
 }else{if(currentPage==='wiring'&&find(id).sector==='wiring')confirmAddedButton(id);toast('Ditambah ke sebut harga.');}
 if(currentPage==='enquiry'){
  const keepComponentFocus=document.activeElement?.matches('#page-enquiry .component-add');
  renderEnquiry();if(keepComponentFocus)$('#page-enquiry .component-add').focus({preventScroll:true});
 }
}
function sectionProducts(){return products.filter(p=>p.sector===sector);}
function filterValue(p,key,value){return ['location','connection','tags','features'].includes(key)?(p.tags||[]).includes(value):String(p[key])===String(value);}
function matches(p){
 const normalize=value=>String(value??'').toLowerCase().replace(/[\s\-\u2010-\u2015]/g,'');
 const words=query.trim().split(/\s+/).map(normalize).filter(Boolean),fields=[p.brand,p.model,p.category,p.summary,p.form,p.useCase,...Object.values(p.specs||{}),...(p.tags||[])].map(normalize);
 if(!words.every(word=>fields.some(field=>field.includes(word))))return false;
 if(quick!=='All models'&&(p.sector==='cctv'?!(p.tags||[]).includes(quick):p.category!==quick))return false;
 for(const [key,values] of Object.entries(filters))if(values.length&&!(key==='features'?values.every(v=>filterValue(p,key,v)):values.some(v=>filterValue(p,key,v))))return false;
 const min=$('#min-price').value,max=$('#max-price').value;
 if((min!==''||max!=='')&&p.price.amount==null)return false;
 if(min!==''&&p.price.amount<Number(min))return false;
 if(max!==''&&p.price.amount>Number(max))return false;
 return true;
}
function filtered(){
 const all=sectionProducts().filter(matches);
 return all.sort((a,b)=>{
  if(sort.startsWith('price-')){
   if(a.price.amount==null&&b.price.amount==null)return 0;
   if(a.price.amount==null)return 1;if(b.price.amount==null)return -1;
   return sort==='price-low'?a.price.amount-b.price.amount:b.price.amount-a.price.amount;
  }
  if(sort==='brand')return a.brand.localeCompare(b.brand)||a.model.localeCompare(b.model,undefined,{numeric:true});
  if(sort==='model')return a.model.localeCompare(b.model,undefined,{numeric:true});
  if(sort==='resolution')return (b.mp??b.hp??0)-(a.mp??a.hp??0);
  return 0;
 });
}
function filterGroup(key,title,values){return `<div class="filter-group"><h3>${esc(title)}${key==='features'?'<span>Match all</span>':''}</h3>${key==='mp'?`<div class="resolution-options">${values.map(value=>`<button class="resolution-option ${(filters.mp||[]).includes(String(value))?'active':''}" data-filter-mp="${value}" aria-pressed="${(filters.mp||[]).includes(String(value))}">${value===8?'8MP / 4K':value+'MP'}</button>`).join('')}</div>`:values.map(value=>`<label class="check-row"><input type="checkbox" data-filter="${key}" value="${esc(value)}" ${(filters[key]||[]).includes(String(value))?'checked':''}><span>${esc(key==='hp'?value+'HP':value)}</span><span class="filter-total">${sectionProducts().filter(p=>filterValue(p,key,value)).length}</span></label>`).join('')}</div>`;}
function renderFilterGroups(){
 const ps=sectionProducts();let html=filterGroup('brand','Jenama',[...new Set(ps.map(p=>p.brand))]);
 if(sector==='aircond')html+=filterGroup('hp','Horsepower (HP)',[...new Set(ps.map(p=>p.hp))].sort((a,b)=>a-b))+filterGroup('category','Jenis',['Non-Inverter','Inverter']);
 else html+=filterGroup('location','Lokasi',['Indoor','Outdoor'])+filterGroup('connection','Sistem & sambungan',['Wi-Fi','PoE','Analog','4G'])+filterGroup('tags','Jenis & kuasa',['Pan/tilt','Dual lens','Doorbell','Solar','Battery'])+filterGroup('mp','Resolusi',[...new Set(ps.map(p=>p.mp).filter(Number.isFinite))].sort((a,b)=>a-b))+filterGroup('features','Ciri utama',['Two-way audio','Colour night','Detection']);
 $('#filter-groups').innerHTML=html;
 const cats=sector==='cctv'?CCTV_QUICK:[['All models','grid'],['Non-Inverter','sun'],['Inverter','bolt']];
 $('#quick-tabs').innerHTML=cats.map(([name,ic])=>`<button class="quick-tab ${quick===name?'active':''}" data-quick="${esc(name)}" aria-pressed="${quick===name}">${icon(ic)} ${esc(name)}</button>`).join('');
}
function resetFilters(){query='';filters={};quick='All models';page=1;$('#search').value='';$('#min-price').value='';$('#max-price').value='';renderFilterGroups();renderCatalog();}
function photo(p,detail=false){return p.image?`<img src="${esc(p.image)}" alt="${esc(p.sector==='aircond'?'Ilustrasi siri '+(p.imageProof?.depictedModel||p.brand+' '+p.series):p.model)}" loading="${detail?'eager':'lazy'}" decoding="async">`:`<div class="placeholder-product">${svg(p.sector)}<span>Gambar model belum tersedia</span></div>`;}
function priceMarkup(p){
 const q=p.price;return `<div class="customer-price"><strong>Jual/unit</strong><span class="price-amount">${money(q.amount)}</span>${p.sector==='aircond'?`<div class="breakdown"><div><span>Upah asas</span><strong>${money(p.installationLabour)}</strong></div><div><span>Unit + upah asas</span><strong>${p.baseTotal==null?'Sebut harga':money(p.baseTotal)}</strong></div></div>`:''}</div>`;
}
function card(p){
 const chosen=compare.includes(p.id),tags=p.tags||[],dualBand=p.specs?.connectivity?.includes('5 GHz');
 const type=p.sector==='aircond'?p.category:tags.includes('Doorbell')?'Video doorbell':tags.includes('Solar')?'Solar camera':tags.includes('Outdoor')?'Outdoor camera':tags.includes('Indoor')?'Indoor camera':p.category;
 const connection=p.model==='Tapo C325WB'?'Wi-Fi / PoE (V2)':tags.includes('4G')?(tags.includes('Wi-Fi')?'4G + Wi-Fi':'4G LTE'):tags.includes('Wi-Fi')?(dualBand?'Dual-band Wi-Fi':'2.4 GHz Wi-Fi'):tags.includes('PoE')?'IP / PoE':tags.includes('Analog')?'Analog DVR':'IP / network';
 const coverage=tags.includes('Pan/tilt')?'Pan / tilt':tags.includes('Dual lens')?'Dual lens':p.form;
 const fourth=tags.includes('Two-way audio')?['audio','Two-way audio']:p.specs?.weather?['shield',p.specs.weather.split(' · ')[0]]:['storage',tags.includes('Analog')?'DVR storage':'NVR storage'];
 const specs=p.sector==='aircond'?[['resolution',p.hp+'HP'],['bolt',p.category]]:[['resolution',p.resolutionLabel],['wifi',connection],['rotate',coverage],fourth];
 return `<article class="product-card ${p.sector==='aircond'?'aircond-card':''} ${chosen?'selected':''}" data-product-id="${esc(p.id)}"><div class="product-visual"><span class="visual-label">${esc(type)}</span><button class="compare-toggle ${chosen?'selected':''}" data-compare="${esc(p.id)}" aria-label="Bandingkan ${esc(p.model)}" aria-pressed="${chosen}">${icon(chosen?'check':'compare')}<span class="compare-toggle-label">${chosen?'Selected':'Compare'}</span></button>${photo(p)}</div><div class="product-info"><div class="product-brand">${esc(p.brand==='Tapo'?'TP-LINK TAPO':p.brand)}</div><button class="product-name" data-detail="${esc(p.id)}">${esc(p.model)}</button><p class="product-description">${esc(p.summary)}</p><div class="spec-grid">${specs.map(([ic,value])=>`<div class="card-spec">${icon(ic)}<span>${esc(value)}</span></div>`).join('')}</div>${priceMarkup(p)}<div class="card-actions"><button class="button details-btn" data-detail="${esc(p.id)}">View specs</button><button class="button add-btn" data-add="${esc(p.id)}">${icon('plus')} Add to quote</button></div></div></article>`;
}
function renderCatalog(){
 const all=filtered(),pages=Math.max(1,Math.ceil(all.length/pageSize));page=Math.max(1,Math.min(page,pages));
 const visible=all.slice((page-1)*pageSize,page*pageSize);
 $('#products').innerHTML=visible.map(card).join('');$('#products').classList.toggle('list',view==='list');$('#empty').hidden=all.length>0;
 $('#result-count').textContent=`${all.length} ${sector==='aircond'?'pilihan HP':'models'}`;
 const chips=[];if(query)chips.push(['search',query]);if(quick!=='All models')chips.push(['quick',quick]);
 for(const [key,values] of Object.entries(filters))for(const v of values)chips.push([key,v]);
 if($('#min-price').value)chips.push(['min','Min RM '+$('#min-price').value]);if($('#max-price').value)chips.push(['max','Max RM '+$('#max-price').value]);
 $('#active-filters').innerHTML=chips.map(([key,value])=>`<button class="filter-chip" data-clear="${key}" data-value="${esc(value)}" aria-label="Buang tapisan ${esc(value)}">${esc(value)} ×</button>`).join('');
 $('#filter-count').textContent=chips.length?`(${chips.length})`:'';$('#mobile-filter-count').hidden=!chips.length;$('#mobile-filter-count').textContent=chips.length;$('#filter-result-count').textContent=all.length;
 const start=all.length?(page-1)*pageSize+1:0;
 $('#catalog-pagination').innerHTML=all.length?`<nav class="pagination" aria-label="Halaman katalog"><span class="pagination-range">${start}–${Math.min(page*pageSize,all.length)} daripada ${all.length}</span><label class="pagination-size">Setiap halaman<select id="page-size" aria-label="Bilangan pilihan setiap halaman">${[12,24,48].map(n=>`<option ${pageSize===n?'selected':''}>${n}</option>`).join('')}</select></label><div class="pagination-buttons"><button data-pager="${page-1}" ${page===1?'disabled':''} aria-label="Halaman sebelumnya">Prev</button>${Array.from({length:pages},(_,i)=>i+1).map(n=>`<button data-pager="${n}" ${page===n?'aria-current="page"':''} aria-label="Halaman ${n}">${n}</button>`).join('')}<button data-pager="${page+1}" ${page===pages?'disabled':''} aria-label="Halaman seterusnya">Next</button></div></nav>`:'';
}
function openDetails(id){
 const p=find(id);if(!p||!['cctv','aircond'].includes(p.sector))return;
 const source=p.imageProof?.sourcePageUrl?.includes('/wp-json/')?p.imageProof.sourceAssetUrl:p.imageProof?.sourcePageUrl||p.officialUrl;
 const entries=p.sector==='aircond'?[['Kapasiti',p.hp+'HP'],['Jenis',p.category],['Pemasangan','Wall-mounted']]:Object.entries(cctvSpecLabels).map(([key,label])=>[label,p.specs?.[key]||'-']);
 const details=`<h3>Spesifikasi utama</h3><dl class="spec-table">${entries.map(([label,value])=>`<div class="spec-row"><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
 $('#product-detail').innerHTML=`<div class="dialog-header"><h2>${esc(p.model)}</h2><button class="close-btn" data-close="product-dialog" aria-label="Tutup maklumat produk">${icon('x')}</button></div><div class="detail-layout"><div class="detail-image">${photo(p,true)}</div><div class="detail-intro"><div class="product-brand">${esc(p.brand)} / ${esc(p.category)}</div><h3>${esc(p.summary)}</h3>${priceMarkup(p)}<div class="detail-actions"><button class="button dark" data-add="${esc(p.id)}">${icon('plus')} Add to quote</button></div></div></div><div class="detail-section">${details}<div class="source-links">${safeLink(p.sector==='aircond'?source:p.specSourceUrl||p.officialUrl||source,p.sector==='aircond'?'Sumber gambar rasmi':'Spesifikasi rasmi')}${safeLink(p.datasheetUrl,'Datasheet')}</div></div>`;
 $('#product-dialog').showModal();
}
function toggleCompare(id){
 const p=find(id);if(!p)return;
 if(compare.includes(id))compare=compare.filter(x=>x!==id);
 else{
  if(compare.length&&find(compare[0]).sector!==p.sector){toast('Kosongkan perbandingan sebelum memilih kategori lain.');return;}
  if(compare.length>=4){toast('Bandingkan sehingga empat pilihan pada satu masa.');return;}compare.push(id);
 }
 renderCompareTray();if(['cctv','aircond'].includes(currentPage))renderCatalog();
}
function renderCompareTray(){
 const ps=compare.map(find).filter(Boolean);$('#compare-tray').hidden=!ps.length;
 $('#compare-tray').innerHTML=`<div class="compare-title">Bandingkan pilihan<small>${ps.length} daripada 4</small></div><div class="tray-products">${ps.map(p=>`<span class="tray-product">${esc(p.model)}<button data-compare="${esc(p.id)}" aria-label="Buang ${esc(p.model)} daripada perbandingan">×</button></span>`).join('')}</div><button class="button mint" data-action="compare" ${ps.length<2?'disabled':''}>Bandingkan</button><button class="tray-clear" data-action="clear-compare">Kosongkan</button>`;
 document.body.classList.toggle('has-compare',!!ps.length);
}
function openCompare(){
 const ps=compare.map(find).filter(Boolean);if(ps.length<2)return;const ac=ps[0].sector==='aircond';
 const rows=ac?[['Kapasiti',p=>p.hp+'HP'],['Jenis',p=>p.category],['Jual/unit',p=>money(p.price.amount)],['Upah asas',p=>money(p.installationLabour)],['Unit + upah asas',p=>money(p.baseTotal)]]:[['Jual/unit',p=>money(p.price.amount)],...Object.entries(cctvSpecLabels).map(([key,label])=>[label,p=>p.specs?.[key]||'-'])];
 $('#compare-content').innerHTML=`<div class="dialog-header"><h2>Bandingkan ${ac?'aircond':'CCTV'}</h2><button class="close-btn" data-close="compare-dialog" aria-label="Tutup perbandingan">${icon('x')}</button></div><div class="compare-body"><div class="table-scroll compare-table-scroll" tabindex="0" role="region" aria-label="Perbandingan spesifikasi ${ac?'aircond':'CCTV'}"><table class="compare-table" style="--compare-model-count:${ps.length}"><thead><tr><th scope="col">Spesifikasi</th>${ps.map(p=>`<th scope="col"><div class="compare-product-head">${p.image?photo(p):'<span>Gambar belum tersedia</span>'}<strong>${esc(p.model)}</strong><button class="button dark" data-add="${esc(p.id)}">Tambah pilihan</button></div></th>`).join('')}</tr></thead><tbody>${rows.map(([label,get])=>`<tr><th scope="row">${label}</th>${ps.map(p=>`<td>${esc(get(p))}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
 $('#compare-dialog').showModal();
}
function renderWiring(){
 rememberWiringDetails();$('#page-wiring').innerHTML=wiringMarkup(wiringState);renderWiringResults();
}
function rememberWiringDetails(){
 for(const details of $$('#page-wiring [data-wiring-details]')){
  if(details.open)wiringOpenRows.add(details.dataset.wiringDetails);else wiringOpenRows.delete(details.dataset.wiringDetails);
 }
}
function renderWiringResults(focusResults=false){
 rememberWiringDetails();const root=$('#page-wiring'),view=getWiringView(wiringState,selection);wiringState.page=view.page;
 $('#wiring-result-list').innerHTML=wiringResultsMarkup(view,wiringState,selection,wiringOpenRows);
 $('#wiring-pagination').innerHTML=wiringPaginationMarkup(view,wiringState);
 $('#wiring-results-title').textContent=(wiringState.selectedOnly?'Pilihan saya · ':'')+WIRING_CATEGORY_LABELS[wiringState.category];
 $('#wiring-result-status').textContent=view.total?`${view.start}-${view.end} daripada ${view.total} servis`+(wiringState.query.trim()?` untuk “${wiringState.query.trim()}”`:''):'0 servis sepadan';
 $('#wiring-category').value=wiringState.category;$('#wiring-selected').checked=wiringState.selectedOnly;
 root.querySelector('[data-wiring-action="clear-query"]').hidden=!wiringState.query;
 root.querySelector('.wiring-filterbar [data-wiring-action="reset"]').hidden=!(wiringState.query||wiringState.category!=='all'||wiringState.selectedOnly);
 for(const button of root.querySelectorAll('[data-wiring-category]'))button.setAttribute('aria-pressed',String(button.dataset.wiringCategory===wiringState.category));
 for(const count of root.querySelectorAll('[data-wiring-category-count]'))count.textContent=count.dataset.wiringCategoryCount==='all'?view.matched:view.counts[count.dataset.wiringCategoryCount];
 for(const option of $('#wiring-category').options)option.textContent=WIRING_SELECT_LABELS[option.value]+' ('+(option.value==='all'?view.matched:view.counts[option.value])+')';
 if(wiringState.category==='tnb')root.querySelector('.wiring-tnb-guide').open=true;
 updateWiringSelection();
 if(focusResults){$('#wiring-results-title').focus({preventScroll:true});$('#wiring-results-title').scrollIntoView({block:'start',behavior:'instant'});}
}
function setWiringCategory(category){
 wiringState.category=category;wiringState.page=1;renderWiringResults();
 const heading=$('#wiring-results-title'),bounds=heading.getBoundingClientRect();
 if(bounds.top<20||bounds.bottom>innerHeight-110)heading.scrollIntoView({block:'start',behavior:'instant'});
}
function updateWiringSelection(){
 const root=$('#page-wiring'),items=selection.filter(item=>find(item.id)?.sector==='wiring');
 document.body.classList.toggle('has-wiring-quote',currentPage==='wiring'&&!!items.length);
 const count=root.querySelector('#wiring-quote-count');if(!count)return;
 count.textContent=selection.length;
 count.closest('a').setAttribute('aria-label',`Buka sebut harga, ${selection.length} item`);
 $('#wiring-selected-count').textContent=getWiringView(wiringState,selection).selectedRows;
 for(const button of root.querySelectorAll('.wiring-add')){
  const product=find(button.dataset.add),quantity=Number(selection.find(item=>item.id===product.id)?.quantity)||0,badge=button.querySelector('.service-quantity-badge');
  badge.hidden=quantity<=0;badge.textContent=quantity;
  button.setAttribute('aria-label',`Tambah ${product.model} ke sebut harga`+(quantity>0?`. Sudah ${quantity} ${product.unit} ditambah; tekan untuk tambah lagi.`:''));
 }
 for(const element of root.querySelectorAll('[data-wiring-row]')){
  const row=WIRING_ROWS.find(row=>row.id===element.dataset.wiringRow),text=wiringSelectionText(row,selection),note=element.querySelector('.wiring-row-selection');
  note.hidden=!text;note.querySelector('span').textContent=text;
 }
 const bar=root.querySelector('.wiring-quote-bar');bar.hidden=!items.length;
 $('#wiring-quote-summary').textContent=`${items.length} pilihan servis`;
 $('#wiring-quote-bar-count').textContent=items.length;
 root.classList.toggle('has-wiring-selection',!!items.length);
}
function aircondNav(active){return `<a class="quick-tab ${active==='catalog'?'active':''}" href="#aircond" ${active==='catalog'?'aria-current="page"':''}>Katalog aircond</a><a class="quick-tab ${active==='service'?'active':''}" href="#aircond-service" ${active==='service'?'aria-current="page"':''}>Servis &amp; cucian</a>`;}
function renderAircondService(){
 const methods=SERVICE_TYPES.map(type=>`<th id="service-method-${type.id}" scope="col">${type.name.split(' ').map(word=>`<span>${esc(word)}</span>`).join(' ')}</th>`).join('');
 const groups=SERVICE_GROUPS.map(group=>`<tbody aria-labelledby="service-group-${group.id}">
  <tr class="service-group"><th id="service-group-${group.id}" scope="rowgroup" colspan="4">${esc(group.name)}</th></tr>
  ${group.rows.map(row=>`<tr class="service-capacity-row"><th id="${serviceId(group.id,row.capacity,'capacity')}" scope="row"><span class="service-capacity-value">${esc(row.capacity.replace('HP',''))}</span> HP</th>${SERVICE_TYPES.map((type,i)=>`<td headers="service-group-${group.id} ${serviceId(group.id,row.capacity,'capacity')} service-method-${type.id}"><button class="service-rate" data-add="${serviceId(group.id,row.capacity,type.id)}" aria-label="Tambah ${esc(type.name)} ${esc(group.name)} ${esc(row.capacity)}, RM${row.rates[i]} seunit, ke sebut harga"><span class="service-price">RM${row.rates[i]}</span><span class="service-add-control" aria-hidden="true"><span class="service-add-plus">${icon('plus')}</span><span class="service-add-check">${icon('check')}</span><span class="service-quantity-badge" hidden></span></span></button></td>`).join('')}</tr>`).join('')}
 </tbody>`).join('');
 $('#page-aircond-service').innerHTML=`<div class="pageheading"><h1>Servis &amp; cucian aircond</h1><div class="pageheading-actions"><button class="button outline" data-action="service-pdf">${icon('download')} Muat turun PDF</button><a class="button dark" href="#enquiry">${icon('file')} Buka sebut harga</a></div></div>
  <nav class="quick-tabs aircond-sections" aria-label="Bahagian aircond">${aircondNav('service')}</nav>
  <p id="service-price-help" class="service-price-help">Harga seunit. Tekan + untuk tambah servis, kemudian pilih Buka sebut harga.</p>
  <table class="service-price-table" aria-label="Senarai harga servis dan cucian aircond" aria-describedby="service-price-help"><colgroup><col><col><col><col></colgroup><thead><tr><th scope="col">Kapasiti</th>${methods}</tr></thead>${groups}</table>
  <div class="service-quote-bar" hidden><span id="service-quote-summary"></span><a class="button mint" href="#enquiry">${icon('file')} Buka sebut harga</a></div>`;
}
function updateServiceQuote(){
 const root=$('#page-aircond-service'),bar=root.querySelector('.service-quote-bar');
 if(!bar)return;
 const items=selection.filter(item=>find(item.id)?.sector==='service'),quantities=new Map(items.map(item=>[item.id,Number(item.quantity)||0]));
 for(const button of root.querySelectorAll('.service-rate')){
  const product=find(button.dataset.add),quantity=quantities.get(product.id)||0,badge=button.querySelector('.service-quantity-badge');
  button.classList.toggle('is-added',quantity>0);badge.hidden=quantity<=0;badge.textContent=quantity;
  const action=`Tambah ${product.method} ${product.category} ${product.capacity}, RM${product.price.amount} seunit, ke sebut harga`;
  button.setAttribute('aria-label',action+(quantity>0?`. Sudah ${quantity} unit ditambah; tekan untuk tambah lagi.`:''));
  button.title=quantity>0?`${quantity} unit ditambah. Tambah satu lagi`:'Tambah ke sebut harga';
 }
 const units=items.reduce((sum,item)=>sum+(validQuantity(item.quantity,find(item.id))?Number(item.quantity):0),0);
 $('#service-quote-summary').textContent=items.every(item=>validQuantity(item.quantity,find(item.id)))?`${units} unit servis dalam sebut harga`:`${items.length} pilihan servis dalam sebut harga`;
 bar.hidden=!items.length;root.classList.toggle('has-service-selection',!!items.length);
 document.body.classList.toggle('has-service-quote',currentPage==='aircond-service'&&!!items.length);
}
function keepServiceControlVisible(button){
 const bar=currentPage==='wiring'?$('#page-wiring .wiring-quote-bar'):currentPage==='aircond-service'?$('#page-aircond-service .service-quote-bar'):null;if(!bar||bar.hidden||bar.contains(button))return;
 const overlap=button.getBoundingClientRect().bottom-bar.getBoundingClientRect().top+12;
 if(overlap>0)window.scrollBy({top:overlap,behavior:'instant'});
}
function confirmAddedButton(id){
 const button=$$('#page-'+currentPage+' [data-add]').find(button=>button.dataset.add===id);if(!button)return;
 clearTimeout(serviceFeedbackTimers.get(button));button.classList.add('is-confirmed');
 serviceFeedbackTimers.set(button,setTimeout(()=>{button.classList.remove('is-confirmed');serviceFeedbackTimers.delete(button);},1200));
 keepServiceControlVisible(button);
}
function quoteSnapshot(){const ordered=[...selection.filter(item=>find(item.id).sector!=='extra'),...selection.filter(item=>find(item.id).sector==='extra')];return {reference:quoteReference,date:new Date().toLocaleDateString('ms-MY',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Kuala_Lumpur'}),customer:{...customer},calculation:calculateSelection(ordered,find)};}
function enquiryText(){return quoteText(quoteSnapshot());}
function renderEnquiry(){$('#page-enquiry').innerHTML=quoteMarkup(quoteSnapshot(),selection,find,{sector,drafts,extras:EXTRAS,componentChoices:componentVariants});}
function updatePreview(){
 const snapshot=quoteSnapshot();
 if($('#enquiry-output'))$('#enquiry-output').value=quoteText(snapshot);
 if($('#selling-summary'))$('#selling-summary').innerHTML=quoteSummary(snapshot.calculation);
 for(const line of snapshot.calculation.lines){const el=$$('[data-line-total]').find(el=>el.dataset.lineTotal===line.id);if(el)el.textContent=line.total==null?'Belum diisi':money(line.total);}
}
async function copyEnquiry(){
 try{await navigator.clipboard.writeText(enquiryText());toast('Sebut harga disalin.');}
 catch{const el=$('#enquiry-output');if(el){el.focus();el.select();}else window.prompt('Salin sebut harga',enquiryText());}
}
function downloadBlob(blob,filename){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);}
function downloadEnquiry(){downloadBlob(new Blob([enquiryText()],{type:'text/plain;charset=utf-8'}),'AWC-Sebut-Harga-Pelanggan.txt');toast('Senarai sebut harga dimuat turun.');}
async function downloadPdf(kind,button){
 if(kind==='quote'&&!selection.length)return;
 const snapshot=quoteSnapshot(),catalogProducts=sectionProducts(),catalogSector=sector;
 const markup=button.innerHTML;button.disabled=true;button.setAttribute('aria-busy','true');button.innerHTML=icon('clock')+'<span>Menyediakan PDF...</span>';
 try{
  const pdf=await import('./customer-pdf.mjs');
  if(kind==='quote'){downloadBlob(await pdf.quotationPdf(snapshot),snapshot.reference+'.pdf');}
  else if(kind==='service'){downloadBlob(await pdf.servicePricelistPdf(snapshot.date),'AWC-Harga-Servis-Cucian-Aircond.pdf');}
  else if(kind==='wiring'){downloadBlob(await pdf.wiringPricelistPdf(snapshot.date),'AWC-Harga-Wiring-Pemasangan.pdf');}
  else {const title=catalogSector==='aircond'?'Katalog Aircond':'Katalog CCTV';downloadBlob(await pdf.catalogPdf(title,catalogProducts,snapshot.date),'AWC-'+title.replaceAll(' ','-')+'.pdf');}
  toast('PDF berjaya dimuat turun.');
 }catch(error){console.error('PDF export failed',error);toast('PDF belum dapat disediakan. Sila cuba lagi.');}
 finally{button.disabled=false;button.removeAttribute('aria-busy');button.innerHTML=markup;}
}
function renderExtras(){
 const cards=items=>items.map(p=>`<article class="service-card" data-extra-id="${p.id}"><span class="service-icon">${svg('wiring')}</span><h3>${esc(p.model)}</h3><p class="quote-only">${esc(p.rateLabel)}</p><button class="button outline" data-add="${p.id}" aria-label="Tambah ${esc(p.model)} ke sebut harga">Tambah ke sebut harga</button></article>`).join('');
 $('#page-extras').innerHTML=`<div class="pageheading"><div><h1>Caj tambahan</h1></div><div class="pageheading-actions"><a class="button dark" href="#enquiry" aria-label="Buka sebut harga" title="Buka sebut harga">${icon('file')}<span class="quote-action-label">Buka sebut harga</span><span id="extras-quote-count" class="count">0</span></a></div></div>
  <section class="extras-section" aria-labelledby="extras-components-heading"><h2 id="extras-components-heading">Komponen CCTV</h2><div class="wiring-grid extras-grid">${CCTV_ACCESSORY_GROUPS.map(group=>componentPickerMarkup(group.id,componentVariants)).join('')}</div></section>
  <section class="extras-section" aria-labelledby="extras-charges-heading"><h2 id="extras-charges-heading">Pemasangan &amp; caj lain</h2><div class="wiring-grid extras-grid">${cards(ADDITIONAL_CHARGES)}</div></section>`;
}
let filterScroll=null;
function openFilters(){
 const d=$('#filter-drawer');if(!matchMedia('(max-width:800px)').matches||d.open)return;
 filterScroll={x:window.scrollX,y:window.scrollY};d.append($('#filter-panel'));
 document.body.style.setProperty('--filter-scroll-top',`-${filterScroll.y}px`);document.documentElement.classList.add('filter-drawer-open');
 d.showModal();$('#toggle-filters').setAttribute('aria-expanded','true');$('#close-filters').focus({preventScroll:true});
}
function finishFilters(){
 $('#toggle-filters').setAttribute('aria-expanded','false');if(!filterScroll)return;
 const saved=filterScroll;filterScroll=null;$('.catalog-layout').prepend($('#filter-panel'));
 document.documentElement.classList.remove('filter-drawer-open');document.body.style.removeProperty('--filter-scroll-top');
 window.scrollTo({left:saved.x,top:saved.y,behavior:'instant'});
 if(matchMedia('(max-width:800px)').matches&&['cctv','aircond'].includes(currentPage))$('#toggle-filters').focus({preventScroll:true});
}
function closeFilters(){const d=$('#filter-drawer');if(d.open)d.close();finishFilters();}
function syncFilterPosition(){
 if(!matchMedia('(max-width:800px)').matches){closeFilters();const panel=$('#filter-panel'),layout=$('.catalog-layout');if(panel.parentElement!==layout)layout.prepend(panel);}
}
function navigate(){
 const route=location.hash.slice(1),requested=route==='quote'?'enquiry':['installation','cctv-accessories'].includes(route)?'extras':route==='services'?'aircond-service':route,allowed=['cctv','aircond','aircond-service','wiring','extras','enquiry'];currentPage=allowed.includes(requested)?requested:'cctv';
 closeFilters();$$('main>.page').forEach(el=>el.hidden=true);$$('.navitem').forEach(el=>{const active=el.dataset.page===(currentPage==='aircond-service'?'aircond':currentPage);el.classList.toggle('active',active);if(active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
 if(['cctv','aircond'].includes(currentPage)){
  if(sector!==currentPage){sector=currentPage;resetFilters();}
  const ac=sector==='aircond',ps=sectionProducts();$('#page-catalog').hidden=false;
  $('#catalog-heading').textContent=ac?'Pilih aircond yang sesuai.':'Pilih CCTV yang sesuai.';
  $('#aircond-sections').hidden=!ac;$('#aircond-sections').innerHTML=ac?aircondNav('catalog'):'';
  $('#sort option[value="resolution"]').textContent=ac?'Capacity: high to low':'Resolution: high to low';
  $('#model-stat').textContent=ps.length;$('#model-stat-label').textContent=ac?'pilihan HP':'model';$('#brand-stat').textContent=new Set(ps.map(p=>p.brand)).size;
  renderFilterGroups();renderCatalog();syncFilterPosition();
 }else if(currentPage==='aircond-service'){if(sector!=='aircond'){sector='aircond';resetFilters();}$('#page-aircond-service').hidden=false;renderAircondService();}
 else if(currentPage==='wiring'){sector='wiring';$('#page-wiring').hidden=false;renderWiring();}
 else if(currentPage==='extras'){$('#page-extras').hidden=false;renderExtras();}
 else{$('#page-enquiry').hidden=false;renderEnquiry();}
 updateCounts();document.title=`AWC | ${ {cctv:'Katalog CCTV',aircond:'Katalog Aircond','aircond-service':'Servis & Cucian Aircond',wiring:'Servis Wiring',extras:'Caj Tambahan',enquiry:'Sebut Harga'}[currentPage]}`;
}
document.addEventListener('click',event=>{
 if(event.target.closest('.skip')){
  event.preventDefault();const target=$('main>.page:not([hidden]) h1')||$('main');target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'});return;
 }
 const btn=event.target.closest('button');if(!btn)return;
 if(btn.dataset.add){add(btn.dataset.add);return;}
 if(btn.dataset.detail){openDetails(btn.dataset.detail);return;}
 if(btn.dataset.compare){toggleCompare(btn.dataset.compare);return;}
 if(btn.dataset.close){if(btn.dataset.close==='quote-delete-dialog')finishQuoteDeletion();else $('#'+btn.dataset.close)?.close();return;}
 if(btn.dataset.action==='confirm-quote-deletion'){finishQuoteDeletion(true);return;}
 if(btn.dataset.wiringCategory){setWiringCategory(btn.dataset.wiringCategory);return;}
 if(btn.dataset.wiringPage){wiringState.page=Number(btn.dataset.wiringPage);renderWiringResults(true);return;}
 if(btn.dataset.wiringAction){
  const action=btn.dataset.wiringAction;
  if(action!=='focus-search'){
   wiringState.query='';wiringState.page=1;$('#wiring-search').value='';
   if(action==='reset'){wiringState.category='all';wiringState.selectedOnly=false;}
   renderWiringResults();
  }
  $('#wiring-search').focus({preventScroll:true});$('#wiring-search').scrollIntoView({block:'center',behavior:'instant'});return;
 }
 if(btn.dataset.quick){quick=btn.dataset.quick;page=1;renderFilterGroups();renderCatalog();return;}
 if(btn.dataset.filterMp){const value=btn.dataset.filterMp,values=filters.mp||[];filters.mp=values.includes(value)?values.filter(v=>v!==value):[...values,value];page=1;renderFilterGroups();renderCatalog();return;}
 if(btn.dataset.pager){page=Number(btn.dataset.pager);renderCatalog();$('#products').scrollIntoView({block:'start'});return;}
 if(btn.dataset.remove){removeQuoteItem(btn.dataset.remove);return;}
 if(btn.dataset.loadDraft){loadDraft(btn.dataset.loadDraft);return;}
 if(btn.dataset.deleteDraft){deleteDraft(btn.dataset.deleteDraft);return;}
 if(btn.dataset.clear){const k=btn.dataset.clear;if(k==='search'){query='';$('#search').value='';}else if(k==='quick')quick='All models';else if(k==='min')$('#min-price').value='';else if(k==='max')$('#max-price').value='';else filters[k]=(filters[k]||[]).filter(v=>v!==btn.dataset.value);page=1;renderFilterGroups();renderCatalog();return;}
 if(['reset-filters','empty-reset'].includes(btn.id)){resetFilters();return;}
 if(btn.id==='toggle-filters'){openFilters();return;}
 if(['close-filters','show-filter-results'].includes(btn.id)){closeFilters();return;}
 if(btn.id==='grid-view'||btn.id==='list-view'){view=btn.id==='grid-view'?'grid':'list';for(const v of ['grid','list']){$('#'+v+'-view').classList.toggle('active',view===v);$('#'+v+'-view').setAttribute('aria-pressed',view===v);}renderCatalog();return;}
 if(btn.dataset.action==='compare')openCompare();
 if(btn.dataset.action==='clear-compare'){compare=[];renderCompareTray();renderCatalog();}
 if(btn.dataset.action==='copy-enquiry')copyEnquiry();
 if(btn.dataset.action==='download-enquiry')downloadEnquiry();
 if(btn.dataset.action==='quote-pdf')downloadPdf('quote',btn);
 if(btn.dataset.action==='catalog-pdf')downloadPdf('catalog',btn);
 if(btn.dataset.action==='service-pdf')downloadPdf('service',btn);
 if(btn.dataset.action==='wiring-pdf')downloadPdf('wiring',btn);
 if(btn.dataset.action==='save-draft')saveDraft();
 if(btn.dataset.action==='new-quote')startQuote();
 if(btn.dataset.action==='custom-extra')addCustom();
});
document.addEventListener('change',event=>{
 const el=event.target;
 if(el.dataset.componentVariant){
  const product=CCTV_ACCESSORIES.find(product=>product.id===el.value&&(el.dataset.componentVariant==='all'||product.groupId===el.dataset.componentVariant));if(!product)return;
  componentVariants[product.groupId]=product.id;componentVariants.lastId=product.id;
  for(const picker of $$('[data-component-group]'))if(['all',product.groupId].includes(picker.dataset.componentGroup))updateComponentPicker(picker,product);
  return;
 }
 if(el.id==='wiring-cable'){wiringState.cableType=el.value;renderWiringResults();return;}
 if(el.id==='wiring-category'){setWiringCategory(el.value);return;}
 if(el.id==='wiring-selected'){wiringState.selectedOnly=el.checked;wiringState.page=1;renderWiringResults();return;}
 if(el.id==='wiring-sort'){wiringState.sort=el.value;wiringState.page=1;renderWiringResults();return;}
 if(el.id==='wiring-page-size'){wiringState.pageSize=Number(el.value);wiringState.page=1;renderWiringResults();return;}
 if(el.dataset.filter){const key=el.dataset.filter,values=filters[key]||[];filters[key]=el.checked?[...values,el.value]:values.filter(v=>v!==el.value);page=1;renderCatalog();}
 if(el.id==='sort'){sort=el.value;page=1;renderCatalog();}
 if(el.id==='page-size'){pageSize=Number(el.value);page=1;renderCatalog();}

});
document.addEventListener('input',event=>{
 const el=event.target;
 if(el.id==='wiring-search'){wiringState.query=el.value;wiringState.page=1;renderWiringResults();return;}
 if(el.id==='search'){query=el.value.trim();page=1;renderCatalog();}
 if(el.id==='min-price'||el.id==='max-price'){page=1;renderCatalog();}
 if(el.dataset.quantity){const item=selection.find(x=>x.id===el.dataset.quantity);if(item){item.quantity=el.value===''?'':Number(el.value);el.setAttribute('aria-invalid',String(!validQuantity(item.quantity,find(item.id))));save();updatePreview();}}
 if(el.dataset.sellingRate){const item=selection.find(x=>x.id===el.dataset.sellingRate);if(item){const rate=el.value===''?null:Number(el.value);item.sellingRate=rate!=null&&Number.isFinite(rate)&&rate>=0&&rate<=9999999.99?Math.round(rate*100)/100:null;save();updatePreview();}}
 if(el.dataset.customer){customer[el.dataset.customer]=el.value;save();updatePreview();}
 if(el.hasAttribute('data-quote-reference')){quoteReference=el.value;save();}
 if(el.dataset.customName){const item=selection.find(x=>x.id===el.dataset.customName);if(item?.custom){item.custom.name=el.value.slice(0,200);save();}}
 if(el.dataset.customUnit){const item=selection.find(x=>x.id===el.dataset.customUnit);if(item?.custom&&CUSTOM_UNITS.includes(el.value)){item.custom.unit=el.value;save();}}
});
document.addEventListener('keydown',event=>{if(event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!document.activeElement.isContentEditable&&['cctv','aircond','wiring'].includes(currentPage)&&!$('dialog[open]')){event.preventDefault();$(currentPage==='wiring'?'#wiring-search':'#search').focus();}});
document.addEventListener('focusin',event=>{if(event.target.matches('.service-rate')||(currentPage==='wiring'&&event.target.closest('#page-wiring')))keepServiceControlVisible(event.target);});
for(const dialog of $$('dialog')){dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom){if(dialog.id==='quote-delete-dialog')finishQuoteDeletion();else dialog.close();}}});}
$('#quote-delete-dialog').addEventListener('cancel',event=>{event.preventDefault();finishQuoteDeletion();});
$('#quote-delete-dialog').addEventListener('close',()=>{if(!$('#quote-delete-dialog').open)pendingQuoteDeletion=null;});
$('#quote-delete-dialog').addEventListener('keydown',event=>{
 if(event.key!=='Tab')return;
 const buttons=[...event.currentTarget.querySelectorAll('button:not(:disabled)')],first=buttons[0],last=buttons.at(-1);
 if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
 else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
});
$('#filter-drawer').addEventListener('close',finishFilters);
window.addEventListener('hashchange',()=>{if($('#quote-delete-dialog').open)finishQuoteDeletion();navigate();window.scrollTo({top:0,behavior:'instant'});});
window.addEventListener('resize',()=>{if(['cctv','aircond'].includes(currentPage))syncFilterPosition();});
document.addEventListener('error',event=>{const img=event.target;if(img.tagName==='IMG'&&img.closest('.product-visual,.detail-image')){const placeholder=document.createElement('div');placeholder.className='placeholder-product';placeholder.textContent='Gambar belum dapat dimuatkan';img.replaceWith(placeholder);}},true);
try{
 $$('[data-icon]').forEach(el=>{el.outerHTML=icon(el.dataset.icon);});
 const responses=await Promise.all(['cctv.json','aircond.json'].map(url=>fetch(url)));if(responses.some(r=>!r.ok))throw Error('Catalog response unavailable');
 const catalogs=await Promise.all(responses.map(r=>r.json()));products=[...catalogs[0].products,...catalogs[1].products,...wiring,...EXTRAS,...AIRCOND_SERVICES];restore();$('#loading').hidden=true;navigate();renderCompareTray();
}catch(error){$('#loading').hidden=true;$('#fatal').hidden=false;console.error('Catalog could not load.');}
