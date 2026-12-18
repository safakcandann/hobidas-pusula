import json,re
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlencode
base=Path(__file__).resolve().parents[1]
src=(base/'atlas994.js').read_text()
api=src.splitlines()[1].split(' ')[1]+'/query?'
points={int(m[1]):(float(m[2]),float(m[3])) for m in re.finditer(r'^\[(\d+),([.\d]+),([.\d]+),',src,re.M)}
assert len(points)>600
found=set()
for i in range(0,len(points),180):
    ids=list(points)[i:i+180]
    url=api+urlencode(dict(where='GDW_ID IN ('+','.join(map(str,ids))+')',outFields='GDW_ID',outSR=4326,returnGeometry='true',f='json'))
    with urlopen(url,timeout=35) as r:
        for f in json.load(r)['features']:
            k=f['attributes']['GDW_ID']
            lat,lon=points[k]
            if abs(f['geometry']['y']-lat)<0.000002 and abs(f['geometry']['x']-lon)<0.000002:
                found.add(k)
print('Coordinates matched:',len(found),'of',len(points))
if found:(base/'gdw10.json').write_text(json.dumps(sorted(found)))
