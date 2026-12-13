export const CCTV_ACCESSORY_GROUPS=[
 {id:'recorders',name:'DVR & NVR',description:'Pilih recorder mengikut sistem kamera. Model, bilangan channel, HDD dan harga disahkan dalam sebut harga.',icon:'storage',items:[
  ['cctv-dvr','DVR',null,'Untuk sistem kamera analog yang serasi. Model dan bilangan channel mengikut keperluan pemasangan.'],
  ['cctv-nvr','NVR',null,'Untuk sistem kamera IP yang serasi. Model, bilangan channel dan keperluan PoE mengikut pemasangan.']
 ]},
 {id:'microsd',name:'MicroSD',description:'Harga kad sahaja. Pilih kapasiti yang disokong oleh model kamera.',icon:'storage',items:[
  ['cctv-microsd-64gb','MicroSD 64GB',100],
  ['cctv-microsd-128gb','MicroSD 128GB',125],
  ['cctv-microsd-256gb','MicroSD 256GB',225],
  ['cctv-microsd-512gb','MicroSD 512GB',455]
 ]},
 {id:'power',name:'Power supply',description:'Bekalan kuasa 12V. Semak voltan, sambungan dan jumlah beban peralatan sebelum memilih.',icon:'bolt',items:[
  ['cctv-power-12v-5a','Power supply 12V 5A',50],
  ['cctv-power-12v-10a','Power supply 12V 10A',80],
  ['cctv-power-12v-20a','Power supply 12V 20A',100]
 ]}
];

export const CCTV_ACCESSORIES=CCTV_ACCESSORY_GROUPS.flatMap(group=>group.items.map(([id,model,amount,summary])=>({
 id,model,sector:'extra',brand:'AWC',category:group.name,groupId:group.id,unit:'unit',wholeUnits:true,
 rateLabel:amount===null?'Harga ikut sebut harga':`RM${amount} / unit`,
 summary:summary||group.description,scope:summary||group.description,
 ...(amount===null?{quoteNote:'Model, bilangan channel, HDD dan harga recorder perlu disahkan.'}:{}),
 price:{amount,label:'Jual/unit'}
})));
