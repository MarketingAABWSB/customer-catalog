export const SERVICE_TYPES=[
 {id:'normal',name:'Normal Cleaning'},
 {id:'canvas',name:'Overhaul Canvas'},
 {id:'chemical',name:'Chemical Overhaul'}
];
export const SERVICE_GROUPS=[
 {id:'wall-mounted',name:'Wall Mounted',rows:[
  {capacity:'1.0HP',rates:[80,120,180]},
  {capacity:'1.5HP',rates:[80,120,180]},
  {capacity:'2.0HP',rates:[100,150,200]},
  {capacity:'2.5HP',rates:[100,150,200]},
  {capacity:'3.0HP',rates:[120,170,250]}
 ]},
 {id:'ceiling-exposed',name:'Ceiling Exposed',rows:[
  {capacity:'2.0-2.5HP',rates:[150,170,250]},
  {capacity:'3.0-3.5HP',rates:[180,200,300]},
  {capacity:'4.0-5.0HP',rates:[200,250,350]}
 ]},
 {id:'ceiling-cassette',name:'Ceiling Cassette',rows:[
  {capacity:'2.0-2.5HP',rates:[180,250,350]},
  {capacity:'3.0-3.5HP',rates:[200,300,400]},
  {capacity:'4.0-5.0HP',rates:[250,350,450]}
 ]},
 {id:'fcu',name:'Fan Coil Unit (FCU)',rows:[
  {capacity:'3.5HP',rates:[180,250,350]},
  {capacity:'4.0HP',rates:[200,300,400]},
  {capacity:'10.00HP',rates:[350,450,650]},
  {capacity:'12.50HP',rates:[450,550,800]}
 ]}
];
export const serviceId=(group,capacity,type)=>'service-'+group+'-'+capacity.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+type;
export const AIRCOND_SERVICES=SERVICE_GROUPS.flatMap(group=>group.rows.flatMap(row=>SERVICE_TYPES.map((type,i)=>({
 id:serviceId(group.id,row.capacity,type.id),model:`${type.name} - ${group.name} ${row.capacity}`,
 brand:'AWC',sector:'service',category:group.name,capacity:row.capacity,method:type.name,unit:'unit',
 summary:`${group.name} ${row.capacity}`,price:{amount:row.rates[i],label:'Jual/unit'}
}))));
