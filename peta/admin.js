/* Layer administrasi (ditambahkan ke setiap peta kerawanan):
   - Kecamatan Kota Malang  : isian putih, transparan 15% (garis hitam)
   - Kecamatan Kabupaten Malang : hanya garis tipis
   Tanpa nama kecamatan. Bisa dihilangkan / ditambahkan lewat menu layer kanan. */
(function(){
 if(typeof map==='undefined'||typeof json_Kecamatan_Kota_Malang==='undefined')return;
 map.createPane('pane_adm_kab').style.zIndex=397;
 map.createPane('pane_adm_kota').style.zIndex=398;
 var kab=L.geoJson(json_Kecamatan_Kabupaten_Malang,{pane:'pane_adm_kab',interactive:false,
   style:{color:'rgb(235,235,235)',weight:0.45,opacity:0.9,fill:false}});
 var kota=L.geoJson(json_Kecamatan_Kota_Malang,{pane:'pane_adm_kota',interactive:false,
   style:{color:'rgb(255,255,255)',weight:0.5,opacity:1,fill:true,fillColor:'rgb(255,255,255)',fillOpacity:0.15}});
 kab.addTo(map); kota.addTo(map);
 window.layerAdmKab=kab; window.layerAdmKota=kota;
 /* warna garis mengikuti peta dasar: putih di Satelit, hitam di Jalan / Topografi */
 function warna(){
  var sat=typeof layerSat!=='undefined'&&map.hasLayer(layerSat);
  kab.setStyle({color:sat?'rgb(235,235,235)':'rgb(0,0,0)',weight:sat?0.45:0.5});
  kota.setStyle({color:sat?'rgb(255,255,255)':'rgb(0,0,0)',weight:0.5});
 }
 map.on('layeradd layerremove',function(e){if(typeof layerSat!=='undefined'&&e.layer===layerSat)warna();});
 warna();
 if(typeof layerCtrl!=='undefined'){
  layerCtrl.addOverlay(kota,'Administrasi Kota Malang');
  layerCtrl.addOverlay(kab,'Batas Kecamatan Kabupaten Malang');
 }
 var lg=document.querySelector('.legend');
 if(lg){
  var h='<div class="row"><span class="sw" style="display:inline-block;width:18px;height:12px;background:rgba(255,255,255,0.15);border:1px solid #fff;box-sizing:border-box"></span>Administrasi Kota Malang</div>'+
        '<div class="row"><span class="line" style="border-color:#ebebeb;border-top-width:1px"></span>Batas Kec. Kabupaten Malang</div>';
  lg.insertAdjacentHTML('beforeend',h);
 }
})();
