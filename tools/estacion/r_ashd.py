import sys,os;sys.path.insert(0,'/tmp/bl')
from emu import *
A=[int(x) for x in sys.argv[1:]];N=180
s,e,d=astronauta(340,394,24);camara(s,max(d)*2.75,85);sol(s,(-.45,-.75,.5),3.5);tierra(s,.42)
os.makedirs('/tmp/bl/ashd',exist_ok=True)
for i in (A or range(N)):
    e.rotation_euler=(Matrix.Rotation(math.radians(14),3,'X')@Matrix.Rotation(math.radians(-9),3,'Y')@Matrix.Rotation(2*math.pi*i/N,3,'Z')).to_euler();s.render.filepath=f'/tmp/bl/ashd/{i:03d}.png';bpy.ops.render.render(write_still=True)
