/* ------------------------------------------------------------------
 * gmaps.js - Tautan "Buka di Google Maps" untuk titik cuaca ekstrim
 *
 * Pin Google Maps memakai KOORDINAT TITIK ITU SENDIRI (bukan posisi klik
 * dan bukan pencarian nama), sehingga pin tepat sama dengan titik di peta.
 * ------------------------------------------------------------------ */
(function (global) {
    'use strict';

    function fmt(n) { return Number(n).toFixed(6); }     // 6 desimal = ~11 cm

    /* geometry: GeoJSON Point, koordinat [lng, lat] */
    function toPoint(geometry) {
        return {lng: geometry.coordinates[0], lat: geometry.coordinates[1]};
    }

    function mapsUrl(pt) {
        return 'https://www.google.com/maps/search/?api=1&query=' + fmt(pt.lat) + ',' + fmt(pt.lng);
    }
    function routeUrl(pt) {
        return 'https://www.google.com/maps/dir/?api=1&destination=' + fmt(pt.lat) + ',' + fmt(pt.lng) +
               '&travelmode=driving';
    }

    /* HTML tombol untuk dimasukkan ke popup */
    function buttonsHtml(geometry) {
        var pt = toPoint(geometry);
        return '<div class="gmaps-actions">' +
            '<a class="gmaps-btn" href="' + mapsUrl(pt) + '" target="_blank" rel="noopener noreferrer">' +
            '<i class="gmaps-ico">&#128205;</i>Buka di Google Maps</a>' +
            '<a class="gmaps-btn gmaps-btn-alt" href="' + routeUrl(pt) + '" target="_blank" rel="noopener noreferrer">' +
            '<i class="gmaps-ico">&#10148;</i>Rute ke Lokasi</a>' +
            '</div>';
    }

    global.GMapsLink = {toPoint: toPoint, mapsUrl: mapsUrl, routeUrl: routeUrl, buttonsHtml: buttonsHtml};
})(typeof window !== 'undefined' ? window : globalThis);
