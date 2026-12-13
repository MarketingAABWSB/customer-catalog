import {saleRate,allowsDecimalQuantity} from './customer-quote.mjs';
import {CUSTOM_UNITS} from './customer-drafts.mjs';
import {CCTV_ACCESSORIES} from './cctv-accessories.mjs';
import {componentPickerMarkup} from './cctv-components-ui.mjs';
const componentIds=new Set(CCTV_ACCESSORIES.map(product=>product.id));
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>v==null?'Belum diisi':new Intl.NumberFormat('en-MY',{style:'currency',currency:'MYR'}).format(v);
export function quoteSummary(calculation){
 const products=calculation.lines.filter(l=>l.sector!=='extra').reduce((n,l)=>n+(l.total??0),0),extras=calculation.lines.filter(l=>l.sector==='extra').reduce((n,l)=>n+(l.total??0),0);
 return `<div class="selling-summary"><div class="quote-category-total"><span>Produk & servis</span><strong>${money(products)}</strong></div><div class="quote-category-total"><span>Caj tambahan</span><strong>${money(extras)}</strong></div><div class="quote-grand-total"><span>${calculation.complete?'Jumlah':'Subtotal item berharga'}</span><strong>${money(calculation.subtotal)}</strong></div>${calculation.pending?'<p class="pending-total">Jumlah belum lengkap</p>':''}</div>`;
}
export function quoteText(snapshot){
 const q=snapshot.calculation;
 return ['SEBUT HARGA AWC',snapshot.reference,`Tarikh: ${snapshot.date}`,`Nama: ${snapshot.customer.name||'Belum diisi'}`,`Lokasi: ${snapshot.customer.location||'Belum diisi'}`,'',...q.lines.map((l,i)=>`${i+1}. ${l.name}${l.sector==='aircond'?' (Unit + upah asas)':''}${l.pricingNote?'\n   '+l.pricingNote:''}\n   Kuantiti: ${l.quantity??'Belum diisi'} ${l.unit}\n   Jual/unit: ${money(l.sellingRate)}\n   Jumlah: ${money(l.total)}`),'',`${q.complete?'Jumlah':'Subtotal item berharga'}: ${money(q.subtotal)}`,...(q.pending?['Jumlah belum lengkap']:[])].join('\n');
}
function lineMarkup(item,q,find){
 const p=find(item.id),line=q.lines.find(l=>l.id===item.id),rate=saleRate(item,p),decimal=allowsDecimalQuantity(p);
 const name=item.custom?`<div class="selling-custom-name"><div class="selling-field-label"><label for="custom-name-${e(p.id)}">Item</label><select data-custom-unit="${e(p.id)}" aria-label="Unit item tambahan">${CUSTOM_UNITS.map(unit=>`<option ${unit===p.unit?'selected':''}>${unit}</option>`).join('')}</select></div><input id="custom-name-${e(p.id)}" data-custom-name="${e(p.id)}" aria-label="Nama item tambahan" maxlength="200" value="${e(item.custom.name)}"></div>`:`<strong>${e(p.model)}</strong>`;
 return `<div class="request-item selling-line" data-selling-line="${e(p.id)}">
  <div class="selling-name">${name}</div>
  <label class="selling-qty"><span class="selling-field-label">Qty${item.custom?'':` <span class="selling-unit" title="${e(line.unit)}">(${e(line.unit==='permohonan'?'perm.':line.unit)})</span>`}</span><input type="number" min="${decimal?'.01':'1'}" max="${decimal?'99999':'99'}" step="${decimal?'.01':'1'}" value="${e(item.quantity)}" data-quantity="${e(p.id)}" aria-label="Kuantiti ${e(p.model)}"></label>
  <label class="selling-rate"><span class="selling-field-label">Jual/unit <span class="selling-currency">(RM)</span></span><input type="number" min="0" max="9999999.99" step=".01" placeholder="Isi harga" value="${rate==null?'':e(rate)}" data-selling-rate="${e(p.id)}" aria-label="Jual/unit ${e(p.model)}"></label>
  <div class="selling-line-total"><span class="selling-field-label">Jumlah</span><strong data-line-total="${e(p.id)}">${money(line.total)}</strong></div>
  <button class="remove" data-remove="${e(p.id)}" aria-label="Buang ${e(p.model)}">&times;</button>
  ${p.sector==='aircond'?'<p class="selling-inclusion">Unit + upah asas</p>':''}
  ${line.pricingNote?`<p class="selling-wiring-reference">${e(line.pricingNote)}</p>`:''}
 </div>`;
}
export function quoteMarkup(snapshot,selection,find,options){
 const q=snapshot.calculation,c=snapshot.customer,products=selection.filter(item=>find(item.id).sector!=='extra'),extras=selection.filter(item=>find(item.id).sector==='extra');
 return `<div class="pageheading"><h1>Sebut harga</h1><div class="pageheading-actions"><button class="button outline" data-action="save-draft">Simpan draf</button><a class="button dark" href="#${e(options.sector)}">Tambah produk</a></div></div>
 <div class="customer-quote-layout"><div class="customer-quote-main">
  <section class="request-card"><h2>Maklumat sebut harga</h2><div class="customer-quote-fields request-form"><label>Rujukan<input data-quote-reference value="${e(snapshot.reference)}" maxlength="80"></label><label>Nama pelanggan<input data-customer="name" autocomplete="name" value="${e(c.name)}" maxlength="200"></label><label class="full">Lokasi / kawasan<input data-customer="location" autocomplete="address-level2" value="${e(c.location)}" maxlength="300"></label></div></section>
  <section class="request-card"><div class="quote-panel-heading"><h2>Produk & servis <span class="quote-item-count">${products.length}</span></h2><a class="textbutton" href="#${e(options.sector)}">Tambah produk</a></div>${products.length?products.map(item=>lineMarkup(item,q,find)).join(''):'<div class="quote-empty"><span>Belum ada produk</span><div class="customer-links"><a class="button outline" href="#cctv">CCTV</a><a class="button outline" href="#aircond">Aircond</a><a class="button outline" href="#wiring">Wiring</a></div></div>'}</section>
  <section class="request-card"><div class="quote-panel-heading"><h2>Caj tambahan <span class="quote-item-count">${extras.length}</span></h2><a class="textbutton" href="#extras">Lihat semua</a></div>${componentPickerMarkup('all',options.componentChoices)}<div class="extras-chooser">${options.extras.filter(p=>!componentIds.has(p.id)).map(p=>`<button class="extra-preset" data-add="${e(p.id)}"><span aria-hidden="true">+</span> ${e(p.model)}</button>`).join('')}<button class="extra-preset custom-extra" data-action="custom-extra"><span aria-hidden="true">+</span> Item sendiri</button></div>${extras.length?extras.map(item=>lineMarkup(item,q,find)).join(''):'<p class="quote-empty-label">Belum ada caj tambahan</p>'}</section>
  <section class="request-card"><div class="quote-panel-heading"><h2>Draf tersimpan</h2><button class="textbutton" data-action="new-quote">Sebut harga baharu</button></div><div class="drafts">${options.drafts.length?options.drafts.map(d=>`<div class="draft-item"><div><strong>${e(d.reference)}</strong><span>${e(d.customer.name||'Tanpa nama')}</span><small>${d.items.length} item${d.savedAt?' · '+e(new Date(d.savedAt).toLocaleString('ms-MY',{timeZone:'Asia/Kuala_Lumpur',dateStyle:'medium',timeStyle:'short'})):''}</small></div><div class="draft-actions"><button class="button outline small" data-load-draft="${e(d.id)}">Buka</button><button class="textbutton" data-delete-draft="${e(d.id)}" aria-label="Padam draf ${e(d.reference)}">Padam</button></div></div>`).join(''):'<p class="quote-empty-label">Belum ada draf</p>'}</div></section>
 </div><aside class="customer-quote-summary"><h2>Ringkasan sebut harga</h2><div id="selling-summary">${quoteSummary(q)}</div><div class="request-actions"><button class="button mint" data-action="quote-pdf" ${selection.length?'':'disabled'}>Muat turun PDF sebut harga</button><button class="button outline" data-action="copy-enquiry" ${selection.length?'':'disabled'}>Salin sebut harga</button><button class="button outline" data-action="download-enquiry" ${selection.length?'':'disabled'}>Muat turun senarai (.txt)</button></div></aside></div>`;
}
