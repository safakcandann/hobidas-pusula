"""Audit the exact scientific names. Never infer distribution from a taxon."""
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen
import json,datetime,time
base=Path(__file__).resolve().parents[1]
fish=json.loads((base/'fish-catalog.js').read_text().split('=',1)[1].strip().rstrip(';'))
api='https://www.marinespecies.org/rest/AphiaRecordsByNames?like=false&marine_only=false&'
out={}
for offset in range(0,len(fish),20):
    group=fish[offset:offset+20]
    try:
        with urlopen(api+'&'.join('scientificnames%5B%5D='+quote(r[2]) for r in group),timeout=20) as res:
            result=json.load(res)
        for row,records in zip(group,result):
            for x in records or []:
                if x['scientificname']==row[2] and x['status']=='accepted':
                    out[row[0]]={'name':row[2],'url':'https://www.marinespecies.org/aphia.php?p=taxdetails&id='+str(int(x['AphiaID'])),'date':datetime.date.today().isoformat()}
                    break
    except Exception as exc:
        print(type(exc).__name__)
    time.sleep(1)
print(len(out),len(fish))
if out:
    (base/'taxonomy10.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
