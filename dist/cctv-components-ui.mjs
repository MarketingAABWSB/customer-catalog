import {CCTV_ACCESSORIES,CCTV_ACCESSORY_GROUPS} from './cctv-accessories.mjs';
import {icon} from './icons.mjs';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={recorders:'Jenis recorder',microsd:'Kapasiti MicroSD',power:'Arus bekalan kuasa'};
export const componentChoices=()=>({...Object.fromEntries(CCTV_ACCESSORY_GROUPS.map(group=>[group.id,group.items[0][0]])),lastId:'cctv-microsd-64gb'});
const options=(products,selectedId,fullName=false)=>products.map(product=>{
 const name=fullName?product.model:product.groupId==='microsd'?product.model.replace('MicroSD ',''):product.model.replace('Power supply ','');
 return `<option value="${product.id}" ${product.id===selectedId?'selected':''}>${esc(name)}${product.price.amount===null?'':` - RM${product.price.amount}`}</option>`;
}).join('');

export function componentPickerMarkup(groupId,choices={}){
 const all=groupId==='all',group=CCTV_ACCESSORY_GROUPS.find(group=>group.id===groupId);
 if(!all&&!group)return '';
 const products=all?CCTV_ACCESSORIES:CCTV_ACCESSORIES.filter(product=>product.groupId===groupId);
 const selectedId=all?choices.lastId:choices[groupId],product=products.find(product=>product.id===selectedId)||products[0];
 const controlId=`component-variant-${all?'quote':groupId}`,priceId=controlId+'-price',helpId=controlId+'-help';
 const optionMarkup=all?CCTV_ACCESSORY_GROUPS.map(group=>`<optgroup label="${esc(group.name)}">${options(products.filter(product=>product.groupId===group.id),product.id,true)}</optgroup>`).join(''):options(products,product.id);
 const select=`<select id="${controlId}" data-component-variant="${groupId}" aria-describedby="${priceId}${all?'':' '+helpId}">${optionMarkup}</select>`;
 const addLabel=`Tambah ${product.model} ke sebut harga`;
 if(all)return `<div class="component-picker component-picker-compact" data-component-group="all"><label for="${controlId}">Komponen CCTV</label><div class="component-picker-controls">${select}<button type="button" class="button outline component-add" data-add="${product.id}" aria-label="${esc(addLabel)}" title="${esc(addLabel)}">${icon('plus')}</button></div><p id="${priceId}" class="component-price" aria-live="polite" aria-atomic="true">${esc(product.model+' · '+product.rateLabel)}</p></div>`;
 return `<article class="service-card component-picker" data-component-group="${groupId}"><span class="service-icon">${icon(group.icon)}</span><h3>${esc(group.name)}</h3><p id="${helpId}" class="component-description">${esc(product.summary)}</p><label class="component-variation" for="${controlId}"><span>${labels[groupId]}</span>${select}</label><p id="${priceId}" class="quote-only component-price" aria-live="polite" aria-atomic="true">${esc(product.rateLabel)}</p><button type="button" class="button outline component-add" data-add="${product.id}" aria-label="${esc(addLabel)}">Tambah ke sebut harga</button></article>`;
}

export function updateComponentPicker(picker,product){
 picker.querySelector('select').value=product.id;
 picker.querySelector('.component-price').textContent=picker.dataset.componentGroup==='all'?product.model+' · '+product.rateLabel:product.rateLabel;
 const description=picker.querySelector('.component-description');if(description)description.textContent=product.summary;
 const button=picker.querySelector('.component-add'),label=`Tambah ${product.model} ke sebut harga`;
 button.dataset.add=product.id;button.setAttribute('aria-label',label);
 if(picker.dataset.componentGroup==='all')button.title=label;
}
