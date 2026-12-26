/* ------------------------------------------------------------------
 * gmaps.js - Tautan "Buka di Google Maps" untuk area genangan banjir
 *
 * Titik pin dihitung dengan algoritma "pole of inaccessibility"
 * (titik di dalam poligon yang paling jauh dari tepi), sehingga pin
 * SELALU jatuh di dalam area genangan / di ruas jalan yang dimaksud.
 * Centroid biasa tidak dipakai karena pada poligon memanjang atau
 * berbentuk huruf L/C, centroid bisa jatuh di luar poligon.
 * ------------------------------------------------------------------ */
(function (global) {
    'use strict';

    /* jarak bertanda dari titik ke poligon (positif = di dalam) */
    function segDistSq(px, py, a, b) {
        var x = a[0], y = a[1], dx = b[0] - x, dy = b[1] - y;
        if (dx !== 0 || dy !== 0) {
            var t = ((px - x) * dx + (py - y) * dy) / (dx * dx + dy * dy);
            if (t > 1) { x = b[0]; y = b[1]; }
            else if (t > 0) { x += dx * t; y += dy * t; }
        }
        dx = px - x; dy = py - y;
        return dx * dx + dy * dy;
    }

    function pointToPolygonDist(x, y, polygon) {
        var inside = false, minDistSq = Infinity;
        for (var k = 0; k < polygon.length; k++) {
            var ring = polygon[k];
            for (var i = 0, len = ring.length, j = len - 1; i < len; j = i++) {
                var a = ring[i], b = ring[j];
                if ((a[1] > y) !== (b[1] > y) &&
                    (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0])) inside = !inside;
                minDistSq = Math.min(minDistSq, segDistSq(x, y, a, b));
            }
        }
        return (inside ? 1 : -1) * Math.sqrt(minDistSq);
    }

    function Cell(x, y, h, polygon) {
        this.x = x; this.y = y; this.h = h;
        this.d = pointToPolygonDist(x, y, polygon);
        this.max = this.d + this.h * Math.SQRT2;
    }

    function centroidCell(polygon) {
        var area = 0, x = 0, y = 0, ring = polygon[0];
        for (var i = 0, len = ring.length, j = len - 1; i < len; j = i++) {
            var a = ring[i], b = ring[j], f = a[0] * b[1] - b[0] * a[1];
            x += (a[0] + b[0]) * f;
            y += (a[1] + b[1]) * f;
            area += f * 3;
        }
        if (area === 0) return new Cell(ring[0][0], ring[0][1], 0, polygon);
        return new Cell(x / area, y / area, 0, polygon);
    }

    /* polygon: [outerRing, hole1, ...] dengan koordinat [lng, lat] */
    function polylabel(polygon, precision) {
        precision = precision || 1e-7;
        var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        polygon[0].forEach(function (p) {
            if (p[0] < minX) minX = p[0];
            if (p[1] < minY) minY = p[1];
            if (p[0] > maxX) maxX = p[0];
            if (p[1] > maxY) maxY = p[1];
        });
        var width = maxX - minX, height = maxY - minY;
        var cellSize = Math.min(width, height), h = cellSize / 2;
        if (cellSize === 0) return {x: minX, y: minY, d: 0};

        var queue = [];
        for (var x = minX; x < maxX; x += cellSize) {
            for (var y = minY; y < maxY; y += cellSize) {
                queue.push(new Cell(x + h, y + h, h, polygon));
            }
        }
        var best = centroidCell(polygon);
        var bbox = new Cell(minX + width / 2, minY + height / 2, 0, polygon);
        if (bbox.d > best.d) best = bbox;

        while (queue.length) {
            var mi = 0;                                   // ambil sel dengan potensi terbesar
            for (var q = 1; q < queue.length; q++) if (queue[q].max > queue[mi].max) mi = q;
            var cell = queue.splice(mi, 1)[0];
            if (cell.d > best.d) best = cell;
            if (cell.max - best.d <= precision) continue;
            h = cell.h / 2;
            queue.push(new Cell(cell.x - h, cell.y - h, h, polygon));
            queue.push(new Cell(cell.x + h, cell.y - h, h, polygon));
            queue.push(new Cell(cell.x - h, cell.y + h, h, polygon));
            queue.push(new Cell(cell.x + h, cell.y + h, h, polygon));
        }
        return best;
    }

    function ringArea(ring) {
        var a = 0;
        for (var i = 0, len = ring.length, j = len - 1; i < len; j = i++) {
            a += ring[i][0] * ring[j][1] - ring[j][0] * ring[i][1];
        }
        return Math.abs(a / 2);
    }

    /* Titik terbaik di dalam geometri Polygon / MultiPolygon -> {lat, lng} */
    function interiorPoint(geometry) {
        var polys = geometry.type === 'MultiPolygon' ? geometry.coordinates : [geometry.coordinates];
        var biggest = polys[0], bigArea = -1;
        polys.forEach(function (poly) {          // pakai bagian poligon terluas
            var a = ringArea(poly[0]);
            if (a > bigArea) { bigArea = a; biggest = poly; }
        });
        var c = polylabel(biggest, 1e-7);        // presisi ~1 cm
        return {lat: c.y, lng: c.x};
    }

    function fmt(n) { return n.toFixed(6); }

    function clean(v) {
        return (v === null || v === undefined) ? '' : String(v).replace(/\s+/g, ' ').trim();
    }

    /* Teks pencarian: nama jalan + kelurahan + kecamatan + kota */
    function streetQuery(props) {
        // buang keterangan dalam kurung, mis. "(Samping Carefour)", agar yang dicari jalannya, bukan tempat itu
        var parts = [clean(String(props['Jalan'] == null ? '' : props['Jalan']).replace(/\([^)]*\)/g, ' '))];
        if (clean(props['Kelurahan'])) parts.push('Kelurahan ' + clean(props['Kelurahan']));
        if (clean(props['Kecamatan'])) parts.push('Kecamatan ' + clean(props['Kecamatan']));
        parts.push('Kota Malang');
        return parts.filter(Boolean).join(', ');
    }

    /* Cari NAMA JALAN di Google Maps. "@lat,lng,zoom" membuat Google mencari
       di sekitar area genangan, jadi yang dipilih adalah ruas jalan yang
       benar, bukan jalan bernama sama di bagian kota lain. */
    function streetUrl(props, pt) {
        return 'https://www.google.com/maps/search/' + encodeURIComponent(streetQuery(props)) +
               '/@' + fmt(pt.lat) + ',' + fmt(pt.lng) + ',18z';
    }
    function routeUrl(pt) {
        return 'https://www.google.com/maps/dir/?api=1&destination=' + fmt(pt.lat) + ',' + fmt(pt.lng) +
               '&travelmode=driving';
    }

    /* HTML tombol untuk dimasukkan ke popup */
    function buttonsHtml(geometry, props) {
        var pt = interiorPoint(geometry);
        var main = clean(props && props['Jalan'])
            ? streetUrl(props, pt)
            : 'https://www.google.com/maps/search/?api=1&query=' + fmt(pt.lat) + ',' + fmt(pt.lng);
        return '<div class="gmaps-actions">' +
            '<a class="gmaps-btn" href="' + main + '" target="_blank" rel="noopener noreferrer">' +
            '<i class="gmaps-ico">&#128205;</i>Buka di Google Maps</a>' +
            '<a class="gmaps-btn gmaps-btn-alt" href="' + routeUrl(pt) + '" target="_blank" rel="noopener noreferrer">' +
            '<i class="gmaps-ico">&#10148;</i>Rute ke Lokasi</a>' +
            '</div>';
    }

    global.GMapsLink = {
        interiorPoint: interiorPoint,
        streetUrl: streetUrl,
        streetQuery: streetQuery,
        routeUrl: routeUrl,
        buttonsHtml: buttonsHtml,
        pointToPolygonDist: pointToPolygonDist
    };
})(typeof window !== 'undefined' ? window : globalThis);
