import {icon} from './icons.mjs';
import {WIRING_CABLE_OPTIONS,WIRING_GROUPS,TNB_GUIDANCE,wiringPriceLabel} from './wiring-services.mjs';
const esc=value=>String(value??'').replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const link=(url,label)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;

export function wiringMarkup(cableType){
 const labels={points:'Point & kabel',installation:'Pasang / tukar',db:'DB & bekalan',special:'Kerja tambahan',security:'CCTV & keselamatan',tnb:'Urusan TNB'};
 const sections=WIRING_GROUPS.map(group=>`<section class="wiring-section" id="wiring-group-${group.id}" aria-labelledby="wiring-title-${group.id}">
  <div class="wiring-section-heading"><h2 id="wiring-title-${group.id}">${esc(group.name)}</h2><p>${esc(group.description)}</p></div>
  <div class="wiring-list-heading" aria-hidden="true"><span>Servis &amp; skop ringkas</span><span>Harga rujukan</span><span></span></div>
  <ul class="wiring-service-list">${group.rows.map(row=>{
   const product=row.options.find(option=>option.cableType===cableType)||row.options[0];
   return `<li class="wiring-service-row"><div class="wiring-service-info"><h3>${esc(row.name)}</h3><p>${esc(row.description)}</p></div><div class="wiring-price"><strong>${esc(wiringPriceLabel(product))}</strong><span>${product.price.kind==='quote'?'Skop selepas semakan':'/ '+esc(product.unit)}${product.cableType?' · '+esc(WIRING_CABLE_OPTIONS.find(option=>option.id===product.cableType).name):''}</span></div><button class="wiring-add" data-add="${product.id}" aria-label="Tambah ${esc(product.model)} ke sebut harga" title="Tambah ke sebut harga"><span class="service-add-plus">${icon('plus')}</span><span class="service-add-check">${icon('check')}</span><span class="service-quantity-badge" hidden></span></button></li>`;
  }).join('')}</ul>
 </section>`).join('');
 return `<div class="pageheading"><div><h1>Servis wiring &amp; elektrik</h1><p>Pendawaian, pemasangan dan pemeriksaan untuk rumah atau pejabat.</p></div><a class="button dark" href="#enquiry">${icon('file')} Buka sebut harga <span class="count" id="wiring-quote-count">0</span></a></div>
  <nav class="quick-tabs wiring-categories" aria-label="Kategori servis wiring">${WIRING_GROUPS.map(group=>`<button class="quick-tab" data-wiring-section="${group.id}">${esc(labels[group.id])}</button>`).join('')}</nav>
  <div class="wiring-toolbar"><label for="wiring-cable">Pilihan kabel<select id="wiring-cable">${WIRING_CABLE_OPTIONS.map(option=>`<option value="${option.id}" ${option.id===cableType?'selected':''}>${esc(option.name)}</option>`).join('')}</select></label><p>Harga point, pembumian dan submain mengikut kabel dipilih. Spesifikasi disahkan dalam sebut harga.</p></div>
  <p class="wiring-price-note">Harga rujukan tertakluk skop tapak. Julat / “dari” perlu disahkan dalam sebut harga. Tekan + untuk tambah servis.</p>
  ${sections}
  <section class="wiring-tnb-guide" aria-labelledby="wiring-tnb-title"><div class="wiring-section-heading"><h2 id="wiring-tnb-title">Bila perlu berurusan dengan TNB?</h2><p>Penambahan point dinilai mengikut keadaan pendawaian dan kapasiti sedia ada. Keperluan naik taraf atau permohonan TNB dimaklumkan selepas semakan.</p></div>
   <div class="wiring-tnb-cases">${TNB_GUIDANCE.cases.map(item=>`<div><h3>${esc(item.name)}</h3><p>${esc(item.description)}</p></div>`).join('')}</div>
   <p>Untuk permohonan bekalan baharu atau naik taraf sehingga 100A, lantik kontraktor elektrik berdaftar dengan Suruhanjaya Tenaga untuk mengurus dokumen dan permohonan melalui myTNB. Pemasangan meter dan sambungan bekalan dibuat oleh TNB.</p>
   <p><strong>Caj berasingan:</strong> julat RM400 - RM1,000 di atas ialah anggaran upah pengurusan kontraktor. Caj sambungan TNB, deposit keselamatan dan duti setem mengikut penilaian rasmi TNB.</p>
   <div class="source-links">${link(TNB_GUIDANCE.supplyUrl,'Panduan permohonan TNB')}${link(TNB_GUIDANCE.relocationUrl,'Perkhidmatan alih meter')}${link(TNB_GUIDANCE.portalUrl,'Portal myTNB')}</div><p class="wiring-source-date">Rujukan TNB disemak ${TNB_GUIDANCE.checked}.</p>
  </section>`;
}
