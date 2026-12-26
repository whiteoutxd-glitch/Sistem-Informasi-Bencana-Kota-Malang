/* Tata letak peta katalog disamakan dengan halaman utama (hanya posisi/ukuran; warna tidak diubah):
   kiri atas  : tombol menu layer, ?, i      kanan bawah : zoom + kotak Peta Dasar
   kiri bawah : panduan (jika dibuka) + legenda, skala, koordinat      kanan bawah (sudut) : atribusi */
(function(){
 if(typeof map==='undefined')return;
 var corner=document.querySelector('.leaflet-bottom.leaflet-left'),lg=document.querySelector('.legend');
 if(corner&&lg)corner.appendChild(lg); // legenda pindah ke kiri bawah (terendah, di bawah kartu panduan)
 var rk=document.querySelector('.rekap'); if(corner&&rk)corner.appendChild(rk); // rekap (banjir) juga di kiri bawah, terendah
 var st=document.createElement('style');
 st.textContent=
  ':root{--gap:8px;--edge:10px;--bm:64px;--bmb:26px;--top:calc(var(--header-h) + 10px)}'+
  '@media(max-width:700px){:root{--bmb:34px}}@media(max-height:520px){:root{--bm:54px;--bmb:24px}}'+
  /* kiri atas: layer, ?, i */
  '.leaflet-control-layers{position:fixed!important;left:var(--edge)!important;top:var(--top)!important;margin:0!important;z-index:1200!important}'+
  '.guide-open,.info-box{z-index:1000!important}.info-box.open{z-index:1100!important}'+
  '.info-box.open{left:var(--edge)!important;top:var(--top)!important;width:min(400px,calc(100vw - 2*var(--edge)))!important;max-width:none!important;height:auto!important;box-sizing:border-box!important;text-align:left!important;-webkit-hyphens:auto;hyphens:auto;line-height:1.5!important;font-size:13px!important;padding:12px 14px!important;max-height:calc(100vh - var(--top) - var(--ctl) - 130px);max-height:calc(100dvh - var(--top) - var(--ctl) - 130px);overflow:auto;-webkit-overflow-scrolling:touch;z-index:1100!important}'+
  '@media(hover:none){.info-box.open{top:calc(var(--top) + var(--ctl) + 8px)!important}}'+
  '.leaflet-top.leaflet-right{z-index:1200!important}'+
  '.leaflet-control-layers:not(.lc-collapsed){top:calc(var(--top) - 4px)!important;left:calc(var(--edge) - 2px)!important}'+
  '.guide-open{position:fixed!important;left:calc(var(--edge) + var(--ctl) + var(--gap))!important;top:var(--top)!important;margin:0!important;z-index:1000}'+
  '.info-box{position:fixed!important;left:calc(var(--edge) + 2*(var(--ctl) + var(--gap)))!important;top:var(--top)!important;margin:0!important;z-index:1000}'+
  /* kanan bawah: zoom di atas kotak Peta Dasar */
  '.bm-box{position:fixed!important;right:var(--edge)!important;bottom:var(--bmb)!important;margin:0!important;z-index:1000}'+
  '.leaflet-control-zoom{position:fixed!important;right:var(--edge)!important;bottom:calc(var(--bmb) + var(--bm) + 10px)!important;margin:0!important;z-index:1000}'+
  '.bm-menu{right:calc(var(--bm) + 8px)!important;left:auto!important}'+
  /* kiri bawah: panduan terbuka di atas legenda */
  '.guide-wrap{margin:0 0 6px 10px!important}'+
  '.guide{width:min(300px,calc(100vw - 110px))!important}'+
  '.leaflet-bottom.leaflet-left .legend,.leaflet-bottom.leaflet-left .rekap{margin:0 0 42px 10px!important}'+
  '@media(max-width:700px){.leaflet-bottom.leaflet-left .legend,.leaflet-bottom.leaflet-left .rekap{margin-bottom:68px!important}.guide{width:min(300px,calc(100vw - 110px))!important;max-height:40vh!important;max-height:40dvh!important}}'+
  '@media(max-height:520px){.leaflet-bottom.leaflet-left .legend,.leaflet-bottom.leaflet-left .rekap{margin-bottom:62px!important}.guide{max-height:30vh!important;max-height:30dvh!important}.guide-wrap{margin-left:10px!important}}'+
  '.legend.tutup{background:transparent!important;box-shadow:none!important;padding:0!important;width:auto!important;min-width:0!important;max-width:none!important}.legend.tutup h4{display:none!important}.legend.tutup .lh{margin:0!important}.legend.tutup .rtg{box-shadow:0 1px 4px rgba(0,0,0,.3)!important}'+
  '.rekap tbody .sw{width:18px!important;height:18px!important;border-radius:4px!important;border:0!important;margin-right:8px!important;vertical-align:-4px!important}'+
  '.rekap.tutup{background:transparent!important;box-shadow:none!important;padding:0!important;width:auto!important;min-width:0!important}.rekap.tutup h4{display:none!important}.rekap.tutup .rh{margin:0!important}.rekap.tutup .rtg{box-shadow:0 1px 4px rgba(0,0,0,.3)!important}'+
  '.rekap .lg-extra{margin-top:8px}.rekap .lg-extra hr{border:0;border-top:1px solid #ddd;margin:8px 0}.rekap .lg-extra .row{display:flex;align-items:center;gap:8px;font-size:12.5px;margin:4px 0}'+
  '.rekap .lg-extra .sw{display:inline-block;width:20px;height:14px;border-radius:3px;flex:0 0 20px;margin:0;vertical-align:middle}.rekap .lg-extra .line{display:inline-block;width:20px;height:0;border-top:3px solid;flex:0 0 20px}'+
  '.rekap .rb{max-height:calc(100vh - 150px);max-height:calc(100dvh - 150px);overflow:auto;-webkit-overflow-scrolling:touch}'+
  '.rekap{box-sizing:border-box!important}.rekap.tutup{max-width:calc(100vw - 100px)!important}'+
  '@media(max-width:340px){.koord{font-size:9.5px!important;padding:4px 6px!important}.leaflet-control-attribution{font-size:9px!important}}'+
  /* header: judul boleh dua baris, tombol Katalog seperti halaman utama */
  '@media(max-width:700px),(max-height:520px){#app-header{height:auto!important;flex:0 0 auto!important;min-height:60px;padding-top:6px!important;padding-bottom:6px!important;box-sizing:border-box}#app-header .titles{min-width:0;flex:1 1 auto}#app-header h1,#app-header p{white-space:normal!important;overflow:visible!important;text-overflow:clip!important}'+
  '.kembali-katalog{max-width:none!important;white-space:nowrap!important;padding:7px 12px!important;font-size:12px!important}}';
 document.head.appendChild(st);
 /* kotak info (i): di layar sentuh hanya buka/tutup dengan ketukan (tanpa hover), dan tutup bila peta diketuk */
 var ib=document.querySelector('.info-box');
 if(ib){
  if(matchMedia('(hover:none)').matches){['mouseenter','mouseleave'].forEach(function(ev){ib.addEventListener(ev,function(e){e.stopImmediatePropagation();},true);});}
  var tutupInfo=function(){if(ib.classList.contains('open'))ib.click();};
  map.on('click dragstart zoomstart',tutupInfo);
 }
 if(matchMedia('(max-width:440px)').matches&&map.attributionControl)map.attributionControl.setPrefix(''); // HP sempit: sembunyikan awalan 'Leaflet'
 var kb=document.querySelector('.kembali-katalog');
 if(kb){kb.title='Kembali ke Katalog';kb.setAttribute('aria-label','Kembali ke Katalog');
  var set=function(){kb.textContent=matchMedia('(max-width:700px)').matches?'Katalog':'Kembali ke Katalog';};set();window.addEventListener('resize',set);}
 /* tinggi header di HP mengikuti isi (teks bisa 3-4 baris); peta dan tombol ikut turun */
 var hd=document.getElementById('app-header');
 function fitHeader(){if(!hd)return;var mob=matchMedia('(max-width:700px),(max-height:520px)').matches;
  if(mob){document.documentElement.style.setProperty('--header-h',Math.ceil(hd.getBoundingClientRect().height)+'px');}else{document.documentElement.style.removeProperty('--header-h');}
  if(map&&map.invalidateSize)map.invalidateSize();}
 fitHeader();setTimeout(fitHeader,300);setTimeout(fitHeader,1200);window.addEventListener('resize',fitHeader);window.addEventListener('orientationchange',function(){setTimeout(fitHeader,300);});
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitHeader);
 window.dispatchEvent(new Event('resize'));
})();
