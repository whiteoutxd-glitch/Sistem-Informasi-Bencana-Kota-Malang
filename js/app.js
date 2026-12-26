const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- Peta dasar ---------- */
const THUMB="#dff1fb url('images/peta_dasar_satelit.png') center/78% no-repeat"; // gambar yang sama untuk semua peta dasar
const BASES=[
 {k:'sat',n:'Satelit',g:THUMB,u:'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',a:'Map data © Google'},
 {k:'road',n:'Jalan',g:"#fdeaea url('images/peta_dasar_jalan.png') center/78% no-repeat",u:'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',a:'Map data © Google'},
 {k:'topo',n:'Topografi',g:"#fff4e0 url('images/peta_dasar_topografi.png') center/72% no-repeat",u:'https://services.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',a:'© Esri'}];
BASES.forEach(b=>b.l=new ol.layer.Tile({visible:b.k==='sat',zIndex:0,source:new ol.source.XYZ({url:b.u,attributions:b.a,maxZoom:20})}));

/* ---------- Data dari file ZIP ---------- */
const fmt=new ol.format.GeoJSON();
const lbl=(t,c)=>new ol.style.Text({text:t,font:'bold 12px Segoe UI',fill:new ol.style.Fill({color:c||'#fff'}),stroke:new ol.style.Stroke({color:'#000',width:3})});
const FILL=(c)=>new ol.style.Fill({color:c}), STK=(c,w)=>new ol.style.Stroke({color:c,width:w});
const readF=o=>fmt.readFeatures(o,{dataProjection:'EPSG:4326',featureProjection:'EPSG:3857'});
const mkVec=(o,style,opt={})=>{const l=new ol.layer.Vector({source:new ol.source.Vector({features:readF(o)}),style,...opt});return l;};
const TITIK_C={'Banjir':'#96a7fb','Cuaca Ekstrim':'#ffd037','Tanah Longsor':'#ff0f0f','Cuaca ekstrem':'#facc00'};
const dot=c=>new ol.style.Style({image:new ol.style.Circle({radius:7,fill:FILL(c),stroke:STK('#000',1)})});
const titikStyle=def=>f=>dot(TITIK_C[f.get('Name')]||def);
const KELURAHAN_LBL=f=>new ol.style.Style({fill:FILL('rgba(171,239,44,.15)'),stroke:STK('#000',.8),
 text:new ol.style.Text({text:f.get('NAMOBJ'),font:'bold 12px "Times New Roman",serif',fill:FILL('#222'),stroke:STK('rgba(255,255,255,.95)',3)})});
const CATALOG=[];
let USER=0; const active=[];

/* ---------- Peta ---------- */
document.addEventListener('dragstart',e=>e.preventDefault()); // cegah drag-and-drop bawaan browser (kursor ⊘) agar peta bisa digeser
const view=new ol.View({center:ol.proj.fromLonLat([112.6326,-7.9666]),zoom:12,maxZoom:20});
const popEl=$('#popup'), pop=new ol.Overlay({element:popEl,autoPan:{animation:{duration:200}},positioning:'bottom-left'});
const map=new ol.Map({target:'map',layers:BASES.map(b=>b.l),view,overlays:[pop],controls:[new ol.control.ScaleLine()]});

/* ---------- Daftar layer & legenda ---------- */
function refresh(){}
function legend(){}
function zoomTo(l){const e=l.getExtent()||l.getSource().getExtent();if(!ol.extent.isEmpty(e))view.fit(e,{padding:[90,320,90,370],duration:500,maxZoom:16});}
function addLayer(id,zoom=true,visible=true){
 if(active.find(a=>a.id===id))return;
 const c=CATALOG.find(x=>x.id===id); const layer=c.make(); layer.setZIndex({admin:10,banjir:11,janapr:12,meiagu:13,sepnov:14}[id]||20);layer.setVisible(visible);
 map.addLayer(layer); active.push({id,title:c.title,legend:c.legend,tetap:c.tetap,layer}); refresh(); if(zoom)zoomTo(layer);
}
function removeLayer(id){const i=active.findIndex(a=>a.id===id);if(i<0)return;map.removeLayer(active[i].layer);active.splice(i,1);refresh();if($('#modal').classList.contains('o'))openCatalog();}

