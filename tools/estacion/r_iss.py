import sys,os;sys.path.insert(0,'/tmp/bl')
from base import *
A=[int(x) for x in sys.argv[1:]];N=41
s,e,d=escena('/tmp/gt/iss.glb',36,760,420);camara(s,max(d)*3.0,85);sol(s,(-.45,-.75,.5),5.2);tierra(s,.42)
os.makedirs('/tmp/bl/iss',exist_ok=True)
for i in (A or range(N)):
    a=(i/(N-1)-.5)*2;e.rotation_euler=(math.radians(27+2.5*a),math.radians(7-2*a),math.radians(-62+11*a));s.render.filepath=f'/tmp/bl/iss/{i:03d}.png';bpy.ops.render.render(write_still=True)
