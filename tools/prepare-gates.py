"""Run blender -b Gates.blend -P tools/prepare-gates.py to refresh the pub cast member."""
from pathlib import Path
import json, struct
tints = {}
from collections import defaultdict
import bpy

arm = bpy.data.objects['Gates']
bpy.context.view_layer.objects.active = arm
# The inn uses the shared 26-matrix cast shader. Only the four moving
# knuckles on the free hand need separate joints. Reserve one for speech.
animated = {curve.data_path.split('"')[1] for action in bpy.data.actions
            for curve in action.fcurves if curve.data_path.startswith('pose.bones["')}
fold = {}
for side in ('.L', '.R'):
    for bone in arm.data.bones['Hand'+side].children_recursive:
        if bone.name in animated or bone.name == 'Tankard':
            continue
        parent = bone.parent
        while parent.name not in animated and parent.name != 'Hand'+side:
            parent = parent.parent
        fold[bone.name] = parent.name

def simplify_materials(obj):
    # Cast batches support one tint per texture. Keep the different linen
    # dyes and leather finishes in separate batches, using linear colors.
    mesh = obj.data
    attr = mesh.color_attributes.get('COLOR_0')
    if not attr:
        return
    assert attr.domain == 'POINT'
    batches = defaultdict(list)
    for face in mesh.polygons:
        name = mesh.materials[face.material_index].name
        r, g, b, _ = attr.data[face.vertices[0]].color
        dye = ''
        if name == 'Woven linen':
            dye = 'dark' if r < .10 else 'ochre' if g < r*.5 else 'cream'
        elif name == 'Tanned hide':
            dye = 'edge' if r > .66 else 'apron' if r > .40 else 'strap'
        batches[face.material_index, dye].append(face)
    originals = list(mesh.materials)
    mesh.materials.clear()
    for (slot, dye), faces in batches.items():
        mat = originals[slot].copy()
        mesh.materials.append(mat)
        colors = [attr.data[i].color for f in faces for i in f.vertices]
        avg = [sum(c[k] for c in colors)/len(colors) for k in range(3)]
        nodes = mat.node_tree.nodes
        mix = next(n for n in nodes if n.type == 'MIX_RGB')
        rgb = mix.inputs[1]
        if rgb.is_linked:
            vertex = mix.inputs[2]
            mat.node_tree.links.remove(vertex.links[0])
            vertex.default_value = (*avg, 1)
            tints[mat.name] = [*avg, 1]
        else:
            base = next(n for n in nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color']
            mat.node_tree.links.remove(base.links[0])
            base.default_value = (*[avg[k]*rgb.default_value[k] for k in range(3)], 1)
        for f in faces:
            f.material_index = len(mesh.materials)-1
    mesh.color_attributes.remove(attr)

for obj in arm.children:
    if obj.type != 'MESH':
        continue
    groups = obj.vertex_groups
    for src, dest in fold.items():
        if src not in groups:
            continue
        target = groups.get(dest) or groups.new(name=dest)
        old = groups[src]
        for v in obj.data.vertices:
            amount = sum(w.weight for w in v.groups if w.group == old.index)
            if amount:
                target.add([v.index], amount, 'ADD')
        groups.remove(old)
    simplify_materials(obj)
    part = obj.name.split(' | ')[1]
    mod = obj.modifiers.new('Pub mesh', 'DECIMATE')
    mod.ratio = dict(Head=.63, Hair=.73, Skin=.75, Tankard=.52,
                     Fittings=.42, Clothing=.54)[part]
    obj.modifiers.move(len(obj.modifiers)-1, 0)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.context.view_layer.objects.active = arm

bpy.ops.object.mode_set(mode='EDIT')
for name in fold:
    arm.data.edit_bones.remove(arm.data.edit_bones[name])
bpy.ops.object.mode_set(mode='OBJECT')
assert len(arm.data.bones) <= 25
for im in bpy.data.images:
    if im.source != 'FILE':
        continue
    w, h = im.size
    # The software terrain sampler reserves width 2048 for its relief maps.
    limit = 1920 if im.name == 'face.png' else 768 if im.name == 'bib.png' else 512
    if max(w, h) > limit:
        im.scale(round(w*limit/max(w,h)), round(h*limit/max(w,h)))
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'dist'/'Gates.glb'),
                          export_apply=False, export_image_format='JPEG', export_image_quality=91,
                          export_vertex_color='NONE', export_animation_mode='ACTIONS',
                          export_optimize_animation_keep_anim_armature=False,
                          export_frame_range=False)

# Blender 4.3 drops the constant factor on a multiply node with a texture
# in slot one. Store it explicitly without duplicating image data.
file = Path(__file__).resolve().parents[1]/'dist'/'Gates.glb'
raw = file.read_bytes()
end = 20 + struct.unpack_from('<I', raw, 12)[0]
model = json.loads(raw[20:end])
for mat in model['materials']:
    if mat['name'] in tints:
        mat['pbrMetallicRoughness']['baseColorFactor'] = tints[mat['name']]
data = json.dumps(model, separators=(',', ':')).encode()
data += b' ' * (-len(data) % 4)
file.write_bytes(raw[:8] + struct.pack('<II', 20+len(data)+len(raw)-end, len(data))
                 + b'JSON' + data + raw[end:])
