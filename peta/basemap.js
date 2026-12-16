/* Pilihan Peta Dasar (Satelit, Jalan, Topografi) untuk semua WebGIS tematik */
(function(){
 if(typeof map==='undefined'||typeof layerSat==='undefined')return;
 var T=function(u,o){o=o||{};o.maxZoom=22;o.maxNativeZoom=o.maxNativeZoom||19;return L.tileLayer(u,o);};
 var B=[
  {k:'sat',n:'Satelit',img:'../../images/peta_dasar_satelit.png',bg:'#dff1fb',l:layerSat},
  {k:'road',n:'Jalan',img:'../../images/peta_dasar_jalan.png',bg:'#fdeaea',l:T('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',{attribution:'Map data &copy; Google',maxNativeZoom:20})},
  {k:'topo',n:'Topografi',img:'../../images/peta_dasar_topografi.png',bg:'#fff4e0',l:T('https://services.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',{attribution:'&copy; Esri'})}
 ];
 var css=document.createElement('style');
 css.textContent='.bm-box{position:relative;margin:0 12px 10px 0!important}.bm-btn{width:64px;height:64px;border:3px solid #fff;border-radius:6px;padding:0;cursor:pointer;position:relative;overflow:hidden;box-shadow:0 1px 5px rgba(0,0,0,.45);background-repeat:no-repeat;background-position:center 35%;background-size:60%}'+
 '.bm-btn em{position:absolute;left:0;right:0;bottom:0;font:600 10px Poppins,sans-serif;font-style:normal;color:#fff;background:rgba(0,0,0,.45);padding:2px 0}'+
 '.bm-menu{display:none;position:absolute;right:72px;bottom:0;background:#fff;border-radius:8px;padding:6px;box-shadow:0 2px 10px rgba(0,0,0,.4);min-width:150px}.bm-menu.o{display:block}'+
 '.bm-menu div{display:flex;align-items:center;gap:10px;padding:6px 10px;cursor:pointer;border-radius:5px;font:13px Poppins,sans-serif;color:#222}.bm-menu div:hover{background:#eef1fb}.bm-menu div.on{font-weight:600;color:#2f5bea}'+
 '.bm-menu i{width:34px;height:34px;border-radius:6px;background-repeat:no-repeat;background-position:center;background-size:80%;flex:none}';
 document.head.appendChild(css);
 var ctl=L.control({position:'bottomright'}); // ditambahkan setelah legenda, sehingga tampil tepat di atas legenda
 ctl.onAdd=function(){
  var box=L.DomUtil.create('div','bm-box'),btn=L.DomUtil.create('button','bm-btn',box),menu=L.DomUtil.create('div','bm-menu',box);
  btn.type='button'; btn.title='Peta Dasar';
  L.DomEvent.disableClickPropagation(box); L.DomEvent.disableScrollPropagation(box);
  function cur(){return B.filter(function(b){return map.hasLayer(b.l);})[0]||B[0];}
  function paint(){
   var c=cur(); btn.style.backgroundColor=c.bg; btn.style.backgroundImage='url('+c.img+')'; btn.innerHTML='<em>'+c.n+'</em>';
   menu.innerHTML=''; B.forEach(function(b){var d=L.DomUtil.create('div',b===c?'on':'',menu);d.innerHTML='<i style="background-color:'+b.bg+';background-image:url('+b.img+')"></i>'+b.n;
    d.onclick=function(){B.forEach(function(x){if(x!==b&&map.hasLayer(x.l))map.removeLayer(x.l);});if(!map.hasLayer(b.l))b.l.addTo(map);b.l.bringToBack();menu.classList.remove('o');paint();};});
  }
  btn.onclick=function(){menu.classList.toggle('o');};
  map.on('layeradd layerremove',function(e){if(B.some(function(b){return b.l===e.layer;}))setTimeout(paint,0);});
  paint(); return box;
 };
 ctl.addTo(map);

 /* Koordinat kursor (Lat / Long) di tengah bawah, seperti halaman utama */
 var cs=document.createElement('style');
 cs.textContent='.koord{position:fixed;left:50%;bottom:0;transform:translateX(-50%);width:272px;text-align:center;font-variant-numeric:tabular-nums;background:#fff;padding:5px 0;border-radius:8px 8px 0 0;font:12px/14px "Segoe UI",system-ui,-apple-system,sans-serif;font-variant-numeric:tabular-nums;color:#222;z-index:1000;white-space:nowrap;box-shadow:0 -1px 4px rgba(0,0,0,.2);pointer-events:none}@media(max-width:700px),(max-height:520px){.koord{width:auto;min-width:0;max-width:calc(100vw - 16px);font-size:10.5px;padding:4px 10px;box-sizing:border-box;white-space:nowrap;border-radius:8px 8px 0 0;bottom:env(safe-area-inset-bottom,0px)}}@media(max-width:700px){.koord{left:8px;transform:none}}';
 document.head.appendChild(cs);
 var kd=document.createElement('div');kd.className='koord';document.body.appendChild(kd);
 function tampil(ll){kd.innerHTML='Lat '+Math.abs(ll.lat).toFixed(6)+' &deg;'+(ll.lat<0?'S':'N')+' &nbsp;&nbsp; Long '+ll.lng.toFixed(6)+' &deg;'+(ll.lng<0?'W':'E');}
 tampil(map.getCenter());
 map.on('mousemove',function(e){tampil(e.latlng);});
 map.on('click',function(e){tampil(e.latlng);});
 map.on('moveend',function(){if(!map._lastMouse)tampil(map.getCenter());});
 map.on('mousemove',function(){map._lastMouse=true;});

 /* Skala peta: bentuk dan letak sama seperti halaman utama (di kanan Panduan, sejajar tepi bawahnya) */
 var sk=L.control.scale({metric:true,imperial:false,position:'bottomleft',maxWidth:110}).addTo(map);
 var skc=sk.getContainer();
 var ss=document.createElement('style');
 ss.textContent='.leaflet-control-scale{position:fixed!important;margin:0!important;left:14px;bottom:14px;background:rgba(0,0,0,.45)!important;border-radius:4px;padding:2px;z-index:900}'+
  '.leaflet-control-scale-line{background:transparent!important;border:1px solid #eee!important;border-top:none!important;color:#eee!important;font:10px/1.3 "Segoe UI",system-ui,-apple-system,sans-serif!important;text-align:center;margin:1px!important;padding:0 4px!important;text-shadow:none!important;white-space:nowrap;box-sizing:border-box}';
 document.head.appendChild(ss);
 function aturSkala(){
  var land=matchMedia('(max-height:520px)').matches,port=matchMedia('(max-width:700px)').matches;
  if(land||port){skc.style.left='10px';skc.style.bottom=(land?8:34)+'px';return;}
  var g=document.querySelector('.guide'),o=document.querySelector('.guide-open');
  var open=g&&getComputedStyle(g).display!=='none'&&g.getBoundingClientRect().width>0;
  var el=open?g:(o&&getComputedStyle(o).display!=='none'?o:null);
  if(!el){skc.style.left='14px';skc.style.bottom='10px';return;}
  var r=el.getBoundingClientRect();
  var L0=Math.round(r.right+16),B0=Math.round(innerHeight-r.bottom),k=document.querySelector('.koord');
  if(k){var kr=k.getBoundingClientRect(),w=skc.getBoundingClientRect().width||120;
   if(L0<kr.right&&L0+w>kr.left&&B0<kr.height+4)B0=Math.round(kr.height+6);} // hindari koordinat di tengah bawah
  skc.style.left=L0+'px'; skc.style.bottom=B0+'px';
 }
 aturSkala(); setTimeout(aturSkala,300); setTimeout(aturSkala,1200);
 window.addEventListener('resize',aturSkala); window.addEventListener('orientationchange',function(){setTimeout(aturSkala,300);});
 document.addEventListener('click',function(){setTimeout(aturSkala,60);},true);
 map.on('zoomend moveend',aturSkala);
})();
