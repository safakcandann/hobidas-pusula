function addFishingShops(map) {
    const shops = [
        ['Cengiz Balıkçılık', 'Doğancılar Cad. 5/A, Üsküdar', 41.025044, 29.013877, 'https://yandex.com.tr/maps/org/cengiz_balikcilik/1011511990/'],
        ['Spot Balık Karaköy', 'Halil Paşa Sok., Ömer Abed Hanı 2/16, Beyoğlu', 41.022091, 28.976202, 'https://yandex.com.tr/maps/org/spot_balikcilik/1117113220/'],
        ['Aykan Marin', 'Kavaklı Mah., İbrahim Müteferrika Cad. 22, Beylikdüzü', 40.980911, 28.659536, 'https://yandex.com.tr/maps/org/aykan_marin_tekne_balik_ve_kamp_malzemeleri/106528368295/'],
        ['Yerli Av Malzemeleri', 'Üniversite Mah., Demet Sk. 16/B, Avcılar', 40.9965282, 28.7085135],
        ['Hobby Balıkçılık', 'Sarıdemir Mah., Ragıp Gümüşpala Cad. 31/E, Fatih', 41.0126448, 28.975021],
        ['Olta Sepeti', 'Kordonboyu Mah., Akdeniz Cad. 11/A, Kartal', 40.8961737, 29.1688542],
        ['Zanat Fishing', 'Fevzi Çakmak Mah., Selanik Sk. 25/C, Pendik', 40.8879169, 29.2605887],
        ['Sandal Balık Av', 'Ardıçlı Mah., Ispartakule Cad. 3, Esenyurt', 41.0426689, 28.6768543],
        ['Burak Fishing', 'Merkez Mah., Saray Arkası Sk. 9/A, Sarıyer', 41.169008, 29.058685, 'https://yandex.com.tr/maps/org/192216196442/'],
        ['Barbaros Balıkçılık', 'Beylerbeyi Mah., Beylerbeyi Çamlıca Cad. 11/A, Üsküdar', 41.044382, 29.046153, 'https://yandex.com.tr/maps/org/barbaros_balikcilik/188135749401/']
    ];
    const layer = L.layerGroup();
    const icon = L.divIcon({
        className: 'hp-shop-pin',
        html: '<span aria-hidden="true">▤</span>',
        iconSize: [28, 28], iconAnchor: [14, 14]
    });
    for (const [name, address, lat, lon, url] of shops) {
        const marker = L.marker([lat, lon], { icon, title: name, alt: name });
        const near = SPOTS_DB.map(spot => ({
            name: spot.name, distance: haversineKm(lat, lon, spot.lat, spot.lon)
        })).sort((a, b) => a.distance - b.distance)[0];
        const route = url || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(name + ' ' + address + ' İstanbul');
        const nearby = near ? '<p>En yakın mera: ' + escapeHtml(near.name) + ' · ' + near.distance.toLocaleString('tr-TR', {maximumFractionDigits:1}) + ' km (kuş uçuşu)</p>' : '';
        marker.bindPopup('<strong>' + name + '</strong><p>' + address + '</p>' + nearby + '<a href="' + route + '" target="_blank" rel="noopener">Mağazayı haritada aç ↗</a>');
        marker.addTo(layer);
    }
    L.control.layers(null, { 'Olta mağazaları': layer }, {collapsed: false, position: 'topright'}).addTo(map);
}
