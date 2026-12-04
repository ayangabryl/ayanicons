# The trailer's spatial-sound shot, rendered in Blender from the sounds themselves (promo/media/spatial.json, written by build.ts).
# A pair of headphones inside a wire sphere. The headphones' own clicks light the left ear cup, then the right, each with its
# own channel's level; then each travelling sound is a light on the ring, placed where its sound sits between left and right.
# Run from the repo root: /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python promo/spatial.py
import bpy, json, math, os
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'media', 'spatial.json')))
FPS, FROM, FRAMES = D['fps'], D['from'], D['frames']
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
sc = bpy.context.scene
for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try: sc.render.engine = eng; break
    except TypeError: pass
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
sc.render.fps = FPS
sc.frame_start, sc.frame_end = 0, FRAMES - 1
sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except TypeError: pass
sc.render.image_settings.file_format = 'JPEG'
sc.render.image_settings.quality = 92
sc.render.filepath = os.path.join(HERE, 'media', 'spatial', '####')
world = bpy.data.worlds.new('W'); sc.world = world; world.use_nodes = True
next(n for n in world.node_tree.nodes if n.type == 'BACKGROUND').inputs[0].default_value = (0.003, 0.003, 0.005, 1)

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)

def mat(name, col, rough=0.25, coat=1.0, emit=None, strength=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value = (*col, 1)
    p.inputs['Roughness'].default_value = rough
    if 'Coat Weight' in p.inputs: p.inputs['Coat Weight'].default_value = coat
    if emit:
        p.inputs['Emission Color'].default_value = (*emit, 1); p.inputs['Emission Strength'].default_value = strength
    return m, p

PURPLE = lin('#8338ec')
body, _ = mat('purple', PURPLE, rough=0.3)
cu = bpy.data.curves.new('band', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.11; cu.bevel_resolution = 8
sp = cu.splines.new('POLY'); N = 48; sp.points.add(N)
for i in range(N + 1):
    a = math.pi * i / N
    sp.points[i].co = (-1.35 * math.cos(a), 0, 1.35 * math.sin(a) - 0.1, 1)
band = bpy.data.objects.new('band', cu); sc.collection.objects.link(band); band.data.materials.append(body)
cups = {}
for side, sx in (('l', -1), ('r', 1)):
    m, p = mat('cup' + side, PURPLE, rough=0.3, emit=(0.62, 0.45, 1.0), strength=0.0)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(sx * 1.36, 0, -0.55))
    cup = bpy.context.object; cup.scale = (0.42, 0.62, 0.95)
    bv = cup.modifiers.new('bv', 'BEVEL'); bv.width = 0.19; bv.segments = 10
    cup.data.materials.append(m); bpy.ops.object.shade_smooth()
    cups[side] = p

bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, -2.75))
bpy.context.object.data.materials.append(mat('floor', (0.002, 0.002, 0.003), rough=0.45, coat=0)[0])

R = 2.6
ring_m, ring_p = mat('ring', (0, 0, 0), rough=1, coat=0, emit=(0.75, 0.8, 1.0), strength=0.18)
sphere = bpy.data.objects.new('sphere', None); sc.collection.objects.link(sphere)
for rx, rz in [(90, 0), (90, 60), (90, -60), (0, 0)]:
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=0.004, major_segments=256, minor_segments=6, location=(0, 0, -0.1), rotation=(math.radians(rx), 0, math.radians(rz)))
    t = bpy.context.object; t.data.materials.append(ring_m)
    if rx: t.parent = sphere

PATH = 2.0
def on_ring(pan):
    """A sound at balance pan (left -1, right 1) on an arc in front of the listener, ear to ear: the camera looks along +y."""
    a = pan * math.pi / 2
    return Vector((PATH * math.sin(a), -PATH * math.cos(a), -0.45))
def pan_at(arr, x):
    """The balance at a fractional reading, between two of the sixty a second."""
    i = math.floor(x); f = x - i
    return at(arr, i) * (1 - f) + at(arr, i + 1) * f

TRAIL = 160
lights = []
for tr in D['travellers']:
    col = lin(tr['color'])
    m, p = mat('orb' + tr['name'], col, emit=col, strength=0)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.17, segments=48, ring_count=24); orb = bpy.context.object
    bpy.ops.object.shade_smooth(); orb.data.materials.append(m)
    bm, bp = mat('trail' + tr['name'], col, emit=col, strength=0)
    beads = []
    for k in range(TRAIL):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.05, segments=12, ring_count=6); b = bpy.context.object
        b.data.materials.append(bm); beads.append(b)
    lights.append((tr, orb, p, beads, bp))

bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam
cam.data.lens = 50
cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 1.8
for loc, e, col in [((-3, -4, 5), 500, (1, 1, 1)), ((4, 2, 4), 300, (0.7, 0.75, 1))]:
    bpy.ops.object.light_add(type='AREA', location=loc); L = bpy.context.object; L.data.energy = e; L.data.size = 3; L.data.color = col
    L.rotation_euler = (Vector((0, 0, 0)) - L.location).to_track_quat('-Z', 'Y').to_euler()

ease = lambda x: x * x * (3 - 2 * x)
clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))
at = lambda arr, i: arr[max(0, min(len(arr) - 1, i))]

def update(scene, *_):
    f = scene.frame_current
    t = FROM + f / FPS
    u = f / max(1, FRAMES - 1)
    # the camera drifts a little round the listener and closer
    ang = math.radians(-10 + 20 * ease(u)); dist = 9.4 - 1.0 * ease(u)
    cam.location = Vector((dist * math.sin(ang), -dist * math.cos(ang), 2.9 - 0.3 * ease(u)))
    aim = Vector((0, 0, -0.05)) - cam.location
    cam.rotation_euler = aim.to_track_quat('-Z', 'Y').to_euler(); cam.data.dof.focus_distance = aim.length
    sphere.rotation_euler = (0, 0, math.radians(18 * u))
    # each ear cup glows with its own channel
    L = D['listener']; i = int((t - L['start']) * FPS)
    for side, other in (('l', 'r'), ('r', 'l')):
        on = 0 <= i < len(L[side])
        lv = max(0.0, at(L[side], i) - 0.8 * at(L[other], i)) if on else 0.0
        cups[side].inputs['Emission Strength'].default_value = 22.0 * lv ** 1.3
    # each travelling sound: a light where it is, brighter when louder, and the path it has taken
    for tr, orb, p, beads, bp in lights:
        n = len(tr['pan']); i = int((t - tr['start']) * FPS)
        vis = clamp((t - (tr['start'] - 0.45)) / 0.3) * (1 - clamp((t - (tr['start'] + n / FPS + 0.1)) / 0.45))
        lv = at(tr['l'], i) if 0 <= i < n else 0.0
        lv = max(lv, at(tr['r'], i) if 0 <= i < n else 0.0)
        orb.location = on_ring(pan_at(tr['pan'], (t - tr['start']) * FPS))
        orb.scale = (vis * (1 + 0.5 * lv),) * 3
        p.inputs['Emission Strength'].default_value = vis * (10 + 40 * lv)
        bp.inputs['Emission Strength'].default_value = vis * 9
        # the path over the last two thirds of a second, four points a frame
        x = (t - tr['start']) * FPS
        for k, b in enumerate(beads):
            j = x - (k + 1) / 4
            shown = vis > 0 and 0 <= j < n
            b.location = on_ring(pan_at(tr['pan'], j)) if shown else Vector((0, 0, -50))
            b.scale = ((1 - k / TRAIL) ** 0.7 * vis,) * 3

bpy.app.handlers.frame_change_pre.append(update)

try:
    tree = bpy.data.node_groups.new('comp', 'CompositorNodeTree'); sc.compositing_node_group = tree
    rl = tree.nodes.new('CompositorNodeRLayers'); gl = tree.nodes.new('CompositorNodeGlare'); out_n = tree.nodes.new('NodeGroupOutput')
    tree.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    for k, v in (('Glare Type', 'Bloom'), ('Quality', 'High')):
        if k in gl.inputs:
            try: gl.inputs[k].default_value = v
            except Exception: pass
    for k, v in (('Threshold', 0.6), ('Strength', 0.9), ('Size', 0.8)):
        if k in gl.inputs: gl.inputs[k].default_value = v
    tree.links.new(rl.outputs['Image'], gl.inputs['Image']); tree.links.new(gl.outputs['Image'], out_n.inputs[0])
except Exception as ex:
    print('no bloom:', ex)

os.makedirs(os.path.join(HERE, 'media', 'spatial'), exist_ok=True)
only = os.environ.get('SPATIAL_FRAMES')
if only:
    for f in [int(x) for x in only.split(',')]:
        sc.frame_set(f); sc.render.filepath = os.path.join(HERE, 'media', 'spatial', f'{f:04d}'); bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
print('spatial frames done')
