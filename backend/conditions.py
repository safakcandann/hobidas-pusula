"""Build conditions10.json outside the browser. Only public spot IDs are read."""
import json, math, os, sys, time
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
TARGET = Path(os.environ.get('HP_CONDITIONS_TARGET', ROOT / 'conditions10.json'))
API = 'https://aviationweather.gov/api/data/metar?bbox=35,25,43,45&format=json'

def clean(rows, now):
    result = []
    for r in rows:
        try:
            ts = int(r['obsTime'])
            lat, lon, temp, speed = [float(r[k]) for k in ('lat','lon','temp','wspd')]
            if (0 <= now-ts <= 7200 and 35<=lat<=43 and 25<=lon<=45 and
                -60<=temp<=60 and 0<=speed<=200 and len(r['icaoId'])==4):
                result.append(dict(id=r['icaoId'], at=ts*1000, lat=lat, lon=lon,
                                   temp=temp, wind=round(speed*1.852,1)))
        except (TypeError, ValueError, KeyError):
            continue
    return result

def stations():
    request = Request(API, headers={'User-Agent':'Hobidas-Pusula/10 station-reader'})
    with urlopen(request, timeout=25) as r:
        return clean(json.load(r),time.time())

def marine():
    import copernicusmarine as cm
    import numpy as np
    import xarray as xr
    day = datetime.now(timezone.utc).strftime('%Y-%m-%d')
    layers = []
    for part, names in [('cur',['uo','vo']),('thetao',['thetao']),('so',['so'])]:
        dataset = cm.open_dataset(
            dataset_id=f'cmems_mod_glo_phy-{part}_anfc_0.083deg_P1D-m',
            variables=names, minimum_longitude=25, maximum_longitude=45,
            minimum_latitude=35, maximum_latitude=43, minimum_depth=0, maximum_depth=1,
            start_datetime=day+'T00:00:00', end_datetime=day+'T23:59:59')
        layers.append(dataset.isel(depth=0,drop=True).load())
    ds = xr.merge(layers, join='exact').isel(time=0)
    valid = int(ds.time.values.astype('datetime64[s]').astype(int))*1000
    if valid > time.time()*1000:
        raise ValueError('Future model time')
    rows=[]
    for i,j in zip(*np.where(np.isfinite(ds.thetao.transpose('latitude','longitude').values))):
        item=ds.isel(latitude=int(i),longitude=int(j))
        t,s,u,v=[float(item[k]) for k in ('thetao','so','uo','vo')]
        if -5<t<45 and 0<=s<50 and math.hypot(u,v)<8:
            rows.append(dict(at=valid, lat=round(float(item.latitude),5),
                             lon=round(float(item.longitude),5), temp=round(t,2),
                             salt=round(s,2), speed=round(math.hypot(u,v),3),
                             direction=round(math.degrees(math.atan2(u,v)))%360 if math.hypot(u,v)>=0.001 else None))
    return rows

def biology():
    """Regional offshore surface model, separate from shoreline observations."""
    import copernicusmarine as cm
    import numpy as np
    import xarray as xr
    day = datetime.now(timezone.utc).strftime('%Y-%m-%d')
    layers = []
    for part, name, unit in [('pft','chl','mgm-3'),('bio','o2','mmolm-3'),('optics','kd','m-1')]:
        ds = cm.open_dataset(
            dataset_id=f'cmems_mod_glo_bgc-{part}_anfc_0.25deg_P1D-m',
            minimum_longitude=25, maximum_longitude=45,
            minimum_latitude=35, maximum_latitude=43,
            start_datetime=day+'T00:00:00', end_datetime=day+'T23:59:59')
        try:
            matches = [k for k in ds.data_vars if k == name or
                       (name == 'kd' and 'attenuation' in str(ds[k].attrs.get('long_name','')).lower())]
            if len(matches) != 1:
                raise ValueError('Unexpected variables')
            a = ds[matches[0]]
            units = a.attrs.get('units','').lower().replace(' ','').replace('^','').replace('**','')
            if units != unit:
                raise ValueError('Unexpected units')
            if 'depth' in a.dims:
                if not 0 <= float(a.depth[0]) <= 2:
                    raise ValueError('Missing surface')
                a = a.isel(depth=0,drop=True)
            layers.append(a.rename(name).transpose('time','latitude','longitude').load())
        finally:
            ds.close()
    ds = xr.merge(layers,join='exact').isel(time=0)
    at = int(ds.time.values.astype('datetime64[s]').astype(int))*1000
    if not 0 <= time.time()*1000-at < 129600000:
        raise ValueError('Invalid model date')
    rows = []
    for i,j in zip(*np.where(np.isfinite(ds.chl.values))):
        chl,o2,kd = (float(ds[k].values[i,j]) for k in ('chl','o2','kd'))
        if 0 <= chl < 500 and 0 <= o2 < 1000 and 0 <= kd < 100:
            rows.append(dict(at=at,lat=round(float(ds.latitude[i]),5),lon=round(float(ds.longitude[j]),5),
                             chl=round(chl,3),o2=round(o2,2),kd=round(kd,4)))
    return rows

def main():
    data=json.loads(TARGET.read_text()) if TARGET.exists() else {}
    updated=False
    failed=[]
    user=os.getenv('COPERNICUSMARINE_SERVICE_USERNAME')
    password=os.getenv('COPERNICUSMARINE_SERVICE_PASSWORD')
    required=os.getenv('HP_REQUIRE_MARINE')=='1'
    if (required or user or password) and not (user and password):
        raise SystemExit('Incomplete Copernicus credentials')
    for key,fn,ttl in [('stations',stations,7200),('marine',marine,129600),('biology',biology,129600)]:
        data[key]=[r for r in data.get(key,[]) if 0<=time.time()-r['at']/1000<ttl]
        if key!='stations' and (not user or
            (data[key] and datetime.fromtimestamp(data[key][0]['at']/1000,timezone.utc).date()==datetime.now(timezone.utc).date())):
            continue
        try:
            rows=fn()
            if not rows:
                raise ValueError('No usable records')
            if data[key] and max(r['at'] for r in rows)<max(r['at'] for r in data[key]):
                raise ValueError('Older snapshot')
            data[key]=rows
            updated=True
        except Exception as exc:
            if key!='biology':
                failed.append(key)
            else:
                print('::warning::Regional biology unavailable')
            print(key,type(exc).__name__,file=sys.stderr)
    if not updated:
        raise SystemExit('No fresh data received')
    tmp=TARGET.with_suffix('.tmp')
    tmp.write_text(json.dumps(data,allow_nan=False,separators=(',',':')))
    tmp.replace(TARGET)
    if failed:
        raise SystemExit('Partial refresh: '+','.join(failed))

if __name__=='__main__':
    main()