/* ---------- Modal ---------- */
function modal(t,h){$('#mt').textContent=t;$('#mc').innerHTML=h;$('#modal').classList.add('o');}
$('#mx').onclick=()=>$('#modal').classList.remove('o');
$('#modal').onclick=e=>{if(e.target.id==='modal')$('#modal').classList.remove('o')};
const PETA=[
 {dir:'ancaman-banjir-2021',title:'Peta Ancaman Sebaran Banjir Kecamatan Blimbing Tahun 2021',desc:'WebGIS ancaman banjir tingkat rendah, sedang, dan tinggi di Kecamatan Blimbing, lengkap dengan batas kelurahan, sungai, legenda, dan panduan.'},
 {dir:'genangan-banjir',title:'Peta Persebaran Genangan Banjir Kecamatan Blimbing',desc:'WebGIS area genangan banjir (kerawanan tinggi dan sedang) lengkap dengan batas kelurahan, sungai, legenda, dan panduan.'},
 {dir:'cuaca-jan-apr',title:'Peta Persebaran Titik Cuaca Ekstrim Januari–April 2026',desc:'WebGIS titik banjir, cuaca ekstrim, dan tanah longsor di Kecamatan Blimbing, BPBD Kota Malang.'},
 {dir:'cuaca-mei-agu',title:'Peta Persebaran Titik Cuaca Ekstrim Mei–Agustus 2026',desc:'WebGIS titik cuaca ekstrim di Kecamatan Blimbing periode Mei–Agustus 2026.'},
 {dir:'cuaca-sep-nov',title:'Peta Persebaran Titik Cuaca Ekstrim September–November',desc:'WebGIS titik cuaca ekstrim di Kecamatan Blimbing periode September–November.'}];
/* iframe dimuat dengan location.replace agar TIDAK menambah riwayat browser (penyebab layar hitam saat tombol Back ditekan) */
function loadFrame(u){const f=$('#vf');try{f.contentWindow.location.replace(u);}catch(e){f.src=u;}}
let frameLoading=false;
$('#vf').addEventListener('load',()=>{if(frameLoading){frameLoading=false;$('#viewer').classList.remove('loading');}});
function openPeta(i){if($('#viewer').classList.contains('o'))return;location.hash='peta';frameLoading=true;$('#viewer').classList.add('loading');setTimeout(()=>{$('#viewer').classList.remove('loading');frameLoading=false;},8000);loadFrame('peta/'+PETA[i].dir+'/index.html');$('#viewer').classList.add('o');$('#modal').classList.remove('o');}
function closePeta(){if(!$('#viewer').classList.contains('o'))return;$('#viewer').classList.remove('o','loading');frameLoading=false;loadFrame('about:blank');try{if(location.hash==='#peta')history.replaceState(null,'',location.href.split('#')[0]);}catch(e){}openCatalog();}
$('#vback').onclick=closePeta;
window.addEventListener('message',e=>{if(e.data==='kembali-katalog')closePeta();}); // tombol di dalam header peta (desktop) // langsung tutup (tidak lewat history agar riwayat di dalam iframe tidak mengganggu)
window.addEventListener('hashchange',()=>{if(location.hash!=='#peta')closePeta();}); // tombol Back browser kembali ke katalog
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#viewer').classList.contains('o')){closePeta();}});
const chips=l=>(l||[]).map(x=>`<span class="chip"><i class="sw" style="background:${x.c}"></i>${esc(x.t)}</span>`).join('');
function openCatalog(){
 modal('Katalog Data','<h4 class="gh">Peta Tematik</h4>'+PETA.map((m,i)=>`<div class="ci map" data-i="${i}"><div><b>${esc(m.title)}</b><small>${esc(m.desc)}</small></div><button>Buka ▸</button></div>`).join(''));
 $('#mc').querySelectorAll('.ci.map').forEach(d=>d.onclick=()=>openPeta(+d.dataset.i));
}
function parseGeo(t){ // terima .geojson/.json maupun .js hasil QGIS ("var json_x = {...};")
 t=t.replace(/^\uFEFF/,'').trim(); const i=t.indexOf('{'); if(i<0)throw 0; t=t.slice(i).replace(/;\s*$/,'');
 const o=JSON.parse(t); const m=/EPSG[:\/]*(\d{4,5})/i.exec(JSON.stringify(o.crs||''));
 const src=m&&m[1]!=='4326'?'EPSG:'+m[1]:'EPSG:4326';
 if(src!=='EPSG:4326'&&src!=='EPSG:3857'&&!ol.proj.get(src))throw new Error('CRS '+src+' tidak didukung');
 return {name:o.name,feats:fmt.readFeatures(o,{dataProjection:src,featureProjection:'EPSG:3857'})};
}
const PT={Banjir:'#1e88e5','Tanah Longsor':'#8d6e63','Cuaca Ekstrim':'#e53935'};
function userStyle(f){
 const t=f.getGeometry().getType(), w=new ol.style.Stroke({color:'#fff',width:2});
 if(/Point/.test(t))return new ol.style.Style({image:new ol.style.Circle({radius:7,fill:new ol.style.Fill({color:PT[f.get('Name')]||'#e53935'}),stroke:w})});
 if(/Line/.test(t))return new ol.style.Style({stroke:new ol.style.Stroke({color:'#1e6bd6',width:3})});
 return new ol.style.Style({fill:new ol.style.Fill({color:'#ff9f1c66'}),stroke:new ol.style.Stroke({color:'#e63946',width:2})});
}
$('#file').onchange=async e=>{
 const errs=[];
 for(const f of e.target.files){
  try{const r=parseGeo(await f.text()), feats=r.feats; if(!feats.length)throw new Error('kosong');
   const id='u'+(++USER),title=(r.name||f.name).replace(/\.(geo)?json$|\.js$/i,'').replace(/^json_/,'').replace(/_/g,' ');
   CATALOG.push({id,title,desc:'Layer impor ('+feats.length+' fitur)',legend:null,
    make:()=>new ol.layer.Vector({source:new ol.source.Vector({features:feats}),style:userStyle})});
   addLayer(id);
  }catch(err){errs.push(f.name+': '+(err.message||'format tidak valid'));}
 }
 openCatalog(); if(errs.length)alert('Gagal memuat:\n'+errs.join('\n'));
 e.target.value='';
};
const PAGES={
 beranda:['Beranda','<p>Geoportal Kota Malang menyajikan peta tematik berbasis web. Gunakan <b>Penyaji Peta</b> untuk menampilkan layer dari katalog data.</p>'],
 panduan:['Panduan Pengguna','<ul><li>Buka <b>Katalog Data</b> lalu tekan <b>Tambah</b> untuk menampilkan layer.</li><li><b>Klik objek</b> pada peta untuk melihat detail atribut.</li><li>Tekan <b>Buka di Google Maps</b> pada popup untuk melihat nama jalan lokasi tersebut.</li><li>Gunakan kotak pencarian untuk mencari kecamatan atau alamat.</li><li>Ubah <b>Peta Dasar</b> di kanan bawah.</li><li>Impor file <b>GeoJSON</b> (mis. area genangan banjir) lewat Katalog Data.</li></ul>'],
 masuk:['Masuk','<p>Fitur login belum diaktifkan pada versi statis ini.</p>']};
