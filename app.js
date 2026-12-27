// Prices in HUF, checked 2026-12-27. Sources: README.md
const SRC = {
  bkk:'https://bkk.hu/en/tickets-and-passes/prices/',
  hu:'https://bkk.hu/en/tickets-and-passes/prices/hungary-pass-full-price/',
  mav:'https://www.mavcsoport.hu/en/mav-szemelyszallitas/domestic-travels/faq-domestic-travel'
};
const CATS = {
  adult:'a full-price adult',
  student:'a student with a Hungarian student ID',
  foreign:'a student with only a foreign ID',
  p65:'aged 65 or over',
  pens:'a pensioner under 65 with travel voucher',
  parent:'eligible for the Budapest parent pass',
  job:'eligible for the Budapest job-seeker pass'
};
const BKK = {adult:8950, student:3450, foreign:8950, pens:3330, parent:3450, job:0};
const cut = c => c==='student' || c==='pens';  // 90% off county/country passes
const $ = id => document.getElementById(id);
for (const [k,v] of Object.entries(CATS)) $('cat').add(new Option(v,k));

const counties = new ol.source.Vector({url:'counties.geojson', format:new ol.format.GeoJSON()});
const marks = new ol.source.Vector();
let covered = new Set();
const style = f => new ol.style.Style({
  fill:new ol.style.Fill({color: covered.has(f.get('name'))?'rgba(242,183,5,.4)':'rgba(11,93,69,.04)'}),
  stroke:new ol.style.Stroke({color:'#0b5d45',width:1})
});
const countyLayer = new ol.layer.Vector({source:counties, style});
const map = new ol.Map({target:'map',
  layers:[new ol.layer.Tile({source:new ol.source.OSM()}), countyLayer, new ol.layer.Vector({source:marks})],
  view:new ol.View({center:ol.proj.fromLonLat([19.4,47.15]), zoom:7.4}),
  controls:ol.control.defaults.defaults().extend([new ol.control.ScaleLine()])
});

async function geocode(q){
  const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=hu&q='+encodeURIComponent(q));
  const [hit] = await r.json();
  if(!hit) throw Error(`No Hungarian place found for "${q}". Try a town or station name.`);
  return ol.proj.fromLonLat([+hit.lon,+hit.lat]);
}
const countyAt = xy => counties.getFeatures().find(f=>f.getGeometry().intersectsCoordinate(xy))?.get('name');

let pts = [];
function show(){
  if(!pts.length) return;
  const c = $('cat').value, [a,b=a] = pts;
  covered = new Set();
  for(let i=0;i<=200;i++){ const n=countyAt([a[0]+(b[0]-a[0])*i/200, a[1]+(b[1]-a[1])*i/200]); if(n) covered.add(n); }
  marks.clear(); marks.addFeatures(pts.map(p=>new ol.Feature(new ol.geom.Point(p))));
  countyLayer.changed();
  const names=[...covered];
  if(!names.length){ $('msg').textContent='That point is outside Hungary.'; $('out').innerHTML=''; return; }
  $('msg').textContent='Area: '+names.join(', ');
  const bp = names.every(n=>n==='Budapest');
  const pest = names.every(n=>n==='Budapest'||n==='Pest');
  if(c==='p65'){
    $('out').innerHTML=card({name:'No pass needed',price:0,cover:'Free travel from age 65 on domestic 2nd class rail, regional buses and BKK.',
      excl:'Carry photo ID. Seat reservations may cost extra. Non-EEA visitors: confirm eligibility, published guides disagree.',url:SRC.bkk},true); return;
  }
  const list=[];
  if(bp && BKK[c]!==undefined) list.push({name:'Monthly Budapest-pass',price:BKK[c],url:SRC.bkk,
    cover:'BKK services inside Budapest.', excl:'Not valid on the 100E Airport Express.'+(c==='foreign'?' The 3,450 Ft student price needs EU/EEA/Swiss citizenship and a Hungarian address card.':'')});
  if(pest || names.length===1){
    const n = pest?'Pest':names[0];
    list.push({name:n+' county pass, 30 days',price:cut(c)?945:9450,url:SRC.mav,
      cover: pest?'Regional travel in Pest county, HÉV and BKK in Budapest.':'Regional buses and eligible trains inside '+n+' county.',
      excl:'Not valid on reservation-required trains (e.g. InterCity). Town transport only where the local tariff accepts it. No 1st class or international travel.'});
  }
  list.push({name:'Hungary pass, 30 days',price:cut(c)?1890:18900,url:SRC.hu,
    cover:'Nationwide 2nd class rail, regional buses, HÉV, BKK and some other town networks.',
    excl:'InterCity seat reservation is extra. No 100E, 1st class or international travel. Check your town network.'});
  list.sort((x,y)=>x.price-y.price);
  let note = c==='pens' && !bp ? '<p>Your voucher already gives free regional travel. Buy a pass only for local city transport.</p>' : '';
  if(!bp) note+=`<p class="small">One-off day instead? County24 is ${999} Ft (one county, not Budapest local), Hungary24 ${'4,999'} Ft. Full prices; regional travel only in most places.</p>`;
  $('out').innerHTML = note + list.map((p,i)=>card(p,i===0)).join('');
}
function card(p,best){
  return `<article class="t ${best?'best':''}"><h2>${p.name}</h2><div class="price">${p.price.toLocaleString('en-GB')} Ft</div>${best?'<b>Cheapest option</b>':''}
  <p><b>Covers:</b> ${p.cover}</p><p><b>Limits:</b> ${p.excl}</p><p class="small"><b>Eligibility:</b> ${rule($('cat').value)}</p>
  <a href="${p.url}" target="_blank" rel="noopener">Official information</a></article>`;
}
const rule = c => ({
  adult:'Anyone. Passes are personal.',
  student:'Valid Hungarian student ID. Full-time or evening study gets the 90% county/country discount.',
  foreign:'Full price for county and Hungary passes; foreign student cards give no discount on them.',
  p65:'Proof of age.',
  pens:'Ellátottak utazási utalványa (travel voucher) plus ID.',
  parent:'BKK parent conditions apply; other passes shown at full price.',
  job:'BKK job-seeker conditions apply; other passes shown at full price.'
})[c];

$('f').onsubmit = async e => {
  e.preventDefault(); $('msg').textContent='Searching…';
  try{
    pts=[await geocode($('from').value)];
    if($('to').value.trim()){ await new Promise(r=>setTimeout(r,1100)); pts.push(await geocode($('to').value)); }
    show();
    const ext=ol.extent.boundingExtent(pts);
    map.getView().fit(ext,{padding:[80,80,80,80],maxZoom:10,duration:500});
  }catch(err){ $('msg').textContent=err.message; $('out').innerHTML=''; }
};
$('cat').onchange=show;
map.on('singleclick',e=>{ pts=[e.coordinate]; $('from').value=$('to').value=''; show(); });
