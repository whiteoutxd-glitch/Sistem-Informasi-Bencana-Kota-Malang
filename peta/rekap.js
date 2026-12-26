/* Rekap jumlah kerawanan / titik kejadian + pengaturan tampilan awal panel (semua tertutup kecuali Panduan Penggunaan) */
(function(){
 if(typeof map==='undefined')return;
 /* ===== Header: sama seperti halaman utama (putih, ringkas) + tombol Kembali ke Katalog ===== */
 var hs=document.createElement('style');
 hs.textContent=':root{--header-h:64px}'+
  '#app-header{padding:0 20px!important;gap:12px!important}'+
  '#app-header .logos{gap:8px!important}#app-header .logos img{height:38px!important}#app-header .titles{margin-left:0!important}'+
  '#app-header h1{font:600 15px/1.25 "Segoe UI",system-ui,-apple-system,sans-serif!important;letter-spacing:0!important}'+
  '#app-header p{font:400 11.5px/1.25 "Segoe UI",system-ui,-apple-system,sans-serif!important;color:#c3ccd6!important;margin:2px 0 0!important}'+
  '.kembali-katalog{margin-left:auto;flex:none;background:#3b5cf0;color:#fff;border:0;border-radius:6px;padding:7px 16px;font:400 12.5px/1.2 "Segoe UI",system-ui,-apple-system,sans-serif;cursor:pointer;white-space:nowrap}.kembali-katalog:hover{background:#2f4ed6}'+
  '@media(max-width:700px),(max-height:520px){:root{--header-h:60px}#app-header{padding:0 10px!important;gap:8px!important}#app-header .logos{gap:5px!important}#app-header .logos img{height:26px!important}#app-header h1{font-size:12px!important}#app-header p{font-size:9.5px!important}.kembali-katalog{padding:6px 9px;font-size:11px;line-height:1.15;white-space:normal;text-align:center;max-width:74px}#app-header .titles{min-width:0;flex:1 1 auto}}'+
  '@media(max-width:340px){.kembali-katalog{padding:5px 6px;font-size:10px;max-width:62px}}'+
 document.head.appendChild(hs);
 if(window.parent!==window){var hd=document.getElementById('app-header');if(hd){var kb=document.createElement('button');kb.type='button';kb.className='kembali-katalog';kb.textContent='Kembali ke Katalog';kb.onclick=function(){window.parent.postMessage('kembali-katalog','*');};hd.appendChild(kb);}}

 var W={'tinggi':'#fe4d64','sedang':'#f8b548','banjir tinggi':'#c2170e','banjir sedang':'#cedf12','banjir rendah':'#279e0c','kerawanan tinggi':'#fe4d64','kerawanan sedang':'#f8b548','banjir':'#96a7fb','cuaca ekstrim':'#ffd037','tanah longsor':'#ff0f0f'};
 var O=window.REKAP_WARNA||{}; for(var k in O)W[k]=O[k];
 var flood=null,pts=null;
 Object.keys(window).forEach(function(k){
  if(!/^json_/.test(k))return; var o=window[k]; if(!o||!o.features||!o.features.length)return;
  var f=o.features[0],pr=f.properties||{};
  if(Object.keys(pr).some(function(x){return /^Genagan/.test(x);})||/^Banjir (Tinggi|Sedang|Rendah)/i.test(String(pr.REMARK||'')))flood=o;
  else if(f.geometry&&f.geometry.type==='Point')pts=o;
 });
 function count(list,get){var c={};list.forEach(function(f){var v=String(get(f.properties)||'').trim();if(v)c[v]=(c[v]||0)+1;});return c;}
 var c,tot=0,rows=[],judul,kolom,order,kata,none=false;
 if(flood){
  judul='Rekap Kerawanan Genangan'; kolom='Jumlah area';
  c=count(flood.features,function(p){for(var x in p){if(/^Genagan/.test(x))return p[x];}return p.REMARK;});
  order=['Kerawanan Tinggi','Kerawanan Sedang','Banjir Tinggi','Banjir Sedang','Banjir Rendah']; kata=window.REKAP_KATA||'area genangan'; if(window.REKAP_JUDUL)judul=window.REKAP_JUDUL;
 }else if(pts){
  judul='Rekap Titik Kejadian'; kolom='Jumlah titik';
  c=count(pts.features,function(p){return p.Name;});
  order=['Banjir','Cuaca Ekstrim','Tanah Longsor']; kata='titik kejadian';
 }else{none=true;c={};order=[];kata='';}
 var names=Object.keys(c).sort(function(a,b){
  var ia=order.findIndex(function(o){return o.toLowerCase()===a.toLowerCase();}),ib=order.findIndex(function(o){return o.toLowerCase()===b.toLowerCase();});
  return (ia<0?99:ia)-(ib<0?99:ib);});
 names.forEach(function(n){tot+=c[n];rows.push([n,c[n]]);});
 var parts=names.map(function(n){return flood?(c[n]+' area tingkat '+n.toLowerCase()):(c[n]+' '+n.toLowerCase());});
 var penjelasan='Terdapat <b>'+tot+'</b> '+kata+': '+parts.join(', ').replace(/, ([^,]*)$/,' dan $1')+'.';

 var st=document.createElement('style');
 st.textContent=
  '.rtg{border:1px solid #cfd4de;background:#fff;border-radius:6px;width:30px;height:28px;font-size:16px;line-height:1;cursor:pointer;color:#333;padding:0;flex:none}.rtg:hover{background:#eef1fb}'+
  '.legend .lh{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}.legend .lh h4{margin:0!important}.legend.tutup .lh{margin-bottom:0}'+
  '.legend.tutup .rtg,.rekap.tutup .rtg{background:#2f5bea;color:#fff;border-color:#2f5bea}'+
  '.legend .lp{margin:0 0 8px;font-size:12.5px;line-height:1.45;color:#444;max-width:230px}.legend .cnt{margin-left:auto;padding-left:14px;font-weight:600}'+
  '.legend .tot{border-top:1px solid #ddd;margin-top:8px!important;padding-top:6px;font-weight:600}.legend .tot b{margin-left:auto}'+
  '.rekap{background:rgba(255,255,255,.97);border-radius:8px;padding:12px 14px;box-shadow:0 1px 6px rgba(0,0,0,.3);font:12.5px Poppins,sans-serif;color:#222;width:262px;margin-top:8px!important}'+
  '.rekap .rh{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px}.rekap h4{margin:0;font-size:13.5px;font-weight:600}.rekap p{margin:0 0 8px;line-height:1.45;color:#444}'+
  '.rekap table{width:100%;border-collapse:collapse}.rekap th,.rekap td{padding:5px 6px;white-space:nowrap;border-bottom:1px solid #e3e6ee;text-align:left}'+
  '.rekap th{background:#f2f4f9;font-weight:600;font-size:12px}.rekap td:last-child,.rekap th:last-child{text-align:right}'+
  '.rekap .sw{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:7px;vertical-align:-1px;border:1px solid rgba(0,0,0,.35)}.rekap tfoot td{font-weight:600;background:#f7f8fb;border-bottom:0}'+
  '.rekap.tutup{width:auto;min-width:0}.rekap.tutup .rh{margin:0}'+
  '.rekap.tutup .rtg{width:36px;height:34px;font-size:18px;box-shadow:0 1px 5px rgba(0,0,0,.4);float:right}'+
  'html,body{overscroll-behavior:none}html{-webkit-text-size-adjust:100%;text-size-adjust:100%;-webkit-tap-highlight-color:transparent}.leaflet-container{touch-action:none}'+
  '@media(min-width:701px) and (max-width:900px) and (min-height:521px){.guide-wrap{margin-bottom:36px!important}.legend{margin-bottom:36px!important}}'+
  '@media(max-width:700px),(max-height:520px){.leaflet-control-attribution{font-size:9px!important;max-width:40vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.guide-wrap{display:block!important;margin:0 0 106px 8px!important}.guide{width:min(240px,calc(100vw - 130px))!important;max-height:42vh;max-height:42dvh;overflow:auto;-webkit-overflow-scrolling:touch;font-size:11.5px!important;padding:10px 12px!important}.guide h3{font-size:13px!important}'+
  '.legend{margin-bottom:34px!important}.legend h4{font-size:12.5px!important}.leaflet-bar a{width:40px!important;height:40px!important;line-height:40px!important}'+
  '.leaflet-popup-content{max-width:calc(100vw - 90px)!important}.legend{max-width:calc(100vw - 140px)!important;box-sizing:border-box}.legend .lh h4,.rekap h4{white-space:normal!important;line-height:1.25}.leaflet-popup-content img{max-width:100%!important;height:auto}.rekap{width:min(262px,calc(100vw - 100px))}}'+
  '@media(max-width:700px) and (max-height:700px){.guide{max-height:32vh!important;max-height:32dvh!important}.guide-wrap{margin-bottom:116px!important}}'+
  '@media(max-height:520px){.guide{max-height:34vh!important;max-height:34dvh!important}.bm-btn{width:54px!important;height:54px!important}.guide-wrap{margin-bottom:38px!important;margin-left:62px!important}.guide{max-height:30vh!important;max-height:30dvh!important;font-size:11px!important;padding:8px 10px!important}.guide h3{font-size:12px!important;margin:0 18px 3px 0!important}.guide p{margin:0 0 3px!important}.guide li{margin:1px 0!important}.legend{margin-bottom:34px!important}}';
  st.textContent+=
  ':root{--ctl:40px}'+
  '@media(max-width:700px){:root{--ctl:44px}}@media(max-height:520px){:root{--ctl:38px}}'+
  '.leaflet-touch .leaflet-bar,.leaflet-bar{border:0!important;box-shadow:none!important;background:transparent!important}'+
  '.leaflet-bar a,.leaflet-touch .leaflet-bar a{display:block;width:var(--ctl)!important;height:var(--ctl)!important;line-height:var(--ctl)!important;border:0!important;border-radius:6px!important;background:#fff!important;color:#2f5bea!important;font-size:22px!important;box-shadow:0 1px 4px rgba(0,0,0,.3);margin-bottom:2px}'+
  '.leaflet-bar a:last-child{margin-bottom:0}.leaflet-bar a.leaflet-disabled{color:#b9bfd0!important}'+
  '.info-box:not(.open){width:var(--ctl)!important;height:var(--ctl)!important;line-height:var(--ctl)!important;border:0!important;border-radius:6px!important;box-shadow:0 1px 4px rgba(0,0,0,.3);color:#2f5bea!important;font-size:18px!important;font-weight:700!important}'+
  '.guide-open{width:var(--ctl)!important;height:var(--ctl)!important;line-height:var(--ctl)!important;padding:0!important;border:0!important;border-radius:6px!important;box-shadow:0 1px 4px rgba(0,0,0,.3);color:#2f5bea!important;font-size:18px!important;font-weight:700!important}'+
  '.leaflet-touch .leaflet-control-layers.lc-collapsed,.leaflet-control-layers.lc-collapsed{width:var(--ctl)!important;height:var(--ctl)!important;border:0!important;border-radius:6px!important;box-shadow:0 1px 4px rgba(0,0,0,.3)!important;background:#fff!important}'+
  '.lc-collapsed .lc-toggle{width:var(--ctl)!important;height:var(--ctl)!important;border-radius:6px;background-size:22px 22px!important}'+
  '.rtg,.rekap.tutup .rtg,.legend .rtg{width:var(--ctl)!important;height:var(--ctl)!important;border-radius:6px!important;font-size:18px!important}'+
  '.rekap.tutup .rtg{box-shadow:0 1px 4px rgba(0,0,0,.3)}'+
  '.bm-btn{border-radius:6px!important;box-shadow:0 1px 4px rgba(0,0,0,.3)!important}'+
  '';
  st.textContent+=
  '';
 document.head.appendChild(st);

 function toggler(box,body,btn){
  btn.onclick=function(){var tutup=body.style.display!=='none';body.style.display=tutup?'none':'';btn.setAttribute('aria-expanded',tutup?'false':'true');box.classList.toggle('tutup',tutup);};
 }
 /* legenda: tambahkan tombol buka/tutup (simbol legenda tidak diubah). Mengembalikan {body,btn,lg} */
 function wrapLegend(){
  var lg=document.querySelector('.legend'); if(!lg)return null;
  var h4=lg.querySelector('h4'),kids=Array.prototype.slice.call(lg.children).filter(function(e){return e!==h4;});
  var head=document.createElement('div');head.className='lh';lg.insertBefore(head,h4);head.appendChild(h4);
  head.insertAdjacentHTML('beforeend','<button type="button" class="rtg" title="Buka / tutup legenda" aria-expanded="true">&#9776;</button>');
  var body=document.createElement('div');body.className='lb';lg.appendChild(body);
  kids.forEach(function(e){body.appendChild(e);});
  var btn=head.querySelector('.rtg');toggler(lg,body,btn);
  return {lg:lg,body:body,btn:btn};
 }
 var closers=[];
 if(pts){ /* titik: rekap digabung ke dalam legenda */
  var w=wrapLegend(); if(w){
   var p=document.createElement('p');p.className='lp';p.innerHTML=penjelasan;w.body.insertBefore(p,w.body.firstChild);
   var first=null;
   w.body.querySelectorAll('.row').forEach(function(r){
    var t=r.textContent.trim().toLowerCase(),key=Object.keys(c).filter(function(n){return n.toLowerCase()===t;})[0];
    if(key){r.insertAdjacentHTML('beforeend','<b class="cnt">'+c[key]+'</b>');first=r;}
   });
   if(first)first.insertAdjacentHTML('afterend','<div class="row tot"><span>Total</span><b>'+tot+'</b></div>');
   closers.push(w.btn);
  }
 }else if(none){ /* peta tanpa rekap: hanya legenda dengan tombol buka/tutup */
  var w3=wrapLegend(); if(w3)closers.push(w3.btn);
 }else{ /* banjir: rekap + legenda disatukan dalam satu kotak dengan tombol buka/tutup */
  var ctl=L.control({position:'bottomleft'});
  ctl.onAdd=function(){
   var d=L.DomUtil.create('div','rekap');
   d.innerHTML='<div class="rh"><h4>'+judul+'</h4><button type="button" class="rtg" title="Buka / tutup rekap" aria-expanded="true">&#9776;</button></div><div class="rb"><p>'+penjelasan+'</p><table><thead><tr><th>Kategori</th><th>'+kolom+'</th></tr></thead><tbody>'+
    rows.map(function(r){return '<tr><td><i class="sw" style="background:'+(W[r[0].toLowerCase()]||'#999')+'"></i>'+r[0]+'</td><td>'+r[1]+'</td></tr>';}).join('')+
    '</tbody><tfoot><tr><td>Total</td><td>'+tot+'</td></tr></tfoot></table></div>';
   toggler(d,d.querySelector('.rb'),d.querySelector('.rtg'));
   L.DomEvent.disableClickPropagation(d);L.DomEvent.disableScrollPropagation(d);return d;
  };
  ctl.addTo(map); closers.push(document.querySelector('.rekap .rtg'));
  /* baris keterangan legenda (sungai, kelurahan, administrasi) dipindah ke dalam rekap, legenda terpisah dihapus */
  var lg0=document.querySelector('.legend'),rb=document.querySelector('.rekap .rb');
  if(lg0&&rb){
   var hr=lg0.querySelector('hr'),ex=document.createElement('div');ex.className='lg-extra';
   if(hr){var n=hr;while(n){var nx=n.nextSibling;ex.appendChild(n);n=nx;}}
   rb.appendChild(ex);lg0.parentNode.removeChild(lg0);
  }
 }
 /* tampilan awal: rekap, legenda, dan menu layer tertutup; Panduan Penggunaan tetap terbuka */
 closers.forEach(function(b){if(b)b.click();});
 var lc=window.layerCtrl&&layerCtrl.getContainer&&layerCtrl.getContainer(); if(lc)lc.classList.add('lc-collapsed');
})();
