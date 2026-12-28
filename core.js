
        /* ------------------------------------------------------------------
           1. SABİT VERİTABANI (MERALAR & HIZLI SEMT KONUMLARI)
        ------------------------------------------------------------------ */
        const JOURNAL_STORAGE_KEY = 'hobidas_pusula_journal_v1';

        const SPOTS_DB = [
            {
                id: 'kuleli',
                name: 'Kuleli Sahili',
                region: 'BOGAZ',
                regionLabel: 'Boğaz (Anadolu)',
                lat: 41.0736,
                lon: 29.0522,
                bottom: 'Kayalık, Kırma Taş & Derin Kanal',
                current: 'Sert Boğaz Akıntısı',
                currentLevel: 3,
                sheltered: 'Poyraz & Gündoğusu',
                desc: 'Gece ve sabaha karşı anafor yapan kıyı kuytularında LRF ile iri istavrit ve eşkina; açık kanal hattında ise surf ve spin ile çinekop/sarıkanat verir.',
                speciesBonus: { istavrit: 18, eskina: 15, cinekop: 17, iskorpit: 13, levrek: 8, mirmir: 6 }
            },
            {
                id: 'uskudar_semsipasa',
                name: 'Üsküdar Şemsipaşa (Kuşkonmaz)',
                region: 'BOGAZ',
                regionLabel: 'Boğaz (Anadolu)',
                lat: 41.0259,
                lon: 29.0094,
                bottom: 'Derin Kanal & Taş Tahkimat',
                current: 'Çok Sert Akıntı',
                currentLevel: 3,
                sheltered: 'Gündoğusu & Keşişleme',
                desc: 'Boğaz suyunun en hızlı aktığı burunlardan biridir. Gündüz açıkta surf çapari ve kurşun arkası; gece ışık sınırlarında LRF istavrit avı yapılır.',
                speciesBonus: { istavrit: 19, cinekop: 18, eskina: 11, iskorpit: 12, levrek: 7, mirmir: 5 }
            },
            {
                id: 'buyukcekmece_albatros',
                name: 'Büyükçekmece Albatros & Kordon',
                region: 'AVRUPA',
                regionLabel: 'Avrupa (Marmara)',
                lat: 41.0135,
                lon: 28.5795,
                bottom: 'Kumluk, Kırma Taş & Mendirek',
                current: 'Hafif Kıyı Akıntısı',
                currentLevel: 1,
                sheltered: 'Yıldız & Poyraz',
                desc: 'Kuzeyli rüzgarlara kapalı koy yapısı sayesinde LRF ile mırmır, istavrit, eşkina ve taş balıkları için çok konforlu sığ/orta derinlikli meradır.',
                speciesBonus: { istavrit: 15, mirmir: 18, eskina: 15, levrek: 14, iskorpit: 13, cinekop: 11 }
            },
            {
                id: 'mimarsinan_bababurnu',
                name: 'Mimarsinan & Baba Burnu',
                region: 'AVRUPA',
                regionLabel: 'Avrupa (Marmara)',
                lat: 40.9968,
                lon: 28.5456,
                bottom: 'Kayalık Burun & Yosunlu Taş',
                current: 'Orta Burun Akıntısı',
                currentLevel: 2,
                sheltered: 'Karayel & Yıldız',
                desc: 'Kayalık taş yapısı nedeniyle gece LRF ile eşkina ve karagöz, sabah suyunda ise kıyılayan levrek ve çinekop potansiyeli yüksektir.',
                speciesBonus: { eskina: 18, levrek: 16, istavrit: 14, mirmir: 14, cinekop: 13, iskorpit: 15 }
            },
            {
                id: 'gurpinar_sahil',
                name: 'Gürpınar Sahili & Balıkçı Barınağı',
                region: 'AVRUPA',
                regionLabel: 'Avrupa (Marmara)',
                lat: 40.9854,
                lon: 28.6152,
                bottom: 'Kumluk & Mendirek Kayalığı',
                current: 'Hafif - Orta Akıntı',
                currentLevel: 1,
                sheltered: 'Poyraz',
                desc: 'Mendirek taşlarında gece LRF ile eşkina, iskorpit ve iri istavrit; kumsal geçişlerinde ise mırmır ve yemli çinekop avı oldukça verimlidir.',
                speciesBonus: { istavrit: 16, eskina: 17, mirmir: 16, cinekop: 13, levrek: 13, iskorpit: 15 }
            },
            {
                id: 'avcilar_ambarli',
                name: 'Avcılar Sahili & Kayalıklar',
                region: 'AVRUPA',
                regionLabel: 'Avrupa (Marmara)',
                lat: 40.9752,
                lon: 28.7175,
                bottom: 'Tahkimat Kayalık & Kum Geçişi',
                current: 'Hafif Kıyı Akıntısı',
                currentLevel: 1,
                sheltered: 'Yıldız & Poyraz',
                desc: 'Sokak aydınlatmalarının suya vurduğu kıyı şeridinde gece LRF silikonlarıyla istavrit ve eşkina; spin ile akşam suyunda dişli yoklaması yapılır.',
                speciesBonus: { istavrit: 16, eskina: 16, iskorpit: 15, mirmir: 14, cinekop: 12, levrek: 11 }
            },
            {
                id: 'yesilkoy_kayaliklar',
                name: 'Yeşilköy & Bakırköy Kayalıkları',
                region: 'AVRUPA',
                regionLabel: 'Avrupa (Marmara)',
                lat: 40.9575,
                lon: 28.8224,
                bottom: 'Sığ Kırma Taş & Kumluk',
                current: 'Hafif - Orta Akıntı',
                currentLevel: 1,
                sheltered: 'Yıldız & Karayel',
                desc: 'LRF ve hafif spin avcılarının gözde taşlık merasıdır. Teke/karides taklitleri ve glow wormlarla eşkina, mırmır, karagöz ve istavrit avlanır.',
                speciesBonus: { eskina: 17, mirmir: 16, istavrit: 15, levrek: 13, cinekop: 13, iskorpit: 14 }
            },
            {
                id: 'sarayburnu',
                name: 'Sarayburnu Sahili',
                region: 'BOGAZ',
                regionLabel: 'Boğaz Girişi (Avrupa)',
                lat: 41.0165,
                lon: 28.9855,
                bottom: 'Derin Taşlık & Boğaz Eşiği',
                current: 'Çok Sert Burun Akıntısı',
                currentLevel: 3,
                sheltered: 'Karayel & Günbatısı',
                desc: 'Marmara ile Boğaz suyunun çarpıştığı ana göç kapısıdır. Ağır surf ve spin takımlarla iri istavrit, sarıkanat ve lüfer verir; kuytularda ağır jighead çalışır.',
                speciesBonus: { cinekop: 19, istavrit: 18, eskina: 12, iskorpit: 12, levrek: 10, mirmir: 6 }
            },
            {
                id: 'galata_halic',
                name: 'Galata & Karaköy Rıhtımı',
                region: 'BOGAZ',
                regionLabel: 'Haliç Girişi (Avrupa)',
                lat: 41.0222,
                lon: 28.9735,
                bottom: 'Derin Çamur/Taş & Işıklı Rıhtım',
                current: 'Hafif - Orta Dip Akıntısı',
                currentLevel: 1,
                sheltered: 'Poyraz & Karayel',
                desc: 'Kışın soğuk suda bile balığın terk etmediği korunaklı ve ışıklı meradır. Gece LRF glow silikon ve ince çapariyle istavrit ve çinekop yapar.',
                speciesBonus: { istavrit: 19, cinekop: 16, eskina: 11, iskorpit: 13, mirmir: 9, levrek: 9 }
            },
            {
                id: 'cubuklu_beykoz',
                name: 'Çubuklu & Beykoz Sahili',
                region: 'BOGAZ',
                regionLabel: 'Boğaz (Anadolu)',
                lat: 41.1082,
                lon: 29.0804,
                bottom: 'Derin Kanal & Kıyı Taşlığı',
                current: 'Orta - Sert Akıntı',
                currentLevel: 2,
                sheltered: 'Poyraz & Gündoğusu',
                desc: 'Karadeniz girişinden inen balık sürülerinin ilk dinlendiği koy ve burun hattıdır. Sabah suyunda istavrit ve çinekop verimi çok yüksektir.',
                speciesBonus: { istavrit: 18, cinekop: 18, eskina: 14, iskorpit: 13, levrek: 10, mirmir: 6 }
            },
            {
                id: 'moda_kadikoy',
                name: 'Kadıköy Moda & Fenerbahçe Kayalıkları',
                region: 'ANADOLU',
                regionLabel: 'Anadolu (Marmara)',
                lat: 40.9793,
                lon: 29.0235,
                bottom: 'Sığ Kayalık & Midyelik Taş',
                current: 'Hafif Kıyı Akıntısı',
                currentLevel: 1,
                sheltered: 'Poyraz & Yıldız',
                desc: 'Tam bir LRF cennetidir. 1.5 - 2.5 gr jighead ve kokulu silikonlarla gece eşkina, iskorpit, istavrit; maket yemlerle sığ suda taş balıkları verir.',
                speciesBonus: { eskina: 18, istavrit: 16, iskorpit: 17, mirmir: 13, cinekop: 12, levrek: 12 }
            },
            {
                id: 'pendik_tuzla',
                name: 'Pendik & Tuzla Marina Kayalıkları',
                region: 'ANADOLU',
                regionLabel: 'Anadolu (Marmara)',
                lat: 40.8732,
                lon: 29.2314,
                bottom: 'Mendirek Taşı, Kum & Erişte',
                current: 'Durgun - Hafif Akıntı',
                currentLevel: 1,
                sheltered: 'Yıldız & Poyraz',
                desc: 'Durgun ve berrak suyunda LRF ile ince takım istavrit, eşkina, mırmır ve ispari/karagöz avları dört mevsim keyifli sonuç verir.',
                speciesBonus: { istavrit: 16, eskina: 16, mirmir: 17, iskorpit: 15, levrek: 13, cinekop: 11 }
            },
{"id": "kumburgaz", "name": "Kumburgaz Sahili", "region": "AVRUPA", "regionLabel": "Avrupa (Marmara)", "lat": 41.03, "lon": 28.4528, "bottom": "Kumsal; derinlik doğrulanmadı", "current": "Yerel akıntı ölçülmedi", "currentLevel": 1, "sheltered": "Kuzeyli rüzgârlar (yaklaşık)", "desc": "Kıyıdan LRF ve surf için keşif noktası. İstavrit, levrek ve mırmır olası hedefler; plaj yasaklarını ve dalgayı kontrol et.", "speciesBonus": {}},
{"id": "terkos", "name": "Terkos (Durusu) Gölü", "region": "TATLI", "regionLabel": "Tatlı su • izin kontrolü gerekli", "lat": 41.32, "lon": 28.65, "bottom": "Kıyı ve dip yapısı doğrulanmadı", "current": "Akıntı ölçülmedi", "currentLevel": 1, "sheltered": "Doğrulanmadı", "desc": "Yaklaşık göl konumu; av izni, erişim ve tür varlığı doğrulanmadı. Yetkili kurumdan kontrol etmeden avlanma.", "speciesBonus": {}, "fresh": true},
{"id": "sazlibosna", "name": "Sazlıbosna Baraj Gölü", "region": "TATLI", "regionLabel": "Tatlı su • izin kontrolü gerekli", "lat": 41.12, "lon": 28.7, "bottom": "Kıyı ve dip yapısı doğrulanmadı", "current": "Akıntı ölçülmedi", "currentLevel": 1, "sheltered": "Doğrulanmadı", "desc": "Yaklaşık göl konumu; av izni, erişim ve tür varlığı doğrulanmadı. Yetkili kurumdan kontrol etmeden avlanma.", "speciesBonus": {}, "fresh": true},
{"id": "omerli", "name": "Ömerli Baraj Gölü", "region": "TATLI", "regionLabel": "Tatlı su • izin kontrolü gerekli", "lat": 41.08, "lon": 29.36, "bottom": "Kıyı ve dip yapısı doğrulanmadı", "current": "Akıntı ölçülmedi", "currentLevel": 1, "sheltered": "Doğrulanmadı", "desc": "Yaklaşık göl konumu; av izni, erişim ve tür varlığı doğrulanmadı. Yetkili kurumdan kontrol etmeden avlanma.", "speciesBonus": {}, "fresh": true}
        ,
{"id":"hp6_silivri","name":"Silivri kıyısı","region":"AVRUPA","regionLabel":"İstanbul Avrupa · Deniz","lat":41.073,"lon":28.244,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_marmaraereglisi","name":"Marmaraereğlisi kıyısı","region":"TEKIRDAG","regionLabel":"Tekirdağ / batı Marmara · Deniz","lat":40.967,"lon":27.955,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_tekirdag","name":"Tekirdağ merkez sahili","region":"TEKIRDAG","regionLabel":"Tekirdağ / batı Marmara · Deniz","lat":40.977,"lon":27.515,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_sarkoy","name":"Şarköy kıyısı","region":"TEKIRDAG","regionLabel":"Tekirdağ / batı Marmara · Deniz","lat":40.613,"lon":27.119,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_murefte","name":"Mürefte kıyısı","region":"TEKIRDAG","regionLabel":"Tekirdağ / batı Marmara · Deniz","lat":40.666,"lon":27.238,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_yalova","name":"Yalova merkez kıyısı","region":"YALOVA","regionLabel":"Yalova · Deniz","lat":40.658,"lon":29.266,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_cinarcik","name":"Çınarcık kıyısı","region":"YALOVA","regionLabel":"Yalova · Deniz","lat":40.646,"lon":29.125,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_armutlu","name":"Armutlu kıyısı","region":"YALOVA","regionLabel":"Yalova · Deniz","lat":40.519,"lon":28.826,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_mudanya","name":"Mudanya kıyısı","region":"BURSA","regionLabel":"Bursa · Deniz","lat":40.377,"lon":28.885,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_tirilye","name":"Tirilye kıyısı","region":"BURSA","regionLabel":"Bursa · Deniz","lat":40.391,"lon":28.798,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_gemlik","name":"Gemlik Körfezi kıyısı","region":"BURSA","regionLabel":"Bursa · Deniz","lat":40.431,"lon":29.149,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_kursunlu","name":"Kurşunlu kıyısı","region":"BURSA","regionLabel":"Bursa · Deniz","lat":40.368,"lon":29.095,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_bandirma","name":"Bandırma kıyısı","region":"BALIKESIR","regionLabel":"Balıkesir · Deniz","lat":40.358,"lon":27.974,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_erdek","name":"Erdek kıyısı","region":"BALIKESIR","regionLabel":"Balıkesir · Deniz","lat":40.397,"lon":27.791,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_ocaklar","name":"Ocaklar kıyısı","region":"BALIKESIR","regionLabel":"Balıkesir · Deniz","lat":40.458,"lon":27.755,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_avsa","name":"Avşa Adası kıyısı","region":"BALIKESIR","regionLabel":"Balıkesir · Deniz","lat":40.51,"lon":27.489,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_marmaraadasi","name":"Marmara Adası kıyısı","region":"BALIKESIR","regionLabel":"Balıkesir · Deniz","lat":40.584,"lon":27.557,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_gelibolu","name":"Gelibolu kıyısı","region":"CANAKKALE","regionLabel":"Çanakkale · Deniz","lat":40.409,"lon":26.674,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_lapseki","name":"Lapseki kıyısı","region":"CANAKKALE","regionLabel":"Çanakkale · Deniz","lat":40.345,"lon":26.686,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_canakkale","name":"Çanakkale merkez kıyısı","region":"CANAKKALE","regionLabel":"Çanakkale · Deniz","lat":40.151,"lon":26.403,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_eceabat","name":"Eceabat kıyısı","region":"CANAKKALE","regionLabel":"Çanakkale · Deniz","lat":40.185,"lon":26.359,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_darica","name":"Darıca kıyısı","region":"KOCAELI","regionLabel":"Kocaeli · Deniz","lat":40.757,"lon":29.385,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_eskihisar","name":"Eskihisar kıyısı","region":"KOCAELI","regionLabel":"Kocaeli · Deniz","lat":40.768,"lon":29.429,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_degirmendere","name":"Değirmendere kıyısı","region":"KOCAELI","regionLabel":"Kocaeli · Deniz","lat":40.725,"lon":29.78,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_karamursel","name":"Karamürsel kıyısı","region":"KOCAELI","regionLabel":"Kocaeli · Deniz","lat":40.695,"lon":29.617,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_izmit","name":"İzmit Körfezi kıyısı","region":"KOCAELI","regionLabel":"Kocaeli · Deniz","lat":40.756,"lon":29.925,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_karasu","name":"Karasu sahili","region":"SAKARYA","regionLabel":"Sakarya · Deniz","lat":41.108,"lon":30.691,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_kocaali","name":"Kocaali sahili","region":"SAKARYA","regionLabel":"Sakarya · Deniz","lat":41.073,"lon":30.853,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_karaburun","name":"Karaburun kıyısı","region":"AVRUPA","regionLabel":"İstanbul Avrupa · Deniz","lat":41.349,"lon":28.692,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_sile","name":"Şile kıyısı","region":"ANADOLU","regionLabel":"İstanbul Anadolu · Deniz","lat":41.177,"lon":29.61,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":false,"discovery":true},{"id":"hp6_sapanca","name":"Sapanca Gölü (bölge)","region":"SAKARYA","regionLabel":"Sakarya · Tatlı su","lat":40.701,"lon":30.271,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":true,"discovery":true},{"id":"hp6_sakaryanehri","name":"Sakarya Nehri Karasu (bölge)","region":"SAKARYA","regionLabel":"Sakarya · Tatlı su","lat":41.075,"lon":30.65,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":true,"discovery":true},{"id":"hp6_poyrazlargolu","name":"Poyrazlar Gölü (bölge)","region":"SAKARYA","regionLabel":"Sakarya · Tatlı su","lat":40.849,"lon":30.457,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":true,"discovery":true},{"id":"hp6_buyukakgol","name":"Büyük Akgöl (bölge)","region":"SAKARYA","regionLabel":"Sakarya · Tatlı su","lat":40.97,"lon":30.62,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":true,"discovery":true},{"id":"hp6_iznik","name":"İznik Gölü (bölge)","region":"BURSA","regionLabel":"Bursa · Tatlı su","lat":40.439,"lon":29.54,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":true,"discovery":true},{"id":"hp6_ulubat","name":"Uluabat Gölü (bölge)","region":"BURSA","regionLabel":"Bursa · Tatlı su","lat":40.164,"lon":28.645,"bottom":"Dip ve erişim doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","desc":"Yaklaşık keşif bölgesi; kesin av noktası değildir. Erişim, özel mülk, av izni, koruma ve güncel yasakları kontrol et. Tür varlığı doğrulanmadı.","speciesBonus":{},"fresh":true,"discovery":true}];

        // Mapcarta / OpenStreetMap • bölge ve kıyı referansları
        Object.assign(SPOTS_DB.find(s=>s.id==='kumburgaz'),{lat:41.03262,lon:28.44627,source95:'https://mapcarta.com/W662489759',zone95:'Kumburgaz Plajı çevresi'});
        SPOTS_DB.push(...[{"id":"hp95_1","name":"Florya Güneş · Plaj çevresi","lat":40.97194,"lon":28.78623,"region":"AVRUPA","regionLabel":"Marmara · Plaj çevresi","fresh":false,"discovery":true,"source95":"https://mapcarta.com/W219018322","zone95":"Plaj çevresi","bottom":"Plaj; dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Plaj çevresi · Marmara. Yüzme alanlarını ve mevsimsel kısıtları kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_2","name":"Caddebostan · Plaj çevresi","lat":40.96397,"lon":29.05769,"region":"ANADOLU","regionLabel":"Marmara · Plaj çevresi","fresh":false,"discovery":true,"source95":"https://mapcarta.com/W239932367","zone95":"Plaj çevresi","bottom":"Plaj; dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Plaj çevresi · Marmara. Yüzme alanlarını ve mevsimsel kısıtları kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_3","name":"Menekşe Sahil Parkı çevresi · Kıyı referansı","lat":40.98048,"lon":28.76146,"region":"AVRUPA","regionLabel":"Marmara · Kıyı referansı","fresh":false,"discovery":true,"source95":"https://mapcarta.com/W1015679683","zone95":"Kıyı referansı","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Kıyı referansı · Marmara. Kıyı erişimini ve yerel kısıtları kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_5","name":"Kilyos · Yaklaşık bölge","lat":41.24534,"lon":29.0371,"region":"ANADOLU","regionLabel":"Karadeniz · Yaklaşık bölge","fresh":false,"discovery":true,"source95":"https://mapcarta.com/13830178","zone95":"Yaklaşık bölge","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Yaklaşık bölge · Karadeniz. Açık kıyıda dalga ve dönüş yolunu kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_6","name":"Kısırkaya · Plaj çevresi","lat":41.25393,"lon":28.97038,"region":"AVRUPA","regionLabel":"Karadeniz · Plaj çevresi","fresh":false,"discovery":true,"source95":"https://mapcarta.com/de/W857927751","zone95":"Plaj çevresi","bottom":"Plaj; dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Plaj çevresi · Karadeniz. Yüzme alanlarını ve mevsimsel kısıtları kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_7","name":"Ahırkapı Feneri çevresi · Kıyı referansı","lat":41.00631,"lon":28.98546,"region":"AVRUPA","regionLabel":"Marmara · Kıyı referansı","fresh":false,"discovery":true,"source95":"https://mapcarta.com/36590592","zone95":"Kıyı referansı","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Kıyı referansı · Marmara. Kıyı erişimini ve yerel kısıtları kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_8","name":"Bebek Parkı çevresi · Kıyı referansı","lat":41.07591,"lon":29.04379,"region":"BOGAZ","regionLabel":"Boğaz · Kıyı referansı","fresh":false,"discovery":true,"source95":"https://mapcarta.com/W41724831","zone95":"Kıyı referansı","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Kıyı referansı · Boğaz. Vapur hatlarını ve değişken akıntıyı dikkate al. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_9","name":"Emirgan · Kıyı referansı","lat":41.10305,"lon":29.05609,"region":"BOGAZ","regionLabel":"Boğaz · Kıyı referansı","fresh":false,"discovery":true,"source95":"https://mapcarta.com/W692626936","zone95":"Kıyı referansı","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Kıyı referansı · Boğaz. Vapur hatlarını ve değişken akıntıyı dikkate al. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_10","name":"Arnavutköy · Yaklaşık bölge","lat":41.06723,"lon":29.04325,"region":"BOGAZ","regionLabel":"Boğaz · Yaklaşık bölge","fresh":false,"discovery":true,"source95":"https://mapcarta.com/13849416","zone95":"Yaklaşık bölge","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Yaklaşık bölge · Boğaz. Vapur hatlarını ve değişken akıntıyı dikkate al. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_12","name":"Sarıyer · Yaklaşık bölge","lat":41.16858,"lon":29.05726,"region":"BOGAZ","regionLabel":"Boğaz · Yaklaşık bölge","fresh":false,"discovery":true,"source95":"https://mapcarta.com/13825690","zone95":"Yaklaşık bölge","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Yaklaşık bölge · Boğaz. Vapur hatlarını ve değişken akıntıyı dikkate al. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_13","name":"Paşabahçe · Kıyı referansı","lat":41.11668,"lon":29.09325,"region":"BOGAZ","regionLabel":"Boğaz · Kıyı referansı","fresh":false,"discovery":true,"source95":"https://mapcarta.com/W525436007","zone95":"Kıyı referansı","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Kıyı referansı · Boğaz. Vapur hatlarını ve değişken akıntıyı dikkate al. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_14","name":"Kuzguncuk · Yaklaşık bölge","lat":41.03216,"lon":29.03603,"region":"BOGAZ","regionLabel":"Boğaz · Yaklaşık bölge","fresh":false,"discovery":true,"source95":"https://mapcarta.com/13829540","zone95":"Yaklaşık bölge","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Yaklaşık bölge · Boğaz. Vapur hatlarını ve değişken akıntıyı dikkate al. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_15","name":"Tarabya · Yaklaşık bölge","lat":41.13857,"lon":29.05304,"region":"BOGAZ","regionLabel":"Boğaz · Yaklaşık bölge","fresh":false,"discovery":true,"source95":"https://mapcarta.com/13823898","zone95":"Yaklaşık bölge","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Yaklaşık bölge · Boğaz. Vapur hatlarını ve değişken akıntıyı dikkate al. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_18","name":"Kerpe · Plaj çevresi","lat":41.15615,"lon":30.19657,"region":"ANADOLU","regionLabel":"Karadeniz · Plaj çevresi","fresh":false,"discovery":true,"source95":"https://mapcarta.com/W365551686","zone95":"Plaj çevresi","bottom":"Plaj; dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Plaj çevresi · Karadeniz. Yüzme alanlarını ve mevsimsel kısıtları kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_19","name":"Sardala Koyu · Kıyı referansı","lat":41.1379,"lon":29.9591,"region":"ANADOLU","regionLabel":"Karadeniz · Kıyı referansı","fresh":false,"discovery":true,"source95":"https://mapcarta.com/N11626627713","zone95":"Kıyı referansı","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Kıyı referansı · Karadeniz. Açık kıyıda dalga ve dönüş yolunu kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_21","name":"Bağırganlı · Yaklaşık bölge","lat":41.12632,"lon":30.01026,"region":"ANADOLU","regionLabel":"Karadeniz · Yaklaşık bölge","fresh":false,"discovery":true,"source95":"https://mapcarta.com/13848308","zone95":"Yaklaşık bölge","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Yaklaşık bölge · Karadeniz. Açık kıyıda dalga ve dönüş yolunu kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_22","name":"Rumelihisarı · Yaklaşık bölge","lat":41.08802,"lon":29.05601,"region":"BOGAZ","regionLabel":"Boğaz · Yaklaşık bölge","fresh":false,"discovery":true,"source95":"https://mapcarta.com/13826632","zone95":"Yaklaşık bölge","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Yaklaşık bölge · Boğaz. Vapur hatlarını ve değişken akıntıyı dikkate al. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_23","name":"Küçüksu · Yaklaşık bölge","lat":41.06564,"lon":29.07094,"region":"BOGAZ","regionLabel":"Boğaz · Yaklaşık bölge","fresh":false,"discovery":true,"source95":"https://mapcarta.com/13830352","zone95":"Yaklaşık bölge","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Yaklaşık bölge · Boğaz. Vapur hatlarını ve değişken akıntıyı dikkate al. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_24","name":"Salacak · Kıyı referansı","lat":41.01639,"lon":29.00986,"region":"BOGAZ","regionLabel":"Boğaz · Kıyı referansı","fresh":false,"discovery":true,"source95":"https://mapcarta.com/N14410101163","zone95":"Kıyı referansı","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Kıyı referansı · Boğaz. Vapur hatlarını ve değişken akıntıyı dikkate al. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_25","name":"İstinye · Yaklaşık bölge","lat":41.11505,"lon":29.05549,"region":"BOGAZ","regionLabel":"Boğaz · Yaklaşık bölge","fresh":false,"discovery":true,"source95":"https://mapcarta.com/13835756","zone95":"Yaklaşık bölge","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Yaklaşık bölge · Boğaz. Vapur hatlarını ve değişken akıntıyı dikkate al. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_31","name":"Anadolu Kavağı · Yaklaşık bölge","lat":41.17391,"lon":29.08869,"region":"BOGAZ","regionLabel":"Boğaz · Yaklaşık bölge","fresh":false,"discovery":true,"source95":"https://mapcarta.com/13819694","zone95":"Yaklaşık bölge","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Yaklaşık bölge · Boğaz. Vapur hatlarını ve değişken akıntıyı dikkate al. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_32","name":"Balat · Haliç · Yaklaşık bölge","lat":41.032,"lon":28.94829,"region":"BOGAZ","regionLabel":"Haliç · Yaklaşık bölge","fresh":false,"discovery":true,"source95":"https://mapcarta.com/29594682","zone95":"Yaklaşık bölge","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Yaklaşık bölge · Haliç. Vapur hatlarını ve değişken akıntıyı dikkate al. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_34","name":"Esenköy · Yalova · Yaklaşık bölge","lat":40.62031,"lon":28.95643,"region":"AVRUPA","regionLabel":"Marmara · Yaklaşık bölge","fresh":false,"discovery":true,"source95":"https://mapcarta.com/13840362","zone95":"Yaklaşık bölge","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Yaklaşık bölge · Marmara. Kıyı erişimini ve yerel kısıtları kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_35","name":"Kefken · Kıyı referansı","lat":41.16974,"lon":30.22503,"region":"ANADOLU","regionLabel":"Karadeniz · Kıyı referansı","fresh":false,"discovery":true,"source95":"https://mapcarta.com/de/13832790","zone95":"Kıyı referansı","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Kıyı referansı · Karadeniz. Açık kıyıda dalga ve dönüş yolunu kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_38","name":"Burgazada · Kıyı referansı","lat":40.88113,"lon":29.07031,"region":"ANADOLU","regionLabel":"Marmara · Kıyı referansı","fresh":false,"discovery":true,"source95":"https://mapcarta.com/W401416370","zone95":"Kıyı referansı","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Kıyı referansı · Marmara. Kıyı erişimini ve yerel kısıtları kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_49","name":"Ağva · Eski Fener · Kıyı referansı","lat":41.14101,"lon":29.8534,"region":"ANADOLU","regionLabel":"Karadeniz · Kıyı referansı","fresh":false,"discovery":true,"source95":"https://mapcarta.com/N13605227261","zone95":"Kıyı referansı","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Kıyı referansı · Karadeniz. Açık kıyıda dalga ve dönüş yolunu kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_52","name":"Kumbağ · Plaj çevresi","lat":40.87956,"lon":27.46068,"region":"AVRUPA","regionLabel":"Marmara · Plaj çevresi","fresh":false,"discovery":true,"source95":"https://mapcarta.com/N12006143754","zone95":"Plaj çevresi","bottom":"Plaj; dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Plaj çevresi · Marmara. Yüzme alanlarını ve mevsimsel kısıtları kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_53","name":"Caddebostan 2 · Plaj çevresi","lat":40.96723,"lon":29.05284,"region":"ANADOLU","regionLabel":"Marmara · Plaj çevresi","fresh":false,"discovery":true,"source95":"https://mapcarta.com/W239932368","zone95":"Plaj çevresi","bottom":"Plaj; dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Plaj çevresi · Marmara. Yüzme alanlarını ve mevsimsel kısıtları kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_54","name":"Bostancı · Kıyı referansı","lat":40.95235,"lon":29.09441,"region":"ANADOLU","regionLabel":"Marmara · Kıyı referansı","fresh":false,"discovery":true,"source95":"https://mapcarta.com/N4061318675","zone95":"Kıyı referansı","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Kıyı referansı · Marmara. Kıyı erişimini ve yerel kısıtları kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_56","name":"Sütlüce · Haliç · Kıyı referansı","lat":41.04662,"lon":28.94063,"region":"BOGAZ","regionLabel":"Haliç · Kıyı referansı","fresh":false,"discovery":true,"source95":"https://mapcarta.com/N27610949","zone95":"Kıyı referansı","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Kıyı referansı · Haliç. Vapur hatlarını ve değişken akıntıyı dikkate al. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_57","name":"Çuhallı · Akçakoca · Plaj çevresi","lat":41.09059,"lon":31.14036,"region":"ANADOLU","regionLabel":"Karadeniz · Plaj çevresi","fresh":false,"discovery":true,"source95":"https://mapcarta.com/W276162495","zone95":"Plaj çevresi","bottom":"Plaj; dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Plaj çevresi · Karadeniz. Yüzme alanlarını ve mevsimsel kısıtları kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_60","name":"Yalıköy · Çatalca · Plaj çevresi","lat":41.48515,"lon":28.29966,"region":"AVRUPA","regionLabel":"Karadeniz · Plaj çevresi","fresh":false,"discovery":true,"source95":"https://mapcarta.com/W938588679","zone95":"Plaj çevresi","bottom":"Plaj; dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Plaj çevresi · Karadeniz. Yüzme alanlarını ve mevsimsel kısıtları kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_61","name":"Kabakoz · Şile · Yaklaşık bölge","lat":41.14423,"lon":29.68873,"region":"ANADOLU","regionLabel":"Karadeniz · Yaklaşık bölge","fresh":false,"discovery":true,"source95":"https://mapcarta.com/13835654","zone95":"Yaklaşık bölge","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Yaklaşık bölge · Karadeniz. Açık kıyıda dalga ve dönüş yolunu kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_62","name":"Akçakese · Şile · Yaklaşık bölge","lat":41.14264,"lon":29.71844,"region":"ANADOLU","regionLabel":"Karadeniz · Yaklaşık bölge","fresh":false,"discovery":true,"source95":"https://mapcarta.com/13850868","zone95":"Yaklaşık bölge","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Yaklaşık bölge · Karadeniz. Açık kıyıda dalga ve dönüş yolunu kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_63","name":"Rumeli Feneri · Kıyı referansı","lat":41.23763,"lon":29.11109,"region":"BOGAZ","regionLabel":"Boğaz · Kıyı referansı","fresh":false,"discovery":true,"source95":"https://mapcarta.com/W31619713","zone95":"Kıyı referansı","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Kıyı referansı · Boğaz. Vapur hatlarını ve değişken akıntıyı dikkate al. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_64","name":"Poyrazköy · Kıyı referansı","lat":41.2059,"lon":29.1293,"region":"BOGAZ","regionLabel":"Boğaz · Kıyı referansı","fresh":false,"discovery":true,"source95":"https://mapcarta.com/N1817156501","zone95":"Kıyı referansı","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Kıyı referansı · Boğaz. Vapur hatlarını ve değişken akıntıyı dikkate al. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_65","name":"Fıstıklı · Armutlu · Yaklaşık bölge","lat":40.49166,"lon":28.89432,"region":"AVRUPA","regionLabel":"Marmara · Yaklaşık bölge","fresh":false,"discovery":true,"source95":"https://mapcarta.com/13839830","zone95":"Yaklaşık bölge","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Yaklaşık bölge · Marmara. Kıyı erişimini ve yerel kısıtları kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_66","name":"Narlı · Erdek · Yaklaşık bölge","lat":40.4743,"lon":27.69233,"region":"AVRUPA","regionLabel":"Marmara · Yaklaşık bölge","fresh":false,"discovery":true,"source95":"https://mapcarta.com/13828354","zone95":"Yaklaşık bölge","bottom":"Dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Yaklaşık bölge · Marmara. Kıyı erişimini ve yerel kısıtları kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_68","name":"Değirmenaltı · Plaj çevresi","lat":40.98445,"lon":27.57665,"region":"AVRUPA","regionLabel":"Marmara · Plaj çevresi","fresh":false,"discovery":true,"source95":"https://mapcarta.com/de/N12006143747","zone95":"Plaj çevresi","bottom":"Plaj; dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Plaj çevresi · Marmara. Yüzme alanlarını ve mevsimsel kısıtları kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."},{"id":"hp95_69","name":"Hamzakoy · Gelibolu · Plaj çevresi","lat":40.41406,"lon":26.67953,"region":"AVRUPA","regionLabel":"Marmara · Plaj çevresi","fresh":false,"discovery":true,"source95":"https://mapcarta.com/W463527372","zone95":"Plaj çevresi","bottom":"Plaj; dip doğrulanmadı","current":"Yerel akıntı ölçülmedi","currentLevel":0,"sheltered":"Doğrulanmadı","speciesBonus":{},"desc":"Plaj çevresi · Marmara. Yüzme alanlarını ve mevsimsel kısıtları kontrol et. İskele, liman veya özel alanda av izni anlamına gelmez."}]);
        const QUICK_DISTRICTS = [
            { name: 'Büyükçekmece', lat: 41.0155, lon: 28.5850 },
            { name: 'Beylikdüzü / Gürpınar', lat: 40.9890, lon: 28.6250 },
            { name: 'Avcılar', lat: 40.9790, lon: 28.7210 },
            { name: 'Bakırköy / Yeşilköy', lat: 40.9680, lon: 28.8520 },
            { name: 'Sarayburnu / Galata', lat: 41.0200, lon: 28.9780 },
            { name: 'Beşiktaş', lat: 41.0422, lon: 29.0067 },
            { name: 'Üsküdar', lat: 41.0265, lon: 29.0150 },
            { name: 'Kuleli / Çengelköy', lat: 41.0736, lon: 29.0522 },
            { name: 'Kadıköy / Moda', lat: 40.9810, lon: 29.0250 },
            { name: 'Pendik / Tuzla', lat: 40.8750, lon: 29.2350 }
        ];

        /* ------------------------------------------------------------------
           2. UYGULAMA GENEL DURUMU (STATE) VE HARİTA REFERANSLARI
        ------------------------------------------------------------------ */
        const state = {
            userLat: 41.0155,
            userLon: 28.5850,
            userLabel: 'Konum bekleniyor', locationSource:'demo',
            selectedSpot: null,
            timeMode: 'LIVE',
            discipline: 'LRF',
            mapMode: 'NORMAL',
            weatherRaw: null,
            activeWeather: {
                temp: 7,
                apparent: 3,
                windSpeed: 15,
                windDeg: 35,
                windName: 'Poyraz (KD)',
                pressure: 1018,
                precipProb: 15,
                weatherCode: 2,
                hour: new Date().getHours(),
                sunrise: '08:12',
                sunset: '17:38'
            },
            journalEntries: [],
            journalFilterDisc: 'ALL',
            entryRating: 4,
            entryPhotoBase64: '',
            pendingDeleteId: null
        };

        let mapInstance = null;
        let userMarker = null;
        let spotMarkersMap = {};
        let customSpotMarker = null;
        let distanceLine = null;
        let toastTimer = null;

        /* ------------------------------------------------------------------
           3. MATEMATİKSEL, DENİZCİ RÜZGAR & GÖKYÜZÜ YARDIMCILARI
        ------------------------------------------------------------------ */
        function haversineKm(lat1, lon1, lat2, lon2) {
            const R = 6371;
            const dLat = ((lat2 - lat1) * Math.PI) / 180;
            const dLon = ((lon2 - lon1) * Math.PI) / 180;
            const a =
                Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos((lat1 * Math.PI) / 180) *
                Math.cos((lat2 * Math.PI) / 180) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
            return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
        }

        function getTurkishWindName(deg) {
            const d = ((Number(deg) || 0) % 360 + 360) % 360;
            if (d >= 337.5 || d < 22.5) return 'Yıldız (K)';
            if (d >= 22.5 && d < 67.5) return 'Poyraz (KD)';
            if (d >= 67.5 && d < 112.5) return 'Gündoğusu (D)';
            if (d >= 112.5 && d < 157.5) return 'Keşişleme (GD)';
            if (d >= 157.5 && d < 202.5) return 'Kıble (G)';
            if (d >= 202.5 && d < 247.5) return 'Lodos (GB)';
            if (d >= 247.5 && d < 292.5) return 'Günbatısı (B)';
            return 'Karayel (KB)';
        }

        function decodeWeatherCode(code) {
            const c = Number(code);
            if (c === 0) return { text: 'Açık & Berrak', icon: 'fa-sun text-amber-300' };
            if (c === 1 || c === 2) return { text: 'Parçalı Bulutlu', icon: 'fa-cloud-sun text-amber-300' };
            if (c === 3) return { text: 'Çok Bulutlu', icon: 'fa-cloud text-cyan-200' };
            if (c === 45 || c === 48) return { text: 'Sisli / Puslu', icon: 'fa-smog text-slate-300' };
            if (c >= 51 && c <= 57) return { text: 'Hafif Çisenti', icon: 'fa-cloud-rain text-cyan-300' };
            if (c >= 61 && c <= 67) return { text: 'Yağmurlu', icon: 'fa-cloud-showers-heavy text-sky-300' };
            if (c >= 71 && c <= 77) return { text: 'Kar / Sulusepken', icon: 'fa-snowflake text-cyan-100' };
            if (c >= 80 && c <= 82) return { text: 'Sağanak Geçişi', icon: 'fa-cloud-showers-water text-sky-300' };
            if (c >= 95) return { text: 'Fırtına / Gök Gürültülü', icon: 'fa-cloud-bolt text-amber-400' };
            return { text: 'Parçalı Bulutlu', icon: 'fa-cloud-sun text-amber-300' };
        }

        /* ------------------------------------------------------------------
           4. ARAYÜZ MODALLARI, SEKME GEÇİŞİ, SAFARİ İNDİRME VE BİLDİRİMLER
        ------------------------------------------------------------------ */
        function showToast(message, iconClass = 'fa-water text-cyan-300') {
            const box = document.getElementById('toastBox');
            const msgEl = document.getElementById('toastMessage');
            const iconEl = document.getElementById('toastIcon');
            if (!box || !msgEl || !iconEl) return;

            msgEl.textContent = message;
            iconEl.className = `fa-solid ${iconClass} mt-0.5`;
            box.classList.remove('hidden');

            if (toastTimer) clearTimeout(toastTimer);
            toastTimer = setTimeout(() => {
                hideToast();
            }, 4200);
        }

        function hideToast() {
            const box = document.getElementById('toastBox');
            if (box) box.classList.add('hidden');
        }

        function toggleSafariModal(show) {
            const modal = document.getElementById('safariModal');
            if (!modal) return;
            if (show) {
                modal.classList.remove('hidden');
            } else {
                modal.classList.add('hidden');
            }
        }

        function downloadStandaloneHtml() {
            try {
                const htmlContent = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
                const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'index.html';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                showToast('index.html indirildi! Tiiny.host veya Netlify Drop ile kalıcı https:// linkine çevirebilirsiniz.', 'fa-download text-emerald-300');
            } catch (err) {
                showToast('Dosya indirilirken bir hata oluştu.', 'fa-triangle-exclamation text-rose-300');
            }
        }

        function refreshMapSize() {
            if (mapInstance && typeof mapInstance.invalidateSize === 'function') {
                setTimeout(() => mapInstance.invalidateSize(), 60);
                setTimeout(() => mapInstance.invalidateSize(), 280);
            }
        }

        function switchMainView(view) {
            const pusulaEl = document.getElementById('pusulaView');
            const journalEl = document.getElementById('journalView');
            const btnPusula = document.getElementById('navTabPusula');
            const btnJournal = document.getElementById('navTabJournal');
            const quickBtn = document.getElementById('quickSaveToJournalBtn');

            const activeTabCls = 'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500/30 to-sky-500/20 border border-cyan-300 text-white shadow-sm';
            const idleTabCls = 'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 sea-subcard text-cyan-100/85 hover:border-cyan-300/50';

            if (view === 'JOURNAL') {
                pusulaEl.classList.add('hidden');
                journalEl.classList.remove('hidden');
                journalEl.classList.add('flex');
                btnPusula.className = idleTabCls;
                btnJournal.className = activeTabCls;
                if (quickBtn) quickBtn.classList.add('hidden');
                renderJournalStats();
                renderJournalList();
            } else {
                journalEl.classList.add('hidden');
                journalEl.classList.remove('flex');
                pusulaEl.classList.remove('hidden');
                btnPusula.className = activeTabCls;
                btnJournal.className = idleTabCls;
                if (quickBtn) quickBtn.classList.remove('hidden');
                refreshMapSize();
            }
        }

        function quickLogCurrentSpot() {
            switchMainView('JOURNAL');
            resetJournalForm();
            toggleJournalForm(true);
            autofillFormFromActiveSpot();
            const wrapper = document.getElementById('journalFormWrapper');
            if (wrapper) {
                wrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }

        /* ------------------------------------------------------------------
           5. İNTERAKTİF HARİTA (ÇİFT MOTORLU: LEAFLET + YERLEŞİK KIYI RADARI)
        ------------------------------------------------------------------ */
        let activeTileLayer = null;
        let coastlineVectorGroup = null;
        let currentMapStyle = 'STREET';

        // İstanbul Boğazı, Avrupa & Anadolu Yakası ve Adalar Yerleşik Kıyı Koordinatları
        const ISTANBUL_COAST_POLYGONS = [
            // Avrupa Yakası Kıyı Hattı (Büyükçekmece -> Gürpınar -> Avcılar -> Bakırköy -> Sarayburnu -> Haliç -> Boğaz)
            [
                [41.270, 28.380], [41.255, 28.750], [41.235, 29.112], [41.168, 29.057],
                [41.138, 29.056], [41.106, 29.056], [41.076, 29.044], [41.047, 29.026],
                [41.041, 29.006], [41.031, 28.992], [41.022, 28.976], [41.034, 28.955],
                [41.046, 28.942], [41.039, 28.936], [41.022, 28.960], [41.018, 28.973],
                [41.0165, 28.9855], [41.002, 28.955], [40.996, 28.925], [40.978, 28.890],
                [40.973, 28.872], [40.957, 28.822], [40.966, 28.788], [40.977, 28.765],
                [40.975, 28.717], [40.965, 28.685], [40.962, 28.642], [40.9854, 28.6152],
                [41.008, 28.598], [41.015, 28.579], [41.016, 28.562], [40.9968, 28.5456],
                [41.004, 28.505], [41.032, 28.445], [41.055, 28.380]
            ],
            // Anadolu Yakası Kıyı Hattı (Beykoz -> Kuleli -> Üsküdar -> Moda -> Bostancı -> Pendik -> Tuzla)
            [
                [41.255, 29.360], [41.218, 29.152], [41.176, 29.088], [41.135, 29.090],
                [41.102, 29.066], [41.076, 29.057], [41.0736, 29.0522], [41.051, 29.052],
                [41.042, 29.040], [41.035, 29.028], [41.0259, 29.0094], [41.018, 29.006],
                [40.995, 29.018], [40.9793, 29.0235], [40.978, 29.038], [40.969, 29.036],
                [40.961, 29.066], [40.950, 29.094], [40.922, 29.128], [40.888, 29.188],
                [40.8732, 29.2314], [40.822, 29.300], [40.825, 29.360]
            ],
            // Büyükada & Heybeliada
            [
                [40.876, 29.118], [40.872, 29.136], [40.846, 29.128], [40.850, 29.112]
            ],
            [
                [40.884, 29.084], [40.882, 29.103], [40.869, 29.098], [40.872, 29.080]
            ]
        ];

        function initMap() {
            const mapContainer = document.getElementById('meraMap');
            if (!mapContainer) return;

            // Eğer Leaflet herhangi bir ağ engelinden yüklenemezse yerleşik interaktif SVG Deniz Radarını çiz
            if (typeof L === 'undefined') {
                renderSvgFallbackMap();
                return;
            }

            if (mapInstance) {
                mapInstance.remove();
                mapInstance = null;
            }
            mapContainer.innerHTML = '';
            spotMarkersMap = {};

            mapInstance = L.map('meraMap', {
                center: state.locationSource==='demo' ? [39,35] : [state.userLat,state.userLon],
                zoom: state.locationSource==='demo' ? 4 : 13,
                zoomControl: true,
                attributionControl: true
            });

            // Her zaman altta hazır duran Vektör Kıyı & Deniz Radarı (karolar yavaşsa veya engelliyse bile harita anında görünür)
            window.hpRC?.attachMap(mapInstance);
            addFishingShops(mapInstance);
            coastlineVectorGroup = L.layerGroup().addTo(mapInstance);
            drawLeafletVectorCoastline();

            // Harita stilini yükle (Sokak / Uydu / Deniz Radarı)
            setMapBaseStyle(currentMapStyle);

            // Kullanıcı mavi radar noktası
            const userIcon = L.divIcon({
                className: '',
                html: '<div class="user-radar-dot" title="Mesafe başlangıcı"></div>',
                iconSize: [16, 16],
                iconAnchor: [8, 8]
            });
            userMarker = L.marker([state.userLat, state.userLon], { icon: userIcon }).addTo(mapInstance);
            if(state.locationSource==='demo')mapInstance.removeLayer(userMarker);
            userMarker.bindPopup('<strong>'+escapeHtml(state.userLabel)+'</strong><br><span class="text-xs">Mesafeler buradan ölçülür</span>');

            // Mera işaretçileri
            SPOTS_DB.forEach(spot => {
                if(spot.gdw)return;
                const marker = L.marker([spot.lat, spot.lon], {
                    icon: createFishMarkerIcon(false,spot.personal)
                });
                if(!window.hp994Map)marker.addTo(mapInstance);

                marker.bindPopup(`
                    <div class="text-xs">
                        <strong class="text-cyan-300 text-sm">${escapeHtml(spot.name)}</strong>
                        <div class="text-cyan-100/80 mt-0.5">${spot.bottom}</div>
                        <div class="text-amber-300 font-semibold mt-0.5">Akıntı: ${spot.current}</div>
                    </div>
                `);

                marker.on('click', () => {
                    if (state.mapMode === 'NORMAL') {
                        selectSpotById(spot.id);
                    }
                });
                spotMarkersMap[spot.id] = marker;
            });
            window.hp994Map?.(mapInstance);

            // Harita tıklama modları (Konum Seç veya Özel Mera Analiz Et)
            mapInstance.on('click', (e) => {
                const { lat, lng } = e.latlng;
                handleMapCoordinateClick(lat, lng);
            });

            window.addEventListener('resize', refreshMapSize);
            refreshMapSize();
        }

        function drawLeafletVectorCoastline() {
            if (!coastlineVectorGroup || typeof L === 'undefined') return;
            coastlineVectorGroup.clearLayers();

            // Deniz ızgara çizgileri (Enlem / Boylam radar çizgileri)
            for (let lat = 40.80; lat <= 41.25; lat += 0.10) {
                L.polyline([[lat, 28.35], [lat, 29.38]], {
                    color: '#38bdf8',
                    weight: 0.6,
                    opacity: 0.18,
                    interactive: false
                }).addTo(coastlineVectorGroup);
            }
            for (let lon = 28.45; lon <= 29.35; lon += 0.15) {
                L.polyline([[40.78, lon], [41.26, lon]], {
                    color: '#38bdf8',
                    weight: 0.6,
                    opacity: 0.18,
                    interactive: false
                }).addTo(coastlineVectorGroup);
            }

            // Kara parçaları ve parlayan kıyı şeridi
            ISTANBUL_COAST_POLYGONS.forEach(poly => {
                L.polygon(poly, {
                    color: '#22d3ee',
                    weight: 2,
                    opacity: 0.75,
                    fillColor: '#0d354d',
                    fillOpacity: 0.85,
                    interactive: false
                }).addTo(coastlineVectorGroup);
            });
        }

        function setMapBaseStyle(styleKey) {
            currentMapStyle = styleKey;

            const btnStreet = document.getElementById('layerBtnStreet');
            const btnSat = document.getElementById('layerBtnSat');
            const btnRadar = document.getElementById('layerBtnRadar');
            const activeCls = 'px-2 py-1.5 rounded-lg text-[11px] font-extrabold bg-cyan-400 text-slate-950 transition';
            const idleCls = 'px-2 py-1.5 rounded-lg text-[11px] font-semibold text-cyan-100 hover:text-white transition';

            if (btnStreet) btnStreet.className = styleKey === 'STREET' ? activeCls : idleCls;
            if (btnSat) btnSat.className = styleKey === 'SAT' ? activeCls : idleCls;
            if (btnRadar) btnRadar.className = styleKey === 'RADAR' ? activeCls : idleCls;

            if (!mapInstance || typeof L === 'undefined') {
                renderSvgFallbackMap();
                return;
            }

            if (activeTileLayer) {
                mapInstance.removeLayer(activeTileLayer);
                activeTileLayer = null;
            }

            if (styleKey === 'STREET') {
                activeTileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    maxZoom: 19, attribution: '&copy; OpenStreetMap contributors'
                }).addTo(mapInstance);
            } else if (styleKey === 'SAT') {
                activeTileLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
                    maxZoom: 18, attribution: 'Imagery &copy; Esri'
                }).addTo(mapInstance);
            }
            if (coastlineVectorGroup) { if(styleKey === 'RADAR'){ if(!mapInstance.hasLayer(coastlineVectorGroup)) coastlineVectorGroup.addTo(mapInstance); } else if(mapInstance.hasLayer(coastlineVectorGroup)) mapInstance.removeLayer(coastlineVectorGroup); }
            // 'RADAR' seçildiğinde dış karo yüklenmez; yerleşik parlak vektör deniz radarı tam netlikle görünür
            refreshMapSize();
        }

        // Leaflet CDN tamamen engellendiğinde bile %100 çalışan İnteraktif SVG Deniz Radarı Yedeği
        function renderSvgFallbackMap() {
            const container = document.getElementById('meraMap');
            if (!container) return;

            const known = state.locationSource!=='demo';
            const focus = state.mapSpotChosen24 && state.selectedSpot;
            const lat = focus ? focus.lat : known ? state.userLat : 39;
            const lon = focus ? focus.lon : known ? state.userLon : 35;
            const span = focus||known ? 0.32 : 10.5;
            const minLon=lon-span, maxLon=lon+span;
            const minLat=lat-span/2, maxLat=lat+span/2;
            const W = 800, H = 420;

            const project = (lat, lon) => {
                const x = ((lon - minLon) / (maxLon - minLon)) * W;
                const y = H - ((lat - minLat) / (maxLat - minLat)) * H;
                return [x, y];
            };

            const polygonsSvg = ISTANBUL_COAST_POLYGONS.map(poly => {
                const pts = poly.map(([lat, lon]) => project(lat, lon).map(n => n.toFixed(1)).join(',')).join(' ');
                return `<polygon points="${pts}" fill="#0c344d" stroke="#22d3ee" stroke-width="2" stroke-linejoin="round"/>`;
            }).join('');

            let gridSvg = '';
            for (let gx = 80; gx < W; gx += 100) {
                gridSvg += `<line x1="${gx}" y1="0" x2="${gx}" y2="${H}" stroke="rgba(56,189,248,0.14)" stroke-dasharray="4 4"/>`;
            }
            for (let gy = 60; gy < H; gy += 80) {
                gridSvg += `<line x1="0" y1="${gy}" x2="${W}" y2="${gy}" stroke="rgba(56,189,248,0.14)" stroke-dasharray="4 4"/>`;
            }

            const [ux, uy] = project(state.userLat, state.userLon);
            const sel = state.selectedSpot || SPOTS_DB[0];
            const [sx, sy] = project(sel.lat, sel.lon);
            const distKm = haversineKm(state.userLat, state.userLon, sel.lat, sel.lon).toFixed(1);

            const spotsSvg = SPOTS_DB.filter(sp=>!sp.gdw||sp.id===sel.id).map(sp => {
                const [px, py] = project(sp.lat, sp.lon);
                const isSel = sel && sel.id === sp.id;
                return `
                    <g onclick="event.stopPropagation(); selectSpotById('${sp.id}')" style="cursor:pointer">
                        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${isSel ? 13 : 9}" fill="${sp.personal?'#ad8039':isSel ? '#10b981' : '#0284c7'}" stroke="${sp.personal?'#fff4ce':isSel ? '#fde047' : '#67e8f9'}" stroke-width="2.2"/>
                        <text x="${px.toFixed(1)}" y="${(py - 15).toFixed(1)}" text-anchor="middle" fill="${sp.personal?'#ad8039':isSel ? '#fde047' : '#bae6fd'}" font-size="${isSel ? '12' : '10'}" font-weight="700">${isSel ? escapeHtml(sp.name.split(' ')[0]) : ''}</text>
                    </g>
                `;
            }).join('');

            const customSvg = (sel && sel.id === 'custom_spot') ? `
                <g>
                    <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="12" fill="#f59e0b" stroke="#ffffff" stroke-width="2.2"/>
                    <text x="${sx.toFixed(1)}" y="${(sy - 16).toFixed(1)}" text-anchor="middle" fill="#fde047" font-size="11" font-weight="800">Özel Mera</text>
                </g>
            ` : '';

            container.innerHTML = `
                <svg id="fallbackRadarSvg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="w-full h-full select-none cursor-crosshair" style="background: radial-gradient(circle at 50% 55%, #08304b 0%, #041b2d 100%);">
                    ${gridSvg}
                    ${polygonsSvg}
                    <text x="390" y="345" text-anchor="middle" fill="rgba(103,232,249,0.25)" font-size="16" font-weight="800" letter-spacing="4">MARMARA · ŞEMATİK BÖLGE HARİTASI</text>
                    <text x="612" y="135" text-anchor="middle" fill="rgba(103,232,249,0.32)" font-size="11" font-weight="800" letter-spacing="2">KOORDİNAT GÖRÜNÜMÜ</text>

                    <!-- Kullanıcı - Mera Mesafe Çizgisi -->
                    <line style="${state.locationSource==='demo'?'display:none':''}" x1="${ux.toFixed(1)}" y1="${uy.toFixed(1)}" x2="${sx.toFixed(1)}" y2="${sy.toFixed(1)}" stroke="#22d3ee" stroke-width="2.5" stroke-dasharray="7 6"/>
                    <rect x="${((ux + sx) / 2 - 34).toFixed(1)}" y="${((uy + sy) / 2 - 11).toFixed(1)}" width="68" height="20" rx="6" fill="#041d30" stroke="#22d3ee" stroke-width="1"/>
                    <text style="${state.locationSource==='demo'?'display:none':''}" x="${((ux + sx) / 2).toFixed(1)}" y="${((uy + sy) / 2 + 3).toFixed(1)}" text-anchor="middle" fill="#fde047" font-size="11" font-weight="800">${distKm} km</text>

                    <!-- Kullanıcı Konumu -->
                    <circle style="${state.locationSource==='demo'?'display:none':''}" cx="${ux.toFixed(1)}" cy="${uy.toFixed(1)}" r="15" fill="rgba(56,189,248,0.22)"/>
                    <circle style="${state.locationSource==='demo'?'display:none':''}" cx="${ux.toFixed(1)}" cy="${uy.toFixed(1)}" r="7" fill="#38bdf8" stroke="#ffffff" stroke-width="2.5"/>

                    ${spotsSvg}
                    ${customSvg}
                </svg>
            `;

            const svgEl = document.getElementById('fallbackRadarSvg');
            if (svgEl) {
                svgEl.addEventListener('click', (ev) => {
                    if (state.mapMode === 'NORMAL') return;
                    const rect = svgEl.getBoundingClientRect();
                    const relX = (ev.clientX - rect.left) / rect.width;
                    const relY = (ev.clientY - rect.top) / rect.height;
                    const clickedLon = minLon + relX * (maxLon - minLon);
                    const clickedLat = maxLat - relY * (maxLat - minLat);
                    handleMapCoordinateClick(clickedLat, clickedLon);
                });
            }
        }

        function handleMapCoordinateClick(lat, lng) {
            if (state.mapMode === 'PICK_USER') {
                updateUserCoordinates(lat, lng, `Seçilen Konum (${lat.toFixed(3)}, ${lng.toFixed(3)})`);
                toggleMapInteractionMode('NORMAL');
                showToast('Başlangıç konumunuz haritadan güncellendi.', 'fa-location-dot text-cyan-300');
            } else if (state.mapMode === 'CUSTOM_MERA') {
                analyzeCustomCoordinate(lat, lng);
                toggleMapInteractionMode('NORMAL');
            }
        }

        function forceReloadMap() {
            initMap();
            updateMapVisuals();
        }

        function createFishMarkerIcon(isActive, personal=false) {
            return L.divIcon({
                className: '',
                html: `<div class="fish-marker ${isActive ? 'active-spot' : ''} ${personal?'hp-personal-marker':''}"><i class="fa-solid fa-fish text-xs"></i></div>`,
                iconSize: [32, 32],
                iconAnchor: [16, 16]
            });
        }

        function toggleMapInteractionMode(mode) {
            state.mapMode = (state.mapMode === mode) ? 'NORMAL' : mode;
            const badge = document.getElementById('mapModeBadge');
            const btnPick = document.getElementById('btnPickUserLoc');
            const btnCustom = document.getElementById('btnCustomMera');

            btnPick.className = 'px-2.5 py-2 rounded-xl text-[11px] sm:text-xs font-semibold border transition flex items-center justify-center gap-1.5 sea-subcard text-cyan-100 hover:border-cyan-300/50';
            btnCustom.className = 'px-2.5 py-2 rounded-xl text-[11px] sm:text-xs font-semibold border transition flex items-center justify-center gap-1.5 sea-subcard text-cyan-100 hover:border-amber-300/50';

            if (state.mapMode === 'PICK_USER') {
                badge.textContent = 'Haritaya Tıklayın: Konum Seç';
                badge.className = 'text-[10px] font-bold px-2.5 py-1 rounded-lg bg-sky-500/30 text-sky-200 border border-sky-300';
                btnPick.classList.add('border-sky-300', 'bg-sky-500/25');
                showToast('Haritada bulunduğunuz noktaya dokunun.', 'fa-street-view text-sky-300');
            } else if (state.mapMode === 'CUSTOM_MERA') {
                badge.textContent = 'Haritaya Tıklayın: Özel Mera';
                badge.className = 'text-[10px] font-bold px-2.5 py-1 rounded-lg bg-amber-500/30 text-amber-200 border border-amber-300';
                btnCustom.classList.add('border-amber-300', 'bg-amber-500/25');
                showToast('Analiz etmek istediğiniz herhangi bir sahil veya buruna tıklayın.', 'fa-fish-fins text-amber-300');
            } else {
                badge.textContent = 'Normal Görünüm';
                badge.className = 'text-[10px] font-bold px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-200 border border-cyan-400/30';
            }
        }

        function analyzeCustomCoordinate(lat, lon) {
            const customSpot = {
                id: 'custom_spot',
                name: `Özel Mera (${lat.toFixed(3)}, ${lon.toFixed(3)})`,
                region: 'MARMARA',
                regionLabel: 'Özel Koordinat',
                lat: lat,
                lon: lon,
                bottom: 'Bilinmiyor',
                current: 'Bilinmiyor',
                currentLevel: 0,
                sheltered: 'Bilinmiyor',
                desc: 'Haritadan seçtiğiniz özel kıyı noktası. Canlı hava, rüzgar ve basınç verileri bu koordinat için anlık çekilerek analiz üretilmiştir.',
                speciesBonus: { istavrit: 14, eskina: 13, cinekop: 12, mirmir: 12, levrek: 12, iskorpit: 11 }
            };

            if (mapInstance && typeof L !== 'undefined') {
                if (customSpotMarker) {
                    mapInstance.removeLayer(customSpotMarker);
                }
                customSpotMarker = L.marker([lat, lon], {
                    icon: createFishMarkerIcon(true)
                }).addTo(mapInstance);
            }

            state.mapSpotChosen24 = true;
            state.selectedSpot = customSpot;
            updateMapVisuals();
            fetchSpotWeather(customSpot);
            showToast('Seçtiğiniz özel kıyı noktası için canlı hava ve takım analizi oluşturuldu!', 'fa-compass text-amber-300');
        }

        function renderDistrictChips() {
            const container = document.getElementById('districtChips');
            container.innerHTML = QUICK_DISTRICTS.map(d => `
                <button onclick="updateUserCoordinates(${d.lat}, ${d.lon}, '${d.name}, İstanbul', true)"
                    class="shrink-0 px-2.5 py-1 rounded-lg sea-subcard hover:border-cyan-300 text-[11px] font-semibold text-cyan-100 transition active:scale-95">
                    ${d.name}
                </button>
            `).join('');
        }

        function updateUserCoordinates(lat, lon, label, selectNearest = false) {
            state.userLat = lat;
            state.userLon = lon;
            state.userLabel = label;
            state.locationSource = label === 'GPS Canlı Konumunuz' ? 'gps' : 'manual';
            document.getElementById('hp9origin').textContent = label + ' · kuş uçuşu mesafeler';
            window.dispatchEvent(new Event('hp-position'));
            document.getElementById('userLocText').textContent = `Konum: ${label}`;

            if (userMarker && mapInstance) {
                userMarker.setLatLng([lat, lon]).addTo(mapInstance);
                userMarker.setPopupContent('<strong>'+escapeHtml(label)+'</strong><br>Mesafeler buradan ölçülür');
            }

            renderSpotList();

            if (selectNearest) {
                const sorted = getSpotsSortedByDistance();
                if (sorted.length > 0) {
                    selectSpotById(sorted[0].id, true);
                }
            } else {
                updateMapVisuals();
                updateSpotHeaderUI();
            }
        }

        function detectUserLocation() {
            if (!(window.hpDevice03?.geo||navigator.geolocation)) {
                showToast('Tarayıcınız GPS konum servisini desteklemiyor.', 'fa-triangle-exclamation text-amber-300');
                return;
            }
            const btn = document.getElementById('gpsBtn');
            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i><span>Bulunuyor...</span>';

            (window.hpDevice03?.geo||navigator.geolocation).getCurrentPosition(
                (pos) => {
                    btn.innerHTML = '<span>GPS Konumumu Bul</span>';
                    updateUserCoordinates(pos.coords.latitude, pos.coords.longitude, 'GPS Canlı Konumunuz', true);
                    showToast('Konumunuz güncellendi, en yakın mera seçildi!', 'fa-location-crosshairs text-emerald-300');
                },
                () => {
                    btn.innerHTML = '<span>GPS Konumumu Bul</span>';
                    showToast('Konum izni alınamadı. Hızlı semt çiplerinden veya haritadan konum seçebilirsiniz.', 'fa-circle-info text-amber-300');
                },
                { enableHighAccuracy: true, timeout: 8000 }
            );
        }

        function getSpotsSortedByDistance() {
            window.HPSeason?.seedAll();
            return SPOTS_DB.map(spot => ({
                ...spot,
                distanceKm: haversineKm(state.userLat, state.userLon, spot.lat, spot.lon)
            })).sort((a, b) => a.distanceKm - b.distanceKm);
        }

        function renderSpotList() {
            const query = (document.getElementById('spotSearchInput').value || '').toLocaleLowerCase('tr').trim();
            const region = document.getElementById('regionFilter').value;
            const sorted = getSpotsSortedByDistance().filter(s => {
                const matchesRegion = (region === 'ALL' || (region === 'TATLI' ? !!s.fresh : s.region === region));
                const matchesQuery = !query || [s.name,s.desc,s.bottom,s.regionLabel].some(t=>t.toLocaleLowerCase('tr').includes(query));
                return matchesRegion && matchesQuery;
            });

            document.getElementById('spotCountBadge').textContent = `${sorted.length} Nokta`;
            const container = document.getElementById('spotListContainer');

            if (sorted.length === 0) {
                container.innerHTML = `<div class="sea-subcard rounded-xl p-4 text-center text-xs text-cyan-200/70">Aramanıza uygun mera bulunamadı. Haritadan "Özel Mera Analiz Et" ile istediğiniz kıyıyı seçebilirsiniz.</div>`;
                return;
            }

            container.innerHTML = sorted.map((spot, idx) => {
                const isSelected = state.selectedSpot && state.selectedSpot.id === spot.id;
                return `
                    <button onclick="selectSpotById('${spot.id}')" class="w-full text-left p-3 rounded-xl border transition flex items-center justify-between gap-3 ${isSelected ? 'bg-cyan-500/20 border-cyan-300 shadow-md' : 'sea-subcard hover:border-cyan-400/40'}">
                        <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-2">
                                ${idx === 0 ? '<span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">En Yakın</span>' : ''}
                                <span class="text-xs sm:text-sm font-bold text-white truncate">${escapeHtml(spot.name)}</span>
                            </div>
                            <div class="text-[11px] text-cyan-200/70 mt-0.5 truncate">${spot.gdw?'KEŞİF · Av izni belirsiz':spot.discovery?'KEŞİF · ':''}${spot.gdw?'':escapeHtml(spot.bottom || '')}</div>
                        </div>
                        <div class="text-right shrink-0">
                            <div class="text-xs font-extrabold text-amber-300">${state.locationSource==='demo'?'—':spot.distanceKm.toFixed(1)+' km'}</div>
                            <div class="text-[10px] text-cyan-200/60">${spot.regionLabel.split(' ')[0]}</div>
                        </div>
                    </button>
                `;
            }).join('');
        }

        function selectSpotById(spotId, fromLocation = false) {
            const found = SPOTS_DB.find(s => s.id === spotId);
            if (!found) return;

            if (customSpotMarker && mapInstance) {
                mapInstance.removeLayer(customSpotMarker);
                customSpotMarker = null;
            }

            state.mapSpotChosen24 = !fromLocation;
            state.selectedSpot = found;
            renderSpotList();
            updateMapVisuals();
            fetchSpotWeather(found);
        }

        function updateMapVisuals() {
            window.redraw994?.();
            if (!state.selectedSpot) return;

            const distKm = haversineKm(state.userLat, state.userLon, state.selectedSpot.lat, state.selectedSpot.lon);
            document.getElementById('selectedDistanceTag').innerHTML = state.locationSource==='demo'?'Konum bekleniyor':`<i class="fa-solid fa-route mr-1"></i>${distKm.toFixed(1)} km kuş uçuşu`;

            if (!mapInstance || typeof L === 'undefined') {
                renderSvgFallbackMap();
                return;
            }

            Object.keys(spotMarkersMap).forEach(id => {
                const isActive = (state.selectedSpot.id === id);
                spotMarkersMap[id].setIcon(createFishMarkerIcon(isActive,SPOTS_DB.find(s=>s.id===id)?.personal));
            });

            window.redraw994?.();
            if (distanceLine) {
                mapInstance.removeLayer(distanceLine);
            }

            if(state.locationSource==='demo'){
                if(state.mapSpotChosen24)mapInstance.setView([state.selectedSpot.lat,state.selectedSpot.lon],12);
                else mapInstance.setView([39,35],4,{animate:false});
                return
            }
            distanceLine = L.polyline(
                [[state.userLat, state.userLon], [state.selectedSpot.lat, state.selectedSpot.lon]],
                { color: '#22d3ee', weight: 2.5, dashArray: '6, 6', opacity: 0.9 }
            ).addTo(mapInstance);

            if(!state.mapSpotChosen24){mapInstance.setView([state.userLat,state.userLon],13,{animate:false});return}
            const bounds = L.latLngBounds([
                [state.userLat, state.userLon],
                [state.selectedSpot.lat, state.selectedSpot.lon]
            ]);
            mapInstance.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
        }

        /* ------------------------------------------------------------------
           6. CANLI HAVA & DENİZ VERİSİ (OPEN-METEO API)
        ------------------------------------------------------------------ */
        async function fetchSpotWeather(spot) {
            updateSpotHeaderUI();
            const refreshIcon = document.getElementById('refreshIcon');
            refreshIcon.classList.add('fa-spin');

            try {
                const url = `https://api.open-meteo.com/v1/forecast?latitude=${spot.lat}&longitude=${spot.lon}&current=temperature_2m,apparent_temperature,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,apparent_temperature,precipitation_probability,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m&daily=sunrise,sunset&timezone=auto&forecast_days=2`;
                const res = await fetch(url);
                if (!res.ok) throw new Error('API Hatası');
                const data = await res.json();
                state.weatherRaw = data;

                const nowStr = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
                document.getElementById('lastUpdatedLabel').textContent = `Güncel: ${nowStr}`;
                document.getElementById('liveHourLabel').textContent = nowStr;

                applyTimeModeWeather();
            } catch (err) {
                // Çevrimdışı veya bağlantı hatasında varsayılan gerçekçi Marmara verisiyle devam et
                applyTimeModeWeather();
            } finally {
                refreshIcon.classList.remove('fa-spin');
            }
        }

        function refreshLiveWeather() {
            if (state.selectedSpot) {
                fetchSpotWeather(state.selectedSpot);
                showToast(`${state.selectedSpot.name} için canlı hava ve basınç verisi yenilendi.`, 'fa-arrows-rotate text-cyan-300');
            }
        }

        function setTimeMode(mode) {
            state.timeMode = mode;
            document.querySelectorAll('.time-btn').forEach(btn => {
                const active = btn.getAttribute('data-mode') === mode;
                btn.className = active
                    ? 'time-btn shrink-0 px-3 py-2 rounded-xl text-xs font-bold border transition flex flex-col items-center justify-center gap-0.5 bg-cyan-400/25 border-cyan-300 text-white'
                    : 'time-btn shrink-0 px-3 py-2 rounded-xl text-xs font-semibold border transition flex flex-col items-center justify-center gap-0.5 sea-subcard text-cyan-100/80 hover:border-cyan-300/50';
            });
            applyTimeModeWeather();
        }

        function applyTimeModeWeather() {
            const raw = state.weatherRaw;
            const targetHourMap = {
                DAWN: 6,
                DAY: 13,
                DUSK: 18,
                NIGHT: 23
            };

            if (raw && raw.current && raw.hourly) {
                const sunriseRaw = raw.daily?.sunrise?.[0] || '';
                const sunsetRaw = raw.daily?.sunset?.[0] || '';
                const sunrise = sunriseRaw.includes('T') ? sunriseRaw.split('T')[1] : '08:05';
                const sunset = sunsetRaw.includes('T') ? sunsetRaw.split('T')[1] : '17:45';

                if (state.timeMode === 'LIVE') {
                    const curHour = new Date().getHours();
                    const hIdx = Math.max(0, Math.min(23, curHour));
                    state.activeWeather = {
                        temp: Math.round(raw.current.temperature_2m),
                        apparent: Math.round(raw.current.apparent_temperature),
                        windSpeed: Math.round(raw.current.wind_speed_10m),
                        windDeg: raw.current.wind_direction_10m,
                        windName: getTurkishWindName(raw.current.wind_direction_10m),
                        pressure: Math.round(raw.current.surface_pressure),
                        precipProb: raw.hourly.precipitation_probability?.[hIdx] ?? 15,
                        weatherCode: raw.current.weather_code,
                        hour: curHour,
                        sunrise,
                        sunset
                    };
                } else {
                    const targetH = targetHourMap[state.timeMode] ?? 6;
                    const nowH = new Date().getHours();
                    // Geçmiş saat seçildiyse ertesi günün aynı saat dilimini göster (Örn: yarın sabah 06:00)
                    const idx = (targetH < nowH) ? targetH + 24 : targetH;
                    const safeIdx = Math.min(idx, (raw.hourly.temperature_2m?.length || 24) - 1);
                    const deg = raw.hourly.wind_direction_10m?.[safeIdx] ?? 30;

                    state.activeWeather = {
                        temp: Math.round(raw.hourly.temperature_2m?.[safeIdx] ?? 8),
                        apparent: Math.round(raw.hourly.apparent_temperature?.[safeIdx] ?? 5),
                        windSpeed: Math.round(raw.hourly.wind_speed_10m?.[safeIdx] ?? 14),
                        windDeg: deg,
                        windName: getTurkishWindName(deg),
                        pressure: Math.round(raw.hourly.surface_pressure?.[safeIdx] ?? 1017),
                        precipProb: raw.hourly.precipitation_probability?.[safeIdx] ?? 15,
                        weatherCode: raw.hourly.weather_code?.[safeIdx] ?? 2,
                        hour: targetH,
                        sunrise,
                        sunset
                    };
                }
            } else {
                // Yedek hesaplama
                const fallbackHour = state.timeMode === 'LIVE' ? new Date().getHours() : (targetHourMap[state.timeMode] || 6);
                state.activeWeather.hour = fallbackHour;
            }

            renderWeatherAndAnalysis();
        }

        function updateSpotHeaderUI() {
            const s = state.selectedSpot;
            if (!s) return;
            const distKm = haversineKm(state.userLat, state.userLon, s.lat, s.lon);
            document.getElementById('selectedRegionTag').textContent = s.regionLabel;
            document.getElementById('selectedDistanceTag').innerHTML = state.locationSource==='demo'?'Konum bekleniyor':`<i class="fa-solid fa-route mr-1"></i>${distKm.toFixed(1)} km`;
            document.getElementById('selectedSpotTitle').textContent = s.name;
            document.getElementById('shoreHeadingName').textContent = s.name;
            document.getElementById('shoreHeadingArea').textContent = s.regionLabel || '';
            document.getElementById('selectedSpotDesc').textContent = s.desc;
            window.renderShoreNotes?.(s);
            document.getElementById('spotBottomType').textContent = s.bottom;
            document.getElementById('spotCurrentLevel').textContent = s.current;
            document.getElementById('spotShelteredWind').textContent = s.sheltered;

            const extLink = document.getElementById('externalMapLink');
            if (extLink) {
                extLink.href = `https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lon}`;
            }
        }

        /* ------------------------------------------------------------------
           7. BALIK AKTİVİTE MOTORU VE LRF / SPİN / SURF TAKIM REHBERİ
        ------------------------------------------------------------------ */
        function getActiveTimePeriod() {
            if (state.timeMode !== 'LIVE') return state.timeMode;
            const h = state.activeWeather.hour;
            if (h >= 4 && h <= 8) return 'DAWN';
            if (h >= 9 && h <= 16) return 'DAY';
            if (h >= 17 && h <= 20) return 'DUSK';
            return 'NIGHT';
        }

        function setDiscipline(disc) {
            state.discipline = disc;
            document.querySelectorAll('.disc-btn').forEach(btn => {
                const active = btn.getAttribute('data-disc') === disc;
                btn.className = active
                    ? 'disc-btn px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition bg-cyan-400 text-slate-950'
                    : 'disc-btn px-3.5 py-1.5 rounded-lg text-xs font-bold transition text-cyan-100 hover:text-white';
            });
            renderWeatherAndAnalysis();
        }

        function renderWeatherAndAnalysis() {
            const wx = state.activeWeather;
            const spot = state.selectedSpot || SPOTS_DB[0];
            const period = getActiveTimePeriod();
            const sky = decodeWeatherCode(wx.weatherCode);
            const knots = Math.round(wx.windSpeed * 0.539957);

            // Hava Kartlarını Güncelle
            document.getElementById('wxTemp').textContent = `${wx.temp}°C`;
            document.getElementById('wxApparent').textContent = `Hissedilen: ${wx.apparent}°C`;
            document.getElementById('wxWindName').textContent = wx.windName;
            document.getElementById('wxWindSpeed').textContent = `${wx.windSpeed} km/sa (${knots} kt)`;
            document.getElementById('wxPressure').textContent = `${wx.pressure}`;
            document.getElementById('wxSkyIcon').className = `fa-solid ${sky.icon}`;
            document.getElementById('wxSkyDesc').textContent = sky.text;
            document.getElementById('wxPrecip').textContent = `Yağış ihtimali: %${wx.precipProb}`;
            document.getElementById('sunTimesDisplay').innerHTML = `<i class="fa-solid fa-sun mr-1"></i>Gün Doğumu: ${wx.sunrise} | Batımı: ${wx.sunset}`;

            // Analysis is owned by the forecast engine, not by the weather renderer.
            document.getElementById('wxPressureNote').textContent='Basınç: model verisi';
        }

        function safeJournalEntry(entry) {
            const id = String(entry.id ?? '');
            const photo = entry.photo;
            return {
                ...entry,
                id: /^[a-zA-Z0-9_.:-]{1,160}$/.test(id) ? id : 'av_' + crypto.randomUUID(),
                photo: typeof photo === 'string' && /^data:image\/(?:jpeg|png|webp|gif|jpg);base64,[A-Za-z0-9+/]+=*$/i.test(photo) ? photo : '',
                count: Number.isSafeInteger(Number(entry.count)) ? Number(entry.count) : 0
            };
        }

        function loadJournalFromStorage() {
            try {
                const raw = localStorage.getItem(JOURNAL_STORAGE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed)) {
                        state.journalEntries = parsed.filter(entry => entry && typeof entry === 'object').map(safeJournalEntry);
                    }
                }
            } catch (e) {
                state.journalEntries = [];
            }
            populateMeraDatalist();
            updateJournalBadge();
        }

        function saveJournalToStorage() {
            try {
                localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(state.journalEntries));window.hpSync999?.();
            } catch (e) {
                showToast('Tarayıcı hafızası dolu olabilir; eski fotoğraflı kayıtları JSON olarak yedekleyebilirsiniz.', 'fa-triangle-exclamation text-amber-300');
            }
            updateJournalBadge();
        }

        function updateJournalBadge() {
            document.getElementById('journalCountBadge').textContent = state.journalEntries.length;
        }

        function populateMeraDatalist() {
            const dl = document.getElementById('meraDatalist');
            dl.innerHTML = SPOTS_DB.map(s => `<option value="${escapeHtml(s.name)}"></option>`).join('');
        }

        function toggleJournalForm(forceState) {
            const wrapper = document.getElementById('journalFormWrapper');
            const isHidden = wrapper.classList.contains('hidden');
            const shouldShow = (typeof forceState === 'boolean') ? forceState : isHidden;

            if (shouldShow) {
                wrapper.classList.remove('hidden');
                document.getElementById('toggleFormIcon').className = 'fa-solid fa-chevron-up';
                document.getElementById('toggleFormText').textContent = 'Formu Kapat';
                if (!document.getElementById('entryId').value ) {
                    setDefaultDateTimeNow();
                }
            } else {
                wrapper.classList.add('hidden');
                document.getElementById('toggleFormIcon').className = 'fa-solid fa-plus';
                document.getElementById('toggleFormText').textContent = 'Yeni Av Kaydı Ekle';
                resetJournalForm();
            }
        }

        function setDefaultDateTimeNow() {
            const localISOTime = new Date(Date.now()+3*3600000).toISOString().slice(0,16);
            document.getElementById('entryDateTime').value = localISOTime;
            document.getElementById('entryDateTime').max=localISOTime.slice(0,10)+'T23:59';
        }

        function resetJournalForm() {
            document.getElementById('journalForm').reset();
            document.getElementById('entryId').value = '';
            document.getElementById('journalFormTitle').innerHTML = '<i class="fa-solid fa-pen-to-square text-cyan-300"></i><span>Yeni Av Kaydı Oluştur</span>';
            document.getElementById('saveEntryBtnText').textContent = 'Av Kaydını Deftere Ekle';
            setDefaultDateTimeNow();
            clearSelectedPhoto();
            setStarRating(4);
        }

        // Seçili Mera ve Anlık Open-Meteo Havasını Form Kutularına Tek Tıkla Doldur
        function autofillFormFromActiveSpot() {
            const spot = state.selectedSpot || SPOTS_DB[0];
            const wx = state.activeWeather;


            document.getElementById('entrySpot').value = spot.name;
            const discMap = { LRF: 'LRF', SPIN: 'Spin', SURF: 'Surf' };
            document.getElementById('entryDiscipline').value = discMap[state.discipline] || 'LRF';

            const weatherField = document.getElementById('entryWeather');
            if(wx && document.getElementById('entryDateTime').value.slice(0,10)===localNow().slice(0,10)){
                weatherField.value = `${wx.temp}°C, ${wx.windName} ${wx.windSpeed} km/sa, ${wx.pressure} hPa, ${decodeWeatherCode(wx.weatherCode).text}`;
                weatherField.dataset.auto = weatherField.value;
            }

            if (!document.getElementById('entryLure').value) {
                const period = getActiveTimePeriod();
                if (state.discipline === 'LRF') {
                    document.getElementById('entryLure').value = (period === 'NIGHT')
                        ? '2.5gr + White Glow'
                        : (period === 'DAWN' ? '2.5gr + UV Pink Pearl' : '5gr Micro Jig');
                }
            }

            showToast(`${spot.name} için form dolduruldu.`, 'fa-bolt text-amber-300');
        }

        function setLureChip(text) {
            document.getElementById('entryLure').value = text;
        }

        function handleSpeciesZeroCheck() {
            const val = document.getElementById('entrySpecies').value;
            if (val.includes('Sıfır')) {
                document.getElementById('entryCount').value = 0;
                setStarRating(1);
            }
        }

        function setStarRating(val) {
            state.entryRating = val;
            const container = document.getElementById('starRatingContainer');
            let starsHtml = '';
            for (let i = 1; i <= 5; i++) {
                const active = i <= val;
                starsHtml += `<button type="button" onclick="setStarRating(${i})" class="star-btn ${active ? 'text-amber-300' : 'text-cyan-900'}"><i class="fa-solid fa-star"></i></button>`;
            }
            container.innerHTML = starsHtml;
            document.getElementById('starRatingLabel').textContent = `${val} / 5`;
        }

        // Fotoğrafı HTML5 Canvas ile Otomatik Küçültüp Sıkıştırarak Base64 Kaydetme
        function handlePhotoUpload(event) {
            const file = event.target.files?.[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(e) {
                const img = new Image();
                img.onload = function() {
                    const maxDim = 760;
                    let w = img.width;
                    let h = img.height;
                    if (w > maxDim || h > maxDim) {
                        if (w > h) {
                            h = Math.round((h * maxDim) / w);
                            w = maxDim;
                        } else {
                            w = Math.round((w * maxDim) / h);
                            h = maxDim;
                        }
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, w, h);

                    const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.68);
                    state.entryPhotoBase64 = compressedDataUrl;
                    document.getElementById('photoPreviewImg').src = compressedDataUrl;
                    document.getElementById('photoPreviewBox').classList.remove('hidden');
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }

        function clearSelectedPhoto() {
            state.entryPhotoBase64 = '';
            const input = document.getElementById('entryPhotoInput');
            if (input) input.value = '';
            document.getElementById('photoPreviewBox').classList.add('hidden');
            document.getElementById('photoPreviewImg').src = '';
        }

        function saveJournalEntry(event) {
            event.preventDefault();

            const existingId = document.getElementById('entryId').value;
            const species = document.getElementById('entrySpecies').value;
            let count = parseInt(document.getElementById('entryCount').value, 10);
            if (isNaN(count) || count < 0) count = 0;
            if (species.includes('Sıfır')) count = 0;

            const entryObj = {
                id: existingId || ('av_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
                dateTime: document.getElementById('entryDateTime').value,
                spot: document.getElementById('entrySpot').value.trim(),
                discipline: document.getElementById('entryDiscipline').value,
                species: species,
                count: count,
                size: document.getElementById('entrySize').value.trim(),
                lure: document.getElementById('entryLure').value.trim(),
                weather: document.getElementById('entryWeather').value.trim(),
                notes: document.getElementById('entryNotes').value.trim(),
                rating: state.entryRating,
                photo: state.entryPhotoBase64
            };

            if (existingId) {
                const idx = state.journalEntries.findIndex(item => item.id === existingId);
                if (idx !== -1) state.journalEntries[idx] = entryObj;
                showToast('Av kaydınız güncellendi!', 'fa-circle-check text-emerald-300');
            } else {
                state.journalEntries.unshift(entryObj);
                showToast('Yeni av kaydı defterinize eklendi!', 'fa-book-bookmark text-emerald-300');
            }

            // Tarihe göre yeniden eskiye sırala
            state.journalEntries.sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));

            saveJournalToStorage();
            toggleJournalForm(false);
            renderJournalStats();
            renderJournalList();
        }

        function editJournalEntry(id) {
            const entry = state.journalEntries.find(e => e.id === id);
            if (!entry) return;

            toggleJournalForm(true);
            document.getElementById('journalFormTitle').innerHTML = '<i class="fa-solid fa-pen text-amber-300"></i><span>Av Kaydını Düzenle</span>';
            document.getElementById('saveEntryBtnText').textContent = 'Değişiklikleri Kaydet';

            document.getElementById('entryId').value = entry.id;
            document.getElementById('entryDateTime').value = entry.dateTime;
            document.getElementById('entrySpot').value = entry.spot;
            document.getElementById('entryDiscipline').value = entry.discipline;
            document.getElementById('entrySpecies').value = entry.species;
            document.getElementById('entryCount').value = entry.count;
            document.getElementById('entrySize').value = entry.size || '';
            document.getElementById('entryLure').value = entry.lure;
            document.getElementById('entryWeather').value = entry.weather || '';
            document.getElementById('entryNotes').value = entry.notes || '';
            setStarRating(entry.rating || 4);

            if (entry.photo) {
                state.entryPhotoBase64 = entry.photo;
                document.getElementById('photoPreviewImg').src = entry.photo;
                document.getElementById('photoPreviewBox').classList.remove('hidden');
            } else {
                clearSelectedPhoto();
            }

            document.getElementById('journalFormWrapper').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        function askDeleteJournalEntry(id) {
            state.pendingDeleteId = id;
            document.getElementById('deleteConfirmModal').classList.remove('hidden');
            document.getElementById('confirmDeleteBtn').onclick = confirmDeleteJournalEntry;
        }

        function closeDeleteModal() {
            state.pendingDeleteId = null;
            document.getElementById('deleteConfirmModal').classList.add('hidden');
        }

        function confirmDeleteJournalEntry() {
            if (!state.pendingDeleteId) return;
            state.journalEntries = state.journalEntries.filter(e => e.id !== state.pendingDeleteId);
            saveJournalToStorage();
            closeDeleteModal();
            renderJournalStats();
            renderJournalList();
            showToast('Av kaydı silindi.', 'fa-trash-can text-rose-300');
        }

        function setJournalFilter(disc) {
            state.journalFilterDisc = disc;
            document.querySelectorAll('.jdisc-btn').forEach(btn => {
                const active = btn.getAttribute('data-jdisc') === disc;
                btn.className = active
                    ? 'jdisc-btn px-3 py-1.5 rounded-lg text-xs font-extrabold bg-cyan-400 text-slate-950 transition'
                    : 'jdisc-btn px-3 py-1.5 rounded-lg text-xs font-semibold text-cyan-100 transition';
            });
            renderJournalList();
        }

        function renderJournalStats() {
            const list = state.journalEntries;
            document.getElementById('statTotalTrips').textContent = list.length;

            const totalFish = list.reduce((sum, item) => sum + (Number(item.count) || 0), 0);
            document.getElementById('statTotalFish').textContent = `${totalFish} Adet`;

            if (list.length === 0) {
                document.getElementById('statBestSpot').textContent = 'Henüz Kayıt Yok';
                document.getElementById('statBestLure').textContent = 'Henüz Kayıt Yok';
                return;
            }

            // En çok balık alınan mera (balık toplamı 0 ise en çok gidilen mera)
            const spotScores = {};
            const lureScores = {};

            list.forEach(item => {
                const fishWeight = (Number(item.count) || 0) > 0 ? Number(item.count) : 0.25;
                if (item.spot) {
                    spotScores[item.spot] = (spotScores[item.spot] || 0) + fishWeight;
                }
                if (item.lure) {
                    lureScores[item.lure] = (lureScores[item.lure] || 0) + fishWeight;
                }
            });

            const bestSpot = Object.entries(spotScores).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';
            const bestLure = Object.entries(lureScores).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';

            document.getElementById('statBestSpot').textContent = bestSpot;
            document.getElementById('statBestLure').textContent = bestLure;
        }

        function escapeHtml(str) {
            return String(str || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
        }

        function openPhotoLightbox(entryId) {
            const entry = state.journalEntries.find(e => e.id === entryId);
            if (!entry || !entry.photo) return;
            document.getElementById('lightboxImg').src = entry.photo;
            document.getElementById('lightboxCaption').textContent = `${entry.spot} • ${entry.species} (${entry.count} Adet) • ${entry.lure}`;
            document.getElementById('photoLightbox').classList.remove('hidden');
        }

        function closePhotoLightbox() {
            document.getElementById('photoLightbox').classList.add('hidden');
            document.getElementById('lightboxImg').src = '';
        }

        function renderJournalList() {
            const container = document.getElementById('journalEntriesContainer');
            const search = (document.getElementById('journalSearchInput').value || '').toLowerCase().trim();
            const disc = state.journalFilterDisc;

            const filtered = state.journalEntries.filter(item => {
                const matchDisc = (disc === 'ALL' || item.discipline === disc);
                const haystack = `${item.spot} ${item.species} ${item.lure} ${item.notes} ${item.weather}`.toLowerCase();
                const matchSearch = !search || haystack.includes(search);
                return matchDisc && matchSearch;
            });

            if (filtered.length === 0) {
                container.innerHTML = `
                    <div class="md:col-span-2 sea-subcard rounded-2xl p-8 text-center flex flex-col items-center justify-center gap-3">
                        <div class="w-14 h-14 rounded-2xl bg-cyan-400/10 border border-cyan-300/25 flex items-center justify-center text-cyan-300 text-2xl">
                            <i class="fa-solid fa-book-open"></i>
                        </div>
                        <div>
                            <h4 class="text-sm sm:text-base font-extrabold text-white">Henüz Gösterilecek Av Kaydı Bulunmuyor</h4>
                            <p class="text-xs text-cyan-200/75 mt-1 max-w-md">Yukarıdaki <strong>"Yeni Av Kaydı Ekle"</strong> butonuna tıklayarak ilk avınızı, kullandığınız yemi ve o günkü hava şartlarını kaydedebilirsiniz.</p>
                        </div>
                    </div>
                `;
                return;
            }

            container.innerHTML = filtered.map(item => {
                let formattedDate = item.dateTime;
                try {
                    const dt = new Date(item.dateTime);
                    if (!isNaN(dt.getTime())) {
                        formattedDate = dt.toLocaleDateString('tr-TR', { day: '2-digit', month: 'long', year: 'numeric' }) +
                            ' • ' + dt.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
                    }
                } catch (e) {}

                const isZero = item.count === 0 || item.species.includes('Sıfır');
                const discBadgeColor = item.discipline === 'LRF'
                    ? 'bg-cyan-400/20 text-cyan-200 border-cyan-300/35'
                    : (item.discipline === 'Spin' ? 'bg-amber-400/20 text-amber-200 border-amber-300/35' : 'bg-emerald-400/20 text-emerald-200 border-emerald-300/35');

                let stars = '';
                const r = item.rating || 4;
                for (let i = 1; i <= 5; i++) {
                    stars += `<i class="fa-solid fa-star text-[11px] ${i <= r ? 'text-amber-300' : 'text-cyan-900'}"></i>`;
                }

                return `
                    <article class="sea-subcard rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-cyan-300/40 transition">
                        <div>
                            <!-- Kart Üst Satır -->
                            <div class="flex items-start justify-between gap-2">
                                <div>
                                    <div class="flex flex-wrap items-center gap-1.5">
                                        <span class="text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${discBadgeColor}">${escapeHtml(item.discipline)}</span>
                                        <span class="text-[11px] text-cyan-200/75"><i class="fa-regular fa-calendar mr-1"></i>${escapeHtml(formattedDate)}</span>
                                    </div>
                                    <h4 class="text-base font-extrabold text-white mt-1.5 flex items-center gap-1.5">
                                        <i class="fa-solid fa-location-dot text-cyan-300 text-xs"></i>
                                        <span>${escapeHtml(item.spot)}</span>
                                    </h4>
                                </div>
                                <div class="flex items-center gap-1 shrink-0">${stars}</div>
                            </div>

                            <!-- Yakalanan Balık & Boy Özeti -->
                            <div class="mt-3 flex flex-wrap items-center gap-2">
                                <span class="px-2.5 py-1 rounded-xl text-xs font-extrabold ${isZero ? 'bg-slate-800 text-slate-300 border border-slate-600/40' : 'bg-emerald-400/15 text-emerald-300 border border-emerald-300/30'}">
                                    <i class="fa-solid fa-fish mr-1"></i>${escapeHtml(item.species)} ${isZero ? '' : `• ${escapeHtml(String(item.count))} Adet`}
                                </span>
                                ${item.size ? `<span class="px-2.5 py-1 rounded-xl text-xs font-semibold bg-sky-950/80 text-amber-200 border border-amber-300/25"><i class="fa-solid fa-ruler mr-1"></i>${escapeHtml(item.size)}</span>` : ''}
                            </div>

                            <!-- Kullanılan Yem & Hava Rozetleri -->
                            <div class="mt-2.5 space-y-1.5 text-xs">
                                <div class="text-cyan-100 flex items-start gap-2">
                                    <i class="fa-solid fa-wand-magic-sparkles text-amber-300 mt-0.5"></i>
                                    <span><strong class="text-cyan-200">Yem/Takım:</strong> ${escapeHtml(item.lure)}</span>
                                </div>
                                ${item.weather ? `
                                <div class="text-cyan-200/80 flex items-start gap-2">
                                    <i class="fa-solid fa-wind text-cyan-300 mt-0.5"></i>
                                    <span>${escapeHtml(item.weather)}</span>
                                </div>` : ''}
                            </div>

                            <!-- Fotoğraf ve Av Notu -->
                            ${(item.photo || item.notes) ? `
                            <div class="mt-3 pt-2.5 border-t border-cyan-400/10 flex gap-3 items-start">
                                ${item.photo ? `
                                <button type="button" onclick="openPhotoLightbox('${item.id}')" class="shrink-0 group relative rounded-xl overflow-hidden border border-cyan-300/30">
                                    <img src="${escapeHtml(item.photo)}" alt="Av Fotoğrafı" class="w-16 h-16 object-cover group-hover:scale-105 transition">
                                    <span class="absolute inset-0 bg-slate-950/35 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs transition"><i class="fa-solid fa-magnifying-glass-plus"></i></span>
                                </button>` : ''}
                                ${item.notes ? `<p class="text-xs text-cyan-100/80 leading-relaxed whitespace-pre-line flex-1">${escapeHtml(item.notes)}</p>` : ''}
                            </div>` : ''}
                        </div>

                        <!-- Düzenle / Sil Alt Satır -->
                        <div class="flex items-center justify-end gap-2 pt-2 border-t border-cyan-400/10">
                            <button onclick="editJournalEntry('${item.id}')" class="px-2.5 py-1.5 rounded-lg sea-card hover:border-cyan-300 text-[11px] font-semibold text-cyan-100 flex items-center gap-1 transition">
                                <i class="fa-solid fa-pen text-[10px] text-cyan-300"></i> Düzenle
                            </button>
                            <button onclick="askDeleteJournalEntry('${item.id}')" class="px-2.5 py-1.5 rounded-lg sea-card hover:border-rose-400/60 text-[11px] font-semibold text-rose-200 flex items-center gap-1 transition">
                                <i class="fa-solid fa-trash-can text-[10px] text-rose-400"></i> Sil
                            </button>
                        </div>
                    </article>
                `;
            }).join('');
        }

        // JSON Yedekleme ve Yedekten Geri Yükleme
        function exportJournalJson() {
            if (state.journalEntries.length === 0) {
                showToast('Yedeklenecek av kaydı bulunmuyor.', 'fa-circle-info text-amber-300');
                return;
            }
            const payload = {
                app: 'Hobidaş Pusula',
                exportedAt: new Date().toISOString(),
                entries: state.journalEntries
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            const dateTag = new Date().toISOString().slice(0, 10);
            a.href = url;
            a.download = `hobidas-av-gunlugu-${dateTag}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast('Av günlüğünüz JSON dosyası olarak indirildi.', 'fa-download text-emerald-300');
        }

        function importJournalJson(event) {
            const file = event.target.files?.[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const parsed = JSON.parse(e.target.result);
                    const incoming = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.entries) ? parsed.entries : null);
                    if (!incoming) throw new Error('Geçersiz yedek formatı');

                    const existingIds = new Set(state.journalEntries.map(item => item.id));
                    let addedCount = 0;
                    incoming.forEach(entry => {
                        if (entry && entry.spot && entry.species) {
                            const safeEntry = safeJournalEntry(entry);
                            const safeId = safeEntry.id;
                            if (!existingIds.has(safeId)) {
                                state.journalEntries.push(safeEntry);
                                existingIds.add(safeId);
                                addedCount++;
                            }
                        }
                    });

                    state.journalEntries.sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));
                    saveJournalToStorage();
                    renderJournalStats();
                    renderJournalList();
                    showToast(`${addedCount} adet av kaydı başarıyla geri yüklendi!`, 'fa-circle-check text-emerald-300');
                } catch (err) {
                    showToast('Seçilen JSON dosyası okunamadı. Lütfen geçerli bir Hobidaş Pusula yedeği seçin.', 'fa-triangle-exclamation text-rose-300');
                } finally {
                    event.target.value = '';
                }
            };
            reader.readAsText(file);
        }

        /* ------------------------------------------------------------------
           9. DERİN DENİZ ARKA PLAN ANİMASYONU (YÜZEN BALIK SÜRÜSÜ & KABARCIKLAR)
        ------------------------------------------------------------------ */
        function initOceanCanvas() {
            const canvas = document.getElementById('oceanCanvas');
            const ctx = canvas.getContext('2d');
            let width = window.innerWidth;
            let height = window.innerHeight;

            const fishes = [];
            const bubbles = [];

            function resize() {
                width = window.innerWidth;
                height = window.innerHeight;
                canvas.width = width;
                canvas.height = height;
            }
            window.addEventListener('resize', resize);
            resize();

            const fishCount = width < 640 ? 12 : 22;
            for (let i = 0; i < fishCount; i++) {
                const dir = Math.random() > 0.45 ? 1 : -1;
                fishes.push({
                    x: Math.random() * width,
                    y: 70 + Math.random() * (height - 140),
                    size: 9 + Math.random() * 17,
                    speed: (0.25 + Math.random() * 0.55) * dir,
                    dir: dir,
                    wobble: Math.random() * Math.PI * 2,
                    wobbleSpeed: 0.02 + Math.random() * 0.025,
                    opacity: 0.08 + Math.random() * 0.14
                });
            }

            const bubbleCount = width < 640 ? 18 : 32;
            for (let i = 0; i < bubbleCount; i++) {
                bubbles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    r: 1.2 + Math.random() * 3.2,
                    speedY: 0.25 + Math.random() * 0.6,
                    drift: Math.random() * Math.PI * 2,
                    opacity: 0.12 + Math.random() * 0.22
                });
            }

            function drawFish(f) {
                ctx.save();
                ctx.translate(f.x, f.y + Math.sin(f.wobble) * 5);
                ctx.scale(f.dir, 1);

                ctx.fillStyle = `rgba(125, 211, 252, ${f.opacity})`;
                ctx.beginPath();
                // Gövde
                ctx.moveTo(f.size, 0);
                ctx.quadraticCurveTo(0, -f.size * 0.52, -f.size, 0);
                ctx.quadraticCurveTo(0, f.size * 0.52, f.size, 0);
                ctx.fill();

                // Kuyruk yüzgeci (salınımlı)
                const tailSwing = Math.sin(f.wobble * 2.2) * (f.size * 0.16);
                ctx.beginPath();
                ctx.moveTo(-f.size * 0.88, 0);
                ctx.lineTo(-f.size * 1.45, -f.size * 0.42 + tailSwing);
                ctx.lineTo(-f.size * 1.3, 0);
                ctx.lineTo(-f.size * 1.45, f.size * 0.42 + tailSwing);
                ctx.closePath();
                ctx.fill();

                ctx.restore();
            }

            function animateOcean() {
                ctx.clearRect(0, 0, width, height);

                // Kabarcıklar
                for (const b of bubbles) {
                    b.y -= b.speedY;
                    b.drift += 0.015;
                    const bx = b.x + Math.sin(b.drift) * 8;
                    if (b.y < -10) {
                        b.y = height + 10;
                        b.x = Math.random() * width;
                    }
                    ctx.beginPath();
                    ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(186, 230, 253, ${b.opacity})`;
                    ctx.fill();
                }

                // Balık sürüleri
                for (const f of fishes) {
                    f.x += f.speed;
                    f.wobble += f.wobbleSpeed;
                    if (f.dir === 1 && f.x > width + 50) f.x = -50;
                    if (f.dir === -1 && f.x < -50) f.x = width + 50;
                    drawFish(f);
                }

                requestAnimationFrame(animateOcean);
            }

            animateOcean();
        }

        /* ------------------------------------------------------------------
           10. BAŞLATMA (WINDOW ONLOAD)
        ------------------------------------------------------------------ */
        function bootHobidasPusula() {
            
            renderDistrictChips();
            initMap();
            loadJournalFromStorage();
            setStarRating(4);

            // Keep an explicit selection if the map loads after GPS or a deep link.
            const nearestSpots = getSpotsSortedByDistance();
            if (!state.mapSpotChosen24) state.selectedSpot = nearestSpots[0] || SPOTS_DB[0];
            renderSpotList();
            updateMapVisuals();
            refreshMapSize();
            fetchSpotWeather(state.selectedSpot);
        }