document.querySelectorAll('[data-nav]').forEach(a=>a.onclick=()=>{const k=a.dataset.nav;
 if(k==='peta')return openCatalog(); // Penyaji Peta: tampilkan Menu + Daftar Layer + Katalog Data
 if(k==='katalog')return openCatalog();if(PAGES[k])modal(...PAGES[k]);});

/* ---------- Menu: daftar peta PDF (dari pdf/daftar_pdf.js) ---------- */
let pdfIdx=0;
function pdfShow(i){
 pdfIdx=i; const d=DAFTAR_PDF[i]; if(!d){$('#pd').innerHTML='<p>Belum ada peta PDF.</p>';return;}
 const href='pdf/'+d.file;
 $('#pl').querySelectorAll('.pi').forEach((e,k)=>e.classList.toggle('on',k===i));
 $('#pd').innerHTML=`<div class="ph2"><h2>${esc(d.file)}</h2><a class="obtn" href="${esc(href)}" download="${esc(d.file)}">⬇ Download</a></div>
  <p class="dsc"><b>${esc(d.judul)}</b><br>${esc(d.deskripsi||'')}</p>
  <div class="tabs"><span>🖼 Image</span><button class="obtn" id="fsb">⛶ Fullscreen</button></div>
  <div id="pv">${d.preview?`<img src="pdf/${esc(d.preview)}" alt="${esc(d.judul)}">`:`<iframe src="${esc(href)}" title="${esc(d.judul)}"></iframe>`}</div>`;
 $('#fsb').onclick=()=>{const el=$('#pv');(el.requestFullscreen?el.requestFullscreen():Promise.reject()).catch(()=>window.open(d.preview?'pdf/'+d.preview:href,'_blank'));};
}
function openMenu(){
 $('#pl').innerHTML=DAFTAR_PDF.map((d,i)=>`<div class="pi" data-i="${i}">${esc(d.judul)}<small>${esc(d.file)}</small></div>`).join('')||'<p>Belum ada peta PDF.</p>';
 $('#pl').querySelectorAll('.pi').forEach(e=>e.onclick=()=>pdfShow(+e.dataset.i));
 pdfShow(Math.min(pdfIdx,DAFTAR_PDF.length-1)>=0?Math.min(pdfIdx,DAFTAR_PDF.length-1):0); $('#pm').classList.add('o');
}
$('#menuBtn').onclick=openMenu; $('#pmx').onclick=()=>$('#pm').classList.remove('o');
$('#pm').onclick=e=>{if(e.target.id==='pm')$('#pm').classList.remove('o')};
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#pm').classList.remove('o');});

