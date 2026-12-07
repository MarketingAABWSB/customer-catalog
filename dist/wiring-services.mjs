// Ref 1 supplies the main wiring rates; Ref 2 supplies additional services.
export const WIRING_CABLE_OPTIONS=[
 {id:'standard',name:'Biasa'},
 {id:'sirim',name:'SIRIM'},
 {id:'jkr',name:'Spesifikasi JKR'}
];
const fixed=amount=>({kind:'fixed',amount,label:'Jual/unit'});
const range=(min,max)=>({kind:'range',amount:null,min,max,label:'Jual/unit'});
const from=min=>({kind:'from',amount:null,min,label:'Jual/unit'});
const quoted=()=>({kind:'quote',amount:null,label:'Jual/unit'});
const number=value=>new Intl.NumberFormat('en-MY',{maximumFractionDigits:2}).format(value);
export function wiringPriceLabel(product){
 const price=product.price;
 if(price.kind==='range')return `RM${number(price.min)} - RM${number(price.max)}`;
 if(price.kind==='from')return `Dari RM${number(price.min)}`;
 return price.amount==null?'Ikut sebut harga':`RM${number(price.amount)}`;
}

const groups=[
 {id:'points',name:'Point & pendawaian',description:'Harga mengikut pilihan kabel. Saiz kabel, jarak dan perlindungan litar disahkan mengikut beban di tapak.',rows:[
  {id:'wiring-light-point',name:'Point lampu',unit:'point',rates:[70,80,100],description:'Pendawaian untuk satu point lampu; jenis suis dan laluan kabel mengikut lokasi.'},
  {id:'wiring-fan-point',name:'Point kipas',unit:'point',rates:[80,90,110],description:'Pendawaian ke lokasi kipas. Upah memasang kipas disenaraikan berasingan.'},
  {id:'wiring-socket-13a',name:'Point soket 13A',unit:'point',rates:[90,120,200],description:'Satu point soket 13A. Punca bekalan dan panjang laluan disemak sebelum kerja.'},
  {id:'wiring-socket-double',name:'Point soket 13A double',unit:'point',rates:[140,160,260],description:'Point soket berkembar; kedudukan dan jenis aksesori disahkan dalam skop.'},
  {id:'wiring-aircond-25',name:'Point aircond 2.5 mm²',unit:'point',rates:[160,180,250],description:'Pendawaian point aircond; kesesuaian saiz kabel dan perlindungan ditentukan mengikut beban.'},
  {id:'wiring-heater-25',name:'Point water heater 2.5 mm²',unit:'point',rates:[160,180,250],description:'Pendawaian point pemanas air. Saiz kabel dan perlindungan litar disahkan selepas semakan.'},
  {id:'wiring-aircond-4',name:'Point aircond 4 mm²',unit:'point',rates:[280,320,430],description:'Pilihan pendawaian 4 mm² untuk aircond, tertakluk penilaian beban dan laluan.'},
  {id:'wiring-heater-4',name:'Point water heater 4 mm²',unit:'point',rates:[280,320,430],description:'Pilihan pendawaian 4 mm² untuk pemanas air; peralatan dan perlindungan mengikut skop.'}
 ]},
 {id:'installation',name:'Pemasangan & penukaran',description:'Upah sahaja ditandakan pada item berkaitan. Jenis peralatan, bahan dan kerja di tempat tinggi disahkan berasingan.',rows:[
  {id:'wiring-tube-light',name:'Pasang lampu panjang (upah)',unit:'unit',price:fixed(20),description:'Upah pemasangan lampu panjang pada lokasi yang disediakan; harga lampu mengikut sebut harga.'},
  {id:'wiring-downlight',name:'Pasang downlight (upah)',unit:'unit',price:fixed(20),description:'Upah pemasangan downlight; lampu, bukaan siling dan point baharu mengikut skop.'},
  {id:'wiring-ceiling-fan',name:'Pasang kipas siling (upah)',unit:'unit',price:fixed(60),description:'Upah memasang kipas siling. Kipas, hook dan pendawaian baharu disahkan berasingan.'},
  {id:'wiring-replace-socket',name:'Tukar soket 13A / suis (upah)',unit:'unit',price:range(25,35),description:'Upah mengganti soket atau suis sedia ada; aksesori gantian mengikut pilihan dan skop.'},
  {id:'wiring-replace-light',name:'Tukar lampu (upah)',unit:'unit',price:range(20,30),description:'Upah menukar lampu pada point sedia ada; jenis lampu dan akses tapak mempengaruhi kadar.'},
  {id:'wiring-replace-protection',name:'Tukar MCB / RCCB / suis utama (upah)',unit:'unit',price:range(30,70),description:'Upah menukar komponen perlindungan di DB. Harga komponen dan kesesuaiannya disahkan dahulu.'},
  {id:'wiring-isolator',name:'Suis aircond / heater (upah)',unit:'unit',price:range(35,60),description:'Upah memasang atau mengganti suis; kadaran akhir ditentukan mengikut litar dan peralatan.'},
  {id:'wiring-exhaust-install',name:'Pasang exhaust fan',unit:'unit',price:range(80,150),description:'Pemasangan kipas ekzos dinding atau siling; bukaan, bekalan dan bahan mengikut skop.'},
  {id:'wiring-chandelier',name:'Pasang chandelier / lampu hiasan',unit:'unit',price:range(80,200),description:'Pemasangan lampu hiasan mengikut saiz, berat, ketinggian dan keadaan tapak.'},
  {id:'wiring-floodlight',name:'Pasang lampu solar / floodlight',unit:'unit',price:range(60,120),description:'Pemasangan lampu luar; kedudukan, akses dan keperluan pendawaian disemak.'},
  {id:'wiring-pump',name:'Pasang water pump / booster pump',unit:'unit',price:range(150,250),description:'Pemasangan pam mengikut jenis unit dan keadaan sambungan sedia ada.'},
  {id:'wiring-hook',name:'Pasang hook kipas / lampu',unit:'unit',price:range(30,50),description:'Pemasangan penyangkut mengikut permukaan dan peralatan yang akan digantung.'},
  {id:'wiring-track-light',name:'Pasang track light',unit:'unit',price:range(50,80),description:'Pemasangan lampu trek; panjang trek dan susunan lampu disahkan dalam skop.'},
  {id:'wiring-motion-sensor',name:'Pasang sensor gerak',unit:'unit',price:range(80,150),description:'Pemasangan sensor gerakan mengikut lokasi, liputan dan sambungan yang sesuai.'},
  {id:'wiring-autogate-install',name:'Pasang autogate (upah)',unit:'set',price:fixed(500),description:'Upah pemasangan satu set autogate. Set motor, aksesori dan kabel mengikut sebut harga.'}
 ]},
 {id:'db',name:'DB, pembumian & kabel utama',description:'Harga DB ialah kerja pada pepasangan pelanggan. Naik taraf bekalan atau perubahan pada meter TNB diurus berasingan.',rows:[
  {id:'wiring-db-single',name:'DB 1 fasa',unit:'set',price:range(800,1200),description:'Pemasangan atau penggantian DB 1 fasa; bilangan litar dan komponen menentukan skop.'},
  {id:'wiring-db-three',name:'DB 3 fasa',unit:'set',price:range(2500,3800),description:'Pemasangan atau penggantian DB 3 fasa. Harga ini tidak termasuk naik taraf bekalan TNB.'},
  {id:'wiring-earthing',name:'Pembumian',unit:'kerja',rates:[350,550,1800],description:'Kerja sistem pembumian; keadaan tapak, bilangan rod dan laluan kabel disemak dahulu.'},
  {id:'wiring-meter-board-single',name:'Papan meter 1 fasa',unit:'unit',price:fixed(100),description:'Penyediaan papan meter. Meter dan sambungan TNB bukan sebahagian harga papan.'},
  {id:'wiring-meter-board-three',name:'Papan meter 3 fasa',unit:'unit',price:fixed(200),description:'Penyediaan papan meter 3 fasa; lokasi dan urusan meter perlu diselaraskan dengan TNB.'},
  {id:'wiring-submain-16',name:'Submain 16 mm² × 4',unit:'m',rates:[60,80,100],description:'Kabel utama antara papan meter dan DB; kadar mengikut panjang sebenar di tapak.'},
  {id:'wiring-submain-10',name:'Submain 10 mm² × 2',unit:'m',rates:[40,60,80],description:'Pilihan kabel submain; panjang, laluan dan kesesuaian saiz ditentukan selepas semakan.'},
  {id:'wiring-troubleshoot',name:'Checking / troubleshooting trip',unit:'kerja',price:range(70,350),description:'Mengenal pasti punca trip atau masalah pendawaian; pembaikan dan alat ganti ikut penemuan.'},
  {id:'wiring-add-protection',name:'Tambah MCB / RCCB baharu',unit:'unit',price:range(90,160),description:'Tambahan komponen perlindungan; kapasiti DB dan kesesuaian litar disemak terlebih dahulu.'},
  {id:'wiring-db-single-labour',name:'Tukar DB 1 fasa (upah)',unit:'set',price:from(250),description:'Upah penukaran DB sahaja; DB, MCB, RCCB dan bahan gantian dinyatakan berasingan.'},
  {id:'wiring-db-three-labour',name:'Tukar DB 3 fasa (upah)',unit:'set',price:from(450),description:'Upah penukaran DB 3 fasa sahaja; komponen dan perubahan bekalan mengikut skop berasingan.'}
 ]},
 {id:'special',name:'Point khas & kerja tambahan',description:'Panjang 10 kaki hanya terpakai pada item yang menyatakannya. Kerja melebihi skop asas dinilai selepas ukuran tapak.',rows:[
  {id:'wiring-socket-looping',name:'Tambah soket looping, casing 10 kaki',unit:'point',price:range(80,120),description:'Tambahan soket melalui sambungan looping daripada litar sedia ada; panjang rujukan 10 kaki. Kesesuaian litar disemak dahulu.'},
  {id:'wiring-light-fan-casing',name:'Tambah point lampu / kipas, casing 10 kaki',unit:'point',price:range(80,140),description:'Tambahan point lampu atau kipas melalui casing dengan panjang rujukan 10 kaki. Jenis kabel dan laluan disahkan dalam skop.'},
  {id:'wiring-socket-from-db',name:'Soket dari DB, casing 10 kaki',unit:'point',price:range(160,240),description:'Pendawaian soket ditarik dari DB melalui casing; panjang rujukan 10 kaki.'},
  {id:'wiring-water-heater-casing',name:'Point water heater, casing 10 kaki',unit:'point',price:range(160,250),description:'Pendawaian point pemanas air melalui casing dengan panjang rujukan 10 kaki. Saiz kabel dan perlindungan disahkan mengikut beban.'},
  {id:'wiring-aircond-casing',name:'Point aircond, casing 10 kaki',unit:'point',price:range(160,250),description:'Pendawaian point aircond melalui casing dengan panjang rujukan 10 kaki. Saiz kabel, beban dan laluan disahkan sebelum kerja.'},
  {id:'wiring-doorbell-point',name:'Point doorbell / autogate, casing 10 kaki',unit:'point',price:range(150,250),description:'Point bekalan melalui casing untuk doorbell atau autogate; panjang rujukan 10 kaki.'},
  {id:'wiring-conceal',name:'Wiring conceal 10 kaki',unit:'kerja',price:range(180,300),description:'Pendawaian tanam dalam dinding bagi laluan 10 kaki; kemasan dan bahan mengikut skop.'},
  {id:'wiring-exhaust-point',name:'Point kipas ekzos',unit:'point',price:range(120,200),description:'Pendawaian point untuk exhaust fan. Pemasangan kipas disenaraikan berasingan.'},
  {id:'wiring-cooker-point',name:'Point oven / cooker',unit:'point',price:range(180,280),description:'Point untuk oven atau cooker; jenis peralatan dan keperluan beban disahkan dahulu.'},
  {id:'wiring-water-heater-set',name:'Pasang water heater, full set',unit:'set',price:range(180,280),description:'Pemasangan dengan panjang pendawaian rujukan 10 kaki. Kandungan set dan bahan disahkan sebelum harga dimuktamadkan.'},
  {id:'wiring-autogate-armoured',name:'Wiring autogate, armoured cable',unit:'kerja',price:range(700,1200),description:'Laluan kabel berperisai untuk autogate; panjang, korekan dan kemasan mengikut tapak.'},
  {id:'wiring-network',name:'Wiring CAT6 / TV / telefon',unit:'point',price:range(150,350),description:'Pendawaian rangkaian, TV atau telefon; jenis kabel, panjang dan penamatan mengikut skop.'},
  {id:'wiring-wall-chase',name:'Belah dinding',unit:'kerja',price:range(500,1500),description:'Kadar pukal bagi laluan pendawaian; panjang belahan dan kerja kemasan disahkan dahulu.'},
  {id:'wiring-rewire',name:'Rewiring rumah / pejabat',unit:'kerja',price:quoted(),description:'Pendawaian semula mengikut bilangan point, keluasan, keadaan DB dan skop tapak.'}
 ]},
 {id:'security',name:'CCTV & keselamatan',description:'Servis pendawaian dan pemasangan sahaja. Elakkan menambah item yang sudah termasuk dalam pakej pemasangan.',rows:[
  {id:'wiring-cctv-point',name:'Point CCTV, coaxial / CAT6',unit:'point',price:range(150,250),description:'Laluan kabel untuk satu point kamera; jenis kabel dan panjang disahkan di tapak.'},
  {id:'wiring-cctv-install',name:'Pasang kamera CCTV (upah)',unit:'unit',price:range(50,80),description:'Upah pemasangan kamera. Kamera dan point kabel disenaraikan berasingan jika belum termasuk.'},
  {id:'wiring-recorder-setup',name:'Setting DVR / NVR & paparan telefon',unit:'kerja',price:range(100,150),description:'Konfigurasi perakam dan akses telefon, tertakluk peranti serta sambungan internet yang serasi.'},
  {id:'wiring-alarm',name:'Wiring alarm',unit:'point',price:range(120,200),description:'Pendawaian point sistem penggera; peranti dan keserasian sistem mengikut skop.'},
  {id:'wiring-door-access',name:'Pasang door access / magnetic lock',unit:'set',price:range(250,450),description:'Pemasangan akses pintu; set peralatan, jenis pintu dan pendawaian disahkan dahulu.'}
 ]},
 {id:'home',name:'Pemasangan rumah',description:'Servis tambahan mengikut keadaan tapak. Saiz, bahan, permukaan pemasangan dan akses disahkan sebelum kadar dimuktamadkan.',rows:[
  {id:'wiring-tv-bracket',name:'Pasang bracket TV',unit:'unit',price:range(80,150),description:'Pemasangan bracket mengikut saiz TV dan jenis dinding; bracket, aksesori serta kerja di tempat tinggi disahkan dalam skop.'},
  {id:'wiring-wall-rack',name:'Pasang rak dinding / kabinet',unit:'kerja',price:range(60,150),description:'Pemasangan rak atau kabinet mengikut saiz, berat dan keadaan dinding. Bahan serta bilangan pemasangan disahkan dahulu.'},
  {id:'wiring-curtain-rail',name:'Pasang langsir / rel langsir',unit:'kerja',price:range(50,120),description:'Pemasangan langsir atau rel mengikut ukuran, jenis rel dan permukaan. Bilangan set serta bahan dinyatakan dalam skop.'},
  {id:'wiring-blinds',name:'Pasang bidai / blinds',unit:'kerja',price:range(50,120),description:'Pemasangan bidai mengikut ukuran tingkap dan permukaan pemasangan; bilangan set dan bahan disahkan sebelum kerja.'},
  {id:'wiring-sink-tap',name:'Pasang sinki / tap / mixer',unit:'kerja',price:range(80,160),description:'Pemasangan sinki, pili atau mixer mengikut keadaan sambungan sedia ada. Peralatan, aksesori dan ubah suai paip mengikut skop.'}
 ]},
 {id:'tnb',name:'Urusan TNB',description:'Anggaran upah pengurusan kontraktor sahaja. Caj rasmi TNB, deposit keselamatan dan duti setem dibayar berasingan.',rows:[
  {id:'wiring-tnb-application',name:'Bantuan permohonan TNB 1 / 3 fasa',unit:'permohonan',price:range(400,1000),description:'Bantuan dokumen dan penyelarasan permohonan dengan kontraktor elektrik berdaftar. Kelulusan tertakluk TNB.',note:'Upah pengurusan sahaja; caj rasmi TNB, deposit dan duti setem berasingan.'}
 ]}
];

