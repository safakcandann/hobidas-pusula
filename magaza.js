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
    hpShopDirectory(map, shops);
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

const HP8_SHOPS=[["OLTACI MARKET", "Kemankeş Kara Mustafa Paşa, Necatibey Cd. 22/B, Karaköy, İstanbul", "https://www.oltacimarket.com/iletisim"], ["Esdeniz Olta Market", "Altayçeşme, İstiklal Cd. 46/B, Maltepe, İstanbul", "https://www.esdenizoltamarket.com/iletisim.aspx"], ["Tahtakale Murat Balık", "Sarıdemir, Kutucular Cd. 61–63, Eminönü, İstanbul", "https://www.muratbalik.com/iletisim"], ["Lider Surf Casting", "Kavaklı, Ürgüp Sk. 2, Beylikdüzü, İstanbul", "https://www.lideravmarket.com.tr/hakkimizda"], ["Kadir Olta Malzemeleri", "Selimpaşa, Silivri, İstanbul", "https://kadirolta.com.tr/"], ["Lambuka Fishing", "İsmetpaşa, İnönü Cd. 215/A, Çanakkale", "https://www.lambukafishing.com/hakkimizda"], ["Öz-Ser Av", "Camiikebir, Gazi Süleyman Paşa Cd. 71A, Gelibolu, Çanakkale", "https://www.ozserav.com/index.php?sayfa=iletisim"], ["Turanlar Outdoor", "Kadıköy, Turan Güneş Cd. 100, İzmit, Kocaeli", "https://www.turanlaroutdoor.com/"]];
function hpShopDirectory(map,old){if(document.getElementById('hp8shops'))return;const d=document.createElement('details');d.id='hp8shops';d.className='v4card';const summary=document.createElement('summary');summary.textContent='Olta mağazaları · '+(old.length+HP8_SHOPS.length)+' adres';const info=document.createElement('p');info.textContent='İlk 10 kayıt harita katmanında; yeni adresler işletme kaynaklıdır. Kesin koordinatı doğrulanmayan kayıtlar için yol tarifi açılır. Gitmeden önce mağazayı arayın.';const search=document.createElement('input');search.type='search';search.placeholder='Mağaza veya ilçe ara';search.setAttribute('aria-label','Mağaza ara');const list=document.createElement('div');list.className='hp8-shops-list';function render(){list.replaceChildren();const q=search.value.toLocaleLowerCase('tr');for(const [name,address,source] of [...old.map(([n,a,lat,lon,u])=>[n,a,u]),...HP8_SHOPS]){if(![name,address].join(' ').toLocaleLowerCase('tr').includes(q))continue;const row=document.createElement('article');row.className='hp8-shop';const b=document.createElement('b');b.textContent=name;const small=document.createElement('small');small.textContent=address;const a=document.createElement('a');a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(name+' '+address+' Türkiye');a.target='_blank';a.rel='noopener noreferrer';a.textContent='Haritada aç';row.append(b,small,a);if(source){const link=document.createElement('a');link.href=source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Kaynak';row.append(link)}list.append(row)}if(!list.children.length)list.textContent='Mağaza bulunamadı.';}search.oninput=render;d.append(summary,info,search,list);map.getContainer().parentElement.after(d);render()}
