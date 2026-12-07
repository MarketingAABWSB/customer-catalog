import {icon} from './icons.mjs';
import {WIRING_CABLE_OPTIONS,WIRING_GROUPS,TNB_GUIDANCE,wiringPriceLabel} from './wiring-services.mjs';
import {wiringProduct,wiringSelectionText} from './wiring-browser.mjs';
const esc=value=>String(value??'').replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const link=(url,label)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
const chevron='<svg class="icon wiring-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
export const WIRING_CATEGORY_LABELS={all:'Semua servis',points:'Point & pendawaian',installation:'Pasang / tukar',db:'DB & bekalan',special:'Kerja tambahan',security:'CCTV & keselamatan',home:'Pemasangan rumah',tnb:'Urusan TNB'};
export const WIRING_SELECT_LABELS={...WIRING_CATEGORY_LABELS,points:'Point & kabel',security:'CCTV / alarm',home:'Rumah & aksesori'};

function tnbGuide(){return `<details class="wiring-tnb-guide"><summary><span><strong>Bila perlu permohonan TNB?</strong><span>Bekalan baharu, naik taraf &amp; alih meter</span></span>${chevron}</summary><div class="wiring-tnb-content">
 <p>Penambahan point dinilai mengikut keadaan pendawaian dan kapasiti sedia ada. Keperluan naik taraf atau permohonan TNB dimaklumkan selepas semakan.</p>
 <div class="wiring-tnb-cases">${TNB_GUIDANCE.cases.map(item=>`<div><h3>${esc(item.name)}</h3><p>${esc(item.description)}</p></div>`).join('')}</div>
 <p>Untuk permohonan bekalan baharu atau naik taraf sehingga 100A, lantik kontraktor elektrik berdaftar dengan Suruhanjaya Tenaga untuk mengurus dokumen dan permohonan melalui myTNB. Pemasangan meter dan sambungan bekalan dibuat oleh TNB.</p>
 <p><strong>Caj berasingan:</strong> RM400 - RM1,000 ialah anggaran upah pengurusan kontraktor. Caj sambungan TNB, deposit keselamatan dan duti setem mengikut penilaian rasmi TNB.</p>
 <div class="source-links">${link(TNB_GUIDANCE.supplyUrl,'Panduan permohonan TNB')}${link(TNB_GUIDANCE.relocationUrl,'Perkhidmatan alih meter')}${link(TNB_GUIDANCE.portalUrl,'Portal myTNB')}</div><p class="wiring-source-date">Rujukan TNB disemak ${TNB_GUIDANCE.checked}.</p>
 </div></details>`;}

export function wiringMarkup(state){
 const categories=[{id:'all'},...WIRING_GROUPS];
 return `<div class="pageheading"><div><h1>Wiring &amp; pemasangan</h1><p>Cari servis yang diperlukan dan tambah ke sebut harga.</p></div><div class="pageheading-actions wiring-page-actions"><button class="button outline" data-action="wiring-pdf" aria-label="Muat turun PDF wiring dan pemasangan" title="Senarai penuh servis dan semua pilihan kabel">${icon('download')}<span class="wiring-action-label">Muat turun PDF wiring</span></button><a class="button dark" href="#enquiry">${icon('file')}<span class="wiring-action-label">Buka sebut harga</span><span class="count" id="wiring-quote-count">0</span></a></div></div>
 <div class="wiring-controls">
  <div class="wiring-search-field" role="search" aria-label="Carian servis"><label for="wiring-search">Cari servis</label><div class="wiring-searchbox">${icon('search')}<input id="wiring-search" type="search" placeholder="Contoh: soket, kipas, TV bracket" value="${esc(state.query)}" autocomplete="off" spellcheck="false" aria-controls="wiring-results"><button data-wiring-action="clear-query" aria-label="Padam carian" ${state.query?'':'hidden'}>${icon('x')}</button></div></div>
  <label class="wiring-category-field" for="wiring-category">Kategori<select id="wiring-category" aria-controls="wiring-results">${categories.map(group=>`<option value="${group.id}" ${state.category===group.id?'selected':''}>${esc(WIRING_SELECT_LABELS[group.id]||group.name)}</option>`).join('')}</select></label>
  <label class="wiring-cable-field" for="wiring-cable">Kabel<select id="wiring-cable" aria-describedby="wiring-cable-help">${WIRING_CABLE_OPTIONS.map(option=>`<option value="${option.id}" ${option.id===state.cableType?'selected':''}>${esc(option.name)}</option>`).join('')}</select></label>
 </div>
 <div class="wiring-filterbar"><label class="wiring-selected-toggle"><input type="checkbox" id="wiring-selected" ${state.selectedOnly?'checked':''} aria-controls="wiring-results"> Pilihan saya <span id="wiring-selected-count">0</span></label><button class="textbutton" data-wiring-action="reset" hidden>Reset carian &amp; tapisan</button><p id="wiring-cable-help">Kabel dipilih untuk harga point, pembumian &amp; submain.</p></div>
 <div class="wiring-browser-layout"><aside class="wiring-category-sidebar"><h2>Kategori</h2><nav aria-label="Kategori servis">${categories.map(group=>`<button data-wiring-category="${group.id}" aria-pressed="${state.category===group.id}" aria-controls="wiring-results"><span>${esc(WIRING_CATEGORY_LABELS[group.id]||group.name)}</span><span data-wiring-category-count="${group.id}">0</span></button>`).join('')}</nav><p>Harga julat / “dari” disahkan selepas semakan skop tapak.</p></aside>
  <div id="wiring-results" class="wiring-results" role="region" aria-labelledby="wiring-results-title"><div class="wiring-results-heading"><div><h2 id="wiring-results-title" tabindex="-1">Semua servis</h2><p id="wiring-result-status" role="status" aria-live="polite" aria-atomic="true"></p></div><div class="wiring-result-options"><label for="wiring-sort">Susun<select id="wiring-sort">${[['recommended','Susunan asal'],['price-low','Harga rendah'],['price-high','Harga tinggi'],['name','Nama A-Z']].map(([value,label])=>`<option value="${value}" ${state.sort===value?'selected':''}>${label}</option>`).join('')}</select></label><label for="wiring-page-size">Setiap halaman<select id="wiring-page-size">${[6,12,24].map(n=>`<option value="${n}" ${state.pageSize===n?'selected':''}>${n} servis</option>`).join('')}</select></label></div></div>
   <div id="wiring-result-list"></div><div id="wiring-pagination"></div>
   <p class="wiring-price-note">Harga rujukan tertakluk skop tapak. Buka nama servis untuk butiran; tekan + untuk tambah.</p>
   ${tnbGuide()}
  </div></div>
 <div class="wiring-quote-bar" hidden><span id="wiring-quote-summary"></span><button class="button outline" data-wiring-action="focus-search">${icon('search')} Carian</button><a class="button mint" href="#enquiry">Buka sebut harga <span id="wiring-quote-bar-count">0</span> ${icon('arrow')}</a></div>`;
}

