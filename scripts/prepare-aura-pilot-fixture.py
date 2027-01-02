import json
from pathlib import Path
# This entry and package ID are changed only inside the ephemeral CI checkout.
p=Path('package.json')
d=json.loads(p.read_text())
d['main']='./tests/native/aura-pilot-entry.tsx'
p.write_text(json.dumps(d,indent=2)+'\n')
p=Path('app.json')
d=json.loads(p.read_text())
d['expo']['android']['package']='com.manasvi0523.zenith.cipilot'
d['expo']['name']='Zenith CI fixture'
p.write_text(json.dumps(d,indent=2)+'\n')
