import sys,os;sys.path.insert(0,'/tmp/bl')
from base import *
s,e,d=escena('/tmp/gt/iss.glb',72,2400,1326);camara(s,max(d)*3.0,85);sol(s,(-.45,-.75,.5),5.2);tierra(s,.42)
e.rotation_euler=(math.radians(27),math.radians(7),math.radians(-62));s.render.filepath='/tmp/bl/iss_hd.png';bpy.ops.render.render(write_still=True)
