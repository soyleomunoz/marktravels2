from base import *
import bmesh
def astronauta(w,h,samples):
    s,e,d=escena('/tmp/gt/emu.glb',samples,w,h)
    for o in [o for o in s.objects if o.type=='MESH']:
        me=o.data
        if me.has_custom_normals:
            bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.mesh.customdata_custom_splitnormals_clear()
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=max(d)*1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();me.shade_smooth()
        try: me.set_sharp_from_angle(angle=math.radians(38))
        except Exception as x: print(x)
    for m in bpy.data.materials:
        if not m.node_tree: continue
        nt=m.node_tree;b=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None)
        if not b: continue
        a=b.inputs['Alpha']
        for l in list(a.links): nt.links.remove(l)
        a.default_value=1
        for k in ('Metallic','Roughness','Normal'):
            for l in list(b.inputs[k].links): nt.links.remove(l)
        c=b.inputs['Base Color'];v=list(c.default_value)[:3];linked=c.is_linked
        b.inputs['Metallic'].default_value=0;b.inputs['Roughness'].default_value=.82
        for k in ('Emission Strength','Transmission Weight'):
            if k in b.inputs: b.inputs[k].default_value=0
        if not linked and v[0]>v[2]*1.6 and v[0]>.25 and v[1]>.2: # visor
            print('VISOR',m.name,v);c.default_value=(.95,.62,.2,1);b.inputs['Metallic'].default_value=1;b.inputs['Roughness'].default_value=.07
        elif not linked and min(v)>.35:
            c.default_value=(.86,.86,.84,1)
            n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=9;n.inputs['Detail'].default_value=8;g=nt.nodes.new('ShaderNodeTexCoord');bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.35;bp.inputs['Distance'].default_value=max(d)*.006
            nt.links.new(g.outputs['Object'],n.inputs['Vector']);nt.links.new(n.outputs[0],bp.inputs['Height']);nt.links.new(bp.outputs[0],b.inputs['Normal'])
        print(m.name.split(':')[-1],[round(x,2) for x in v],linked)
    return s,e,d