export const WIRING_GROUPS=groups.map(group=>({...group,rows:group.rows.map(row=>({...row,options:(row.rates?WIRING_CABLE_OPTIONS:[null]).map((cable,index)=>{
 const price=row.rates?fixed(row.rates[index]):row.price;
 const product={id:row.id+(cable?'-'+cable.id:''),model:row.name+(cable?' (kabel '+cable.name+')':''),brand:'AWC',sector:'wiring',category:group.name,unit:row.unit,summary:row.description,scope:row.description,price,cableType:cable?.id||null};
 product.quoteNote=price.kind==='fixed'?'':`Rujukan: ${wiringPriceLabel(product)} / ${row.unit}. Sahkan kadar selepas semakan skop.`;
 if(row.note)product.quoteNote+=(product.quoteNote?' ':'')+row.note;
 return product;
})}))}));
export const WIRING_PRODUCTS=WIRING_GROUPS.flatMap(group=>group.rows.flatMap(row=>row.options));

// Retain old request IDs so existing saved drafts can still be opened.
export const LEGACY_WIRING=[
 {id:'wiring-plug',model:'Plug point tambahan',summary:'Point soket dari punca yang sesuai, mengikut kedudukan dan laluan kabel di tapak.',scope:'Bilangan point, jenis soket, punca bekalan, panjang kabel dan laluan conduit disahkan dalam sebut harga.'},
 {id:'wiring-db',model:'Point dari DB',summary:'Point baharu dari distribution board (DB), tertakluk kepada semakan kapasiti dan laluan.',scope:'Punca di DB, keperluan perlindungan litar, laluan dan panjang kabel dinilai semasa lawatan tapak.'},
 {id:'wiring-aircond',model:'Point aircond & water heater',summary:'Pendawaian untuk lokasi aircond atau pemanas air, mengikut keperluan peralatan.',scope:'Jenis peralatan, lokasi, kapasiti litar dan bahan yang sesuai disahkan sebelum kerja.'},
 {id:'wiring-check',model:'Pemeriksaan & troubleshooting',summary:'Pemeriksaan masalah bekalan, soket atau pendawaian sebelum skop pembaikan ditentukan.',scope:'Nyatakan simptom dan lokasi. Kerja pembaikan serta bahan hanya dibuat selepas skop dan harga dipersetujui.'}
].map(product=>({...product,sector:'wiring',brand:'AWC',category:'Wiring',unit:'point / kerja',price:quoted(),quoteNote:'Skop dan kadar perlu disahkan dalam sebut harga.'}));

export const TNB_GUIDANCE={
 checked:'7 Disember 2026',
 supplyUrl:'https://www.tnb.com.my/esah/supply-application',
 relocationUrl:'https://www.tnb.com.my/residential/gsl/',
 portalUrl:'https://www.mytnb.com.my/',
 cases:[
  {name:'Bekalan baharu',description:'Premis yang memerlukan sambungan bekalan atau pemasangan meter baharu perlu melalui permohonan TNB.'},
  {name:'Naik taraf bekalan',description:'Pertukaran 1 fasa kepada 3 fasa atau peningkatan kapasiti bekalan melalui proses permohonan dan penilaian TNB.'},
  {name:'Alih meter / sambungan TNB',description:'Rujuk TNB sebelum mengubah kedudukan meter atau sambungan milik TNB; kerja ini perlu diselaraskan dengan pihak TNB.'}
 ]
};
