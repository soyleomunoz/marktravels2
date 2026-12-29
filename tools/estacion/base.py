import bpy,math,sys,time
from mathutils import Vector,Matrix
def escena(glb,samples,w,h):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=glb)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=samples;s.cycles.use_denoising=True;s.cycles.max_bounces=4;s.render.film_transparent=True
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.use_persistent_data=True
    s.view_settings.view_transform='AgX'
    W=bpy.data.worlds.new('w');s.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.30,.45,.75,1);W.node_tree.nodes['Background'].inputs[1].default_value=.09
    ms=[o for o in s.objects if o.type=='MESH'];lo=Vector((1e9,)*3);hi=-lo
    for o in ms:
        for c in o.bound_box:
            v=o.matrix_world@Vector(c)
            for i in range(3): lo[i]=min(lo[i],v[i]);hi[i]=max(hi[i],v[i])
    e=bpy.data.objects.new('giro',None);s.collection.objects.link(e);e.location=(lo+hi)/2;bpy.context.view_layer.update()
    for o in list(s.objects):
        if o.parent is None and o is not e: m=o.matrix_world.copy();o.parent=e;o.matrix_parent_inverse=e.matrix_world.inverted();
    e.location=(0,0,0)
    print('dims',hi-lo,len(ms),sum(len(o.data.polygons) for o in ms),flush=True)
    return s,e,hi-lo
def camara(s,dist,lens,dirv=(0,-1,0)):
    c=bpy.data.cameras.new('c');c.lens=lens;c.clip_end=1e6;o=bpy.data.objects.new('c',c);s.collection.objects.link(o);d=Vector(dirv).normalized();o.location=d*dist;o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();s.camera=o;return o
def sol(s,dirv,fuerza,color=(1,.97,.92),ang=.6):
    l=bpy.data.lights.new('sol','SUN');l.energy=fuerza;l.color=color;l.angle=math.radians(ang);o=bpy.data.objects.new('sol',l);s.collection.objects.link(o);o.rotation_euler=(-Vector(dirv)).to_track_quat('-Z','Y').to_euler();return o
def tierra(s,f=.55): # la Tierra abajo: ilumina de azul las sombras y se refleja en el visor; arriba, espacio negro
    nt=s.world.node_tree;bg=nt.nodes['Background'];N=nt.nodes.new;L=nt.links.new
    tc=N('ShaderNodeTexCoord');sp=N('ShaderNodeSeparateXYZ');L(tc.outputs['Generated'],sp.inputs[0])
    r=N('ShaderNodeValToRGB');c=r.color_ramp;c.elements[0].position=0;c.elements[0].color=(.10,.24,.55,1);c.elements[1].position=1;c.elements[1].color=(0.002,.003,.005,1)
    for p,k in((.40,(.16,.36,.72,1)),(.455,(.55,.75,1,1)),(.47,(.02,.04,.09,1))): e=c.elements.new(p);e.color=k
    m=N('ShaderNodeMath');m.operation='MULTIPLY_ADD';m.inputs[1].default_value=.5;m.inputs[2].default_value=.5;L(sp.outputs['Z'],m.inputs[0]);L(m.outputs[0],r.inputs[0])
    n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=5;n.inputs['Detail'].default_value=9;L(tc.outputs['Generated'],n.inputs['Vector'])
    q=N('ShaderNodeValToRGB');q.color_ramp.elements[0].position=.5;q.color_ramp.elements[1].position=.68;L(n.outputs[0],q.inputs[0])
    lt=N('ShaderNodeMath');lt.operation='LESS_THAN';lt.inputs[1].default_value=-.1;L(sp.outputs['Z'],lt.inputs[0]);mu=N('ShaderNodeMath');mu.operation='MULTIPLY';L(lt.outputs[0],mu.inputs[0]);L(q.outputs[0],mu.inputs[1])
    x=N('ShaderNodeMix');x.data_type='RGBA';L(mu.outputs[0],x.inputs[0]);L(r.outputs[0],x.inputs[6]);x.inputs[7].default_value=(.8,.86,.95,1);L(x.outputs[2],bg.inputs[0]);bg.inputs[1].default_value=f