export function wiringResultsMarkup(view,state,selection,openRows=new Set()){
 if(!view.total)return `<div class="wiring-empty"><h3>Tiada servis ditemui</h3><p>${state.selectedOnly?'Belum ada pilihan yang sepadan. Pilih Semua servis atau semak sebut harga anda.':'Cuba kata lain seperti soket, lampu, kipas atau pilih kategori lain.'}</p><button class="button outline" data-wiring-action="reset">Lihat semua servis</button>${state.selectedOnly?'<a class="textbutton" href="#enquiry">Buka sebut harga</a>':''}</div>`;
 return `<div class="wiring-list-heading" aria-hidden="true"><span>Servis &amp; butiran</span><span>Harga rujukan</span><span></span></div><ul class="wiring-service-list">${view.rows.map(row=>{
  const product=wiringProduct(row,state.cableType),selected=wiringSelectionText(row,selection);
  return `<li class="wiring-service-row" data-wiring-row="${row.id}"><div class="wiring-service-info"><span class="wiring-service-category">${esc(row.groupName)}</span><details class="wiring-service-details" data-wiring-details="${row.id}" ${openRows.has(row.id)?'open':''}><summary><h3>${esc(row.name)}</h3>${chevron}</summary><div class="wiring-service-description"><p>${esc(row.description)}</p><p class="wiring-group-note">${esc(WIRING_GROUPS.find(group=>group.id===row.groupId).description)}</p></div></details><p class="wiring-row-selection" ${selected?'':'hidden'}>Dipilih: <span>${esc(selected)}</span></p></div><div class="wiring-price"><strong>${esc(wiringPriceLabel(product))}</strong><span>${product.price.kind==='quote'?'Selepas semakan':'/ '+esc(product.unit)}${product.cableType?' · '+esc(WIRING_CABLE_OPTIONS.find(option=>option.id===product.cableType).name):''}</span></div><button class="wiring-add" data-add="${product.id}" aria-label="Tambah ${esc(product.model)} ke sebut harga" title="Tambah ke sebut harga"><span class="service-add-plus">${icon('plus')}</span><span class="service-add-check">${icon('check')}</span><span class="service-quantity-badge" hidden></span></button></li>`;
 }).join('')}</ul>`;
}

export function wiringPaginationMarkup(view,state){
 return `<div class="wiring-pagination"><nav aria-label="Halaman servis wiring"><button data-wiring-page="${view.page-1}" ${view.page===1?'disabled':''} aria-label="Halaman sebelumnya">Sebelum</button><span>Halaman ${view.page} / ${view.pages}</span><button data-wiring-page="${view.page+1}" ${view.page===view.pages?'disabled':''} aria-label="Halaman seterusnya">Seterusnya</button></nav></div>`;
}
