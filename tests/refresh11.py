import json, runpy, tempfile, time
from pathlib import Path
from unittest.mock import patch, Mock
main=runpy.run_path('backend/conditions.py')['main']
with tempfile.TemporaryDirectory() as folder:
    target=Path(folder)/'conditions10.json'
    current={'at':int(time.time()*1000)}
    model=Mock(return_value=[current])
    bio=Mock(return_value=[current])
    with patch.dict(main.__globals__,TARGET=target,marine=model,biology=bio,stations=lambda:[current]), patch.dict('os.environ', {'HP_REQUIRE_MARINE':'1'},clear=True) as env:
        try:
            main()
        except SystemExit as e:
            assert 'credentials' in str(e)
        else:
            raise AssertionError()
        env.update(COPERNICUSMARINE_SERVICE_USERNAME='test',COPERNICUSMARINE_SERVICE_PASSWORD='test')
        main()
        main()
        assert model.call_count==bio.call_count==1
        bio.side_effect=ValueError()
        recent={'at':current['at']-86400000}
        target.write_text(json.dumps({'marine':[recent]}))
        model.return_value=[]
        try:
            main()
        except SystemExit as e:
            assert 'Partial refresh: marine' in str(e)
        else:
            raise AssertionError()
        assert json.loads(target.read_text())=={'marine':[recent],'stations':[current],'biology':[]}
print('Refresh checks OK')