/* ---------- Kontrol UI ---------- */
$('#zi').onclick=()=>view.animate({zoom:view.getZoom()+1,duration:200});
$('#zo').onclick=()=>view.animate({zoom:view.getZoom()-1,duration:200});
function setBase(k){BASES.forEach(b=>b.l.setVisible(b.k===k));const b=BASES.find(x=>x.k===k);$('#bmThumb').style.background=b.g;$('#bmName').textContent=b.n;$('#bmenu').classList.remove('o');$('#attr').innerHTML=(matchMedia('(max-width:440px)').matches?'':'<a href="https://openlayers.org" target="_blank" rel="noopener">OpenLayers</a> | ')+(b.a||'').replace('&copy;','©').replace(matchMedia('(max-width:340px)').matches?'Map data ':'$^','');buildBM();}
function buildBM(){$('#bmenu').innerHTML=BASES.map(b=>`<div data-k="${b.k}" class="${b.l.getVisible()?'on':''}"><i class="bi ${b.k}"></i>${b.n}</div>`).join('');$('#bmenu').querySelectorAll('div').forEach(d=>d.onclick=()=>setBase(d.dataset.k));}
$('#bm').onclick=()=>$('#bmenu').classList.toggle('o'); buildBM(); setBase('sat');
map.on('pointermove',e=>{const [x,y]=ol.proj.toLonLat(e.coordinate);$('#coord').innerHTML=`Lat ${Math.abs(y).toFixed(6)} °${y<0?'S':'N'} &nbsp;&nbsp; Long ${x.toFixed(6)} °E`;map.getTargetElement().style.cursor=map.hasFeatureAtPixel(e.pixel)?'pointer':'';});

/* ---------- Popup ---------- */
const hide=['geometry','OBJECTID','FCODE','REMARK','METADATA','SRS_ID'];
map.on('singleclick',e=>{
 const f=map.forEachFeatureAtPixel(e.pixel,x=>x,{layerFilter:l=>l.getSource&&l.getSource() instanceof ol.source.Vector&&!l.get('noclick')&&l!==mkLayer});
 if(!f){pop.setPosition(undefined);return;}
 const p=f.getProperties(),g0=f.getGeometry(),[lon,lat]=ol.proj.toLonLat(g0&&g0.getType()==='Point'?g0.getCoordinates():e.coordinate);
 let rows=Object.entries(p).filter(([k,v])=>!hide.includes(k)&&v!==null&&v!=='').map(([k,v])=>`<tr><td><b>${esc(k.replace(/^q2wHide_/,''))}</b></td><td>${esc(v)}</td></tr>`).join('');
 $('#pbody').innerHTML=`<h3>${esc(p.NAMOBJ||p.Name||p.Jalan||p.name||p.nama||'Detail Objek')}</h3><table>${rows}</table><a target="_blank" rel="noopener" href="https://www.google.com/maps?q=${lat},${lon}">Buka di Google Maps</a>`;
 pop.setPosition(g0&&g0.getType()==='Point'?g0.getCoordinates():e.coordinate);
});
$('#pclose').onclick=()=>pop.setPosition(undefined);

/* ---------- Pencarian & lokasi ---------- */
const mk=new ol.source.Vector();const mkLayer=new ol.layer.Vector({source:mk,zIndex:99,style:new ol.style.Style({image:new ol.style.Circle({radius:8,fill:new ol.style.Fill({color:'#2f5bea'}),stroke:new ol.style.Stroke({color:'#fff',width:3})})})});map.addLayer(mkLayer);
function mark(lon,lat,z){const c=ol.proj.fromLonLat([lon,lat]);mk.clear();mk.addFeature(new ol.Feature(new ol.geom.Point(c)));view.animate({center:c,zoom:z,duration:600});}
$('#loc').onclick=()=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>mark(p.coords.longitude,p.coords.latitude,16),()=>alert('Izin lokasi ditolak.')):alert('Geolokasi tidak didukung.');

$('#gx').onclick=()=>document.body.classList.add('noguide');
$('#gbtn').onclick=()=>document.body.classList.toggle('noguide'); // tombol ? untuk membuka/menutup panduan
/* ---------- Awal ---------- */
view.fit(new ol.source.Vector({features:readF(json_kelurahan)}).getExtent(),{padding:[90,320,90,370]});
// katalog tertutup saat halaman dibuka; dibuka lewat tombol Katalog di header
