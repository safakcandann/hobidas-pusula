"""Hobidaş Pusula · GBIF Türkiye tür kanıtı.

GBIF (https://www.gbif.org) açık tür gözlem API'sinden Türkiye'deki kayıt sayılarını çeker:
- Deniz türleri: Karadeniz, Marmara, Ege, Akdeniz kutuları (country=TR ile)
- Tatlı su türleri: il (GADM düzey 1) → 7 coğrafi bölge

Çıktı: gbif-presence.js (window.HP_GBIF). Uygulama çalışırken GBIF'e istek atılmaz.
Kayıt olmaması türün olmadığı anlamına gelmez; yalnız kanıt olarak kullanılır.
Kullanım: python backend/gbif_presence.py   (anahtar gerekmez, ~3 dk)
Lisans: GBIF kayıtları CC0 / CC BY / CC BY-NC. Yalnız sayı kullanılır, kayıt içeriği saklanmaz.
"""
import json, re, time, unicodedata, urllib.parse, urllib.request
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
API = "https://api.gbif.org/v1"
UA = {"User-Agent": "hobidas-pusula-data-script"}

SEAS = {  # GBIF WKT: saat yönünün tersine sıralı köşeler (boylam enlem)
    "karadeniz": "POLYGON((27.4 41.15,30.0 41.15,30.0 40.95,41.6 40.95,41.6 42.3,27.4 42.3,27.4 41.15))",
    "marmara": "POLYGON((26.2 40.0,30.0 40.0,30.0 41.15,26.2 41.15,26.2 40.0))",
    "ege": "POLYGON((25.0 36.6,28.4 36.6,28.4 40.0,25.0 40.0,25.0 36.6))",
    "akdeniz": "POLYGON((28.4 35.8,36.3 35.8,36.3 37.1,28.4 37.1,28.4 35.8))",
}
PROVINCES = {  # season-seed.js ile aynı
    "marmara": "Edirne Kırklareli Tekirdağ İstanbul Kocaeli Sakarya Yalova Bursa Bilecik Balıkesir Çanakkale",
    "ege": "İzmir Manisa Aydın Denizli Muğla Uşak Kütahya Afyonkarahisar",
    "akdeniz": "Antalya Isparta Burdur Mersin Adana Osmaniye Hatay Kahramanmaraş",
    "ic": "Ankara Konya Karaman Aksaray Niğde Nevşehir Kırşehir Kırıkkale Yozgat Kayseri Sivas Çankırı Eskişehir",
    "karadeniz": "Düzce Bolu Zonguldak Bartın Karabük Kastamonu Sinop Samsun Amasya Tokat Çorum Ordu Giresun Trabzon Rize Artvin Gümüşhane Bayburt",
    "dogu": "Erzurum Erzincan Kars Ardahan Ağrı Iğdır Van Muş Bitlis Bingöl Tunceli Elazığ Malatya Hakkari",
    "gda": "Gaziantep Kilis Adıyaman Şanlıurfa Diyarbakır Mardin Batman Siirt Şırnak",
}
ALIASES = {"afyon": "afyonkarahisar", "k. maras": "kahramanmaras", "kinkkale": "kirikkale", "zinguldak": "zonguldak"}


def key(text):
    t = unicodedata.normalize("NFD", str(text).replace("ı", "i").replace("İ", "I")).encode("ascii", "ignore").decode().lower().strip()
    return ALIASES.get(t, t)


REGION_OF = {key(p): r for r, names in PROVINCES.items() for p in names.split()}


def get(path, **params):
    url = f"{API}/{path}?{urllib.parse.urlencode(params)}"
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                time.sleep(0.25)  # nazik kullanım
                return json.load(r)
        except Exception:
            time.sleep(2 * (attempt + 1))
    raise RuntimeError("GBIF isteği başarısız: " + url)


def fish():
    text = (ROOT / "fish-catalog.js").read_text(encoding="utf-8")
    rows = re.findall(r'\["([a-z]+)","([^"]+)","([^"]+)",([01])', text)
    return [(i, n, latin, f == "1") for i, n, latin, f in rows]


gadm_names = {}


def province(gid):
    if gid not in gadm_names:
        try:
            gadm_names[gid] = get(f"geocode/gadm/{gid}").get("name", "")
        except RuntimeError:
            gadm_names[gid] = ""
    return gadm_names[gid]


def main():
    base = {"country": "TR", "hasGeospatialIssue": "false", "occurrenceStatus": "PRESENT", "limit": 0}
    out, unknown = {}, set()
    for sid, name, latin, fresh in fish():
        m = get("species/match", name=latin, strict="true")
        if m.get("matchType") not in ("EXACT",) or not m.get("usageKey"):
            print("eşleşmedi:", sid, latin)
            continue
        tk = m["usageKey"]
        total = get("occurrence/search", taxonKey=tk, **base)["count"]
        regions = {}
        if fresh:
            facets = get("occurrence/search", taxonKey=tk, facet="gadmLevel1Gid", facetLimit=100, **base)["facets"]
            for c in (facets[0]["counts"] if facets else []):
                r = REGION_OF.get(key(province(c["name"])))
                if r:
                    regions[r] = regions.get(r, 0) + c["count"]
                else:
                    unknown.add(province(c["name"]))
        else:
            for sea, wkt in SEAS.items():
                regions[sea] = get("occurrence/search", taxonKey=tk, geometry=wkt, **base)["count"]
        out[sid] = {"key": tk, "total": total, "regions": regions}
        print(f"{sid:12} {total:6} {regions}")
    if unknown:
        print("bölgeye eşlenemeyen il adları:", sorted(unknown))
    data = {"source": "GBIF.org occurrence search (country=TR)", "retrieved": date.today().isoformat(),
            "note": "Kayıt sayısıdır; tür bolluğu veya yokluğu değildir.", "species": out}
    js = ("/* Otomatik üretildi: python backend/gbif_presence.py · GBIF.org · elle düzenlemeyin */\n"
          "(function(g){g.HP_GBIF=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) +
          ";if(typeof module!=='undefined')module.exports=g.HP_GBIF})(typeof globalThis!=='undefined'?globalThis:this);\n")
    (ROOT / "gbif-presence.js").write_text(js, encoding="utf-8")
    print("yazıldı:", ROOT / "gbif-presence.js", len(out), "tür")


if __name__ == "__main__":
    main()
