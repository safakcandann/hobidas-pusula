function addFishingShops(map) {
    const shops = [
        ['Cengiz Balıkçılık', 'Doğancılar Cad. 5/A, Üsküdar', 41.025044, 29.013877, 'https://yandex.com.tr/maps/org/cengiz_balikcilik/1011511990/'],
        ['Spot Balık Karaköy', 'Halil Paşa Sok., Ömer Abed Hanı 2/16, Beyoğlu', 41.022091, 28.976202, 'https://yandex.com.tr/maps/org/spot_balikcilik/1117113220/'],
        ['Aykan Marin', 'Kavaklı Mah., İbrahim Müteferrika Cad. 22, Beylikdüzü', 40.980911, 28.659536, 'https://yandex.com.tr/maps/org/aykan_marin_tekne_balik_ve_kamp_malzemeleri/106528368295/']
    ];
    const layer = L.layerGroup();
    const icon = L.divIcon({
        className: 'hp-shop-pin',
        html: '<span aria-hidden="true">▤</span>',
        iconSize: [28, 28], iconAnchor: [14, 14]
    });
    for (const [name, address, lat, lon, url] of shops) {
        const marker = L.marker([lat, lon], { icon, title: name, alt: name });
        marker.bindPopup('<strong>' + name + '</strong><p>' + address + '</p><a href="' + url + '" target="_blank" rel="noopener">Mağazayı haritada aç ↗</a>');
        marker.addTo(layer);
    }
    L.control.layers(null, { 'Olta mağazaları': layer }, {collapsed: false, position: 'topright'}).addTo(map);
}
