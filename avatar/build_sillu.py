"""
Build Sillu, the SillyMedia mascot, in Blender and export it for the web.

Run with Blender:        blender --background --python avatar/build_sillu.py
or with the bpy module:  python avatar/build_sillu.py   (pip install bpy)

Outputs (next to this script, plus web/public):
  sillu.glb     the model for the website (three.js), every part a named node
  sillu.blend   the Blender file, to tweak by hand
  sillu.png     a Cycles beauty render with a transparent background

Every face part is a separate object so the web app can animate it live:
  Body, Visor, EyeL/EyeR (blink, look), EyeHappyL/R (^ ^), Mouth, MouthO,
  CheekL/R, ArmL/ArmR (wave, pivot at the shoulder), Antenna (+AntennaBall),
  FootL/FootR. The root empty "Sillu" stands on the ground at the origin.
"""
import math
import os
import sys

import bpy  # must come first when run as the bpy module
import bmesh
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
WEB_PUBLIC = os.path.join(HERE, "..", "web", "public")
RENDER = "--no-render" not in sys.argv

BODY_Z = 1.05  # body centre height; feet touch z=0


# ---------------------------------------------------------------- helpers

def srgb(hex_str):
    """'#ffcc00' -> linear RGBA, which is what Blender and glTF store."""
    h = hex_str.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i : i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, 1.0)


def material(name, color, rough=0.4, coat=0.0, emit=None, emit_strength=1.0, metallic=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = srgb(color)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metallic
    if coat:
        p.inputs["Coat Weight"].default_value = coat
        p.inputs["Coat Roughness"].default_value = 0.08
    if emit:
        p.inputs["Emission Color"].default_value = srgb(emit)
        p.inputs["Emission Strength"].default_value = emit_strength
    return m


def activate(obj):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def apply_all(obj):
    activate(obj)
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)


def smooth(obj):
    for poly in obj.data.polygons:
        poly.use_smooth = True


def finish(obj, name, mat, parent=None):
    obj.name = name
    obj.data.name = name
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    smooth(obj)
    if parent:
        obj.parent = parent
    return obj


def set_origin(obj, point):
    """Move the object's pivot to a world-space point without moving the mesh."""
    bpy.context.view_layer.update()
    world = obj.matrix_world.copy()
    local = world.inverted() @ Vector(point)
    obj.data.transform(Matrix.Translation(-local))
    obj.matrix_world = world @ Matrix.Translation(local)


def uv_sphere(radius=1.0, segments=48, rings=24, location=(0, 0, 0), scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, radius=radius, location=location)
    obj = bpy.context.active_object
    obj.scale = scale
    activate(obj)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    return obj


def arc(major, minor, keep, location, rotation=(math.pi / 2, 0, 0)):
    """Half a torus: keep='top' gives ∩ (happy eye), keep='bottom' gives ∪ (smile)."""
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=48, minor_segments=12)
    obj = bpy.context.active_object
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    # Torus lies in XY; "top" of the arc is +Y before we stand it up.
    doomed = [v for v in bm.verts if (v.co.y < -minor * 0.2 if keep == "top" else v.co.y > minor * 0.2)]
    bmesh.ops.delete(bm, geom=doomed, context="VERTS")
    # Round the cut ends with a tiny cap so they don't look open.
    bm.to_mesh(obj.data)
    bm.free()
    obj.rotation_euler = rotation
    obj.location = location
    activate(obj)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    return obj


# ---------------------------------------------------------------- scene

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

M = {
    "body": material("Body", "#ffcd1f", rough=0.28, coat=0.7),
    "foot": material("Foot", "#ff9f1a", rough=0.35, coat=0.5),
    "visor": material("Visor", "#0f0d14", rough=0.22, coat=0.6),
    "eye": material("Eye", "#eafcff", rough=0.2, emit="#dff8ff", emit_strength=2.2),
    "mouth": material("Mouth", "#eafcff", rough=0.2, emit="#dff8ff", emit_strength=2.0),
    "cheek": material("Cheek", "#ff7a9a", rough=0.4, emit="#ff5c86", emit_strength=1.2),
    "stalk": material("Stalk", "#2b2733", rough=0.35, metallic=0.2),
    "bulb": material("Bulb", "#ff8a1f", rough=0.15, emit="#ff7a1a", emit_strength=3.0),
}

root = bpy.data.objects.new("Sillu", None)
scene.collection.objects.link(root)

# ---- body: a soft bean, a touch wider at the bottom, like a vinyl toy
body = uv_sphere(1.0, segments=64, rings=32)
for v in body.data.vertices:
    x, y, z = v.co
    widen = 1.0 + 0.10 * max(0.0, -z) - 0.04 * max(0.0, z)
    v.co = Vector((x * widen * 1.02, y * widen * 0.9, z * 0.98))
body.location = (0, 0, BODY_Z)
sub = body.modifiers.new("Subsurf", "SUBSURF")
sub.levels = sub.render_levels = 1
apply_all(body)
finish(body, "Body", M["body"], root)

# ---- visor: the front of a slightly larger shell, cut out with a rounded-rectangle prism
shell = body.copy()
shell.data = body.data.copy()
scene.collection.objects.link(shell)
shell.parent = None
shell.matrix_world = body.matrix_world.copy()
shell.scale = (1.018, 1.018, 1.018)
activate(shell)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

# Superellipse outline (a squircle) extruded along Y.
W, H, N, Pw = 0.64, 0.45, 128, 3.6
pts = []
for i in range(N):
    t = 2 * math.pi * i / N
    c, s = math.cos(t), math.sin(t)
    pts.append((W * math.copysign(abs(c) ** (2 / Pw), c), H * math.copysign(abs(s) ** (2 / Pw), s)))
bm = bmesh.new()
front = [bm.verts.new((x, -2.0, z)) for x, z in pts]
back = [bm.verts.new((x, -0.25, z)) for x, z in pts]
bm.faces.new(front)
bm.faces.new(list(reversed(back)))
for i in range(N):
    j = (i + 1) % N
    bm.faces.new((front[i], front[j], back[j], back[i]))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
cutter_mesh = bpy.data.meshes.new("cutter")
bm.to_mesh(cutter_mesh)
bm.free()
cutter = bpy.data.objects.new("cutter", cutter_mesh)
scene.collection.objects.link(cutter)
cutter.location = (0, 0, BODY_Z + 0.12)

boolean = shell.modifiers.new("Cut", "BOOLEAN")
boolean.operation = "INTERSECT"
boolean.solver = "EXACT"
boolean.object = cutter
apply_all(shell)
bpy.data.objects.remove(cutter)
visor = finish(shell, "Visor", M["visor"], root)


def on_visor(x, z, lift=0.012):
    """World point on the visor surface in front of (x, z), pushed out a little."""
    bpy.context.view_layer.update()
    inv = visor.matrix_world.inverted()
    hit, loc, normal, _ = visor.ray_cast(inv @ Vector((x, -3, z)), (inv.to_3x3() @ Vector((0, 1, 0))).normalized())
    if not hit:
        raise RuntimeError(f"no visor at {x}, {z} (visor has {len(visor.data.vertices)} verts)")
    world = visor.matrix_world @ loc
    normal = (visor.matrix_world.to_3x3() @ normal).normalized()
    return world + normal * lift, normal


def place(obj, x, z, lift=0.012):
    """Put a face part on the visor, facing out along the surface normal."""
    point, normal = on_visor(x, z, lift)
    obj.location = point
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = Vector((0, -1, 0)).rotation_difference(normal)
    return obj


eye_z = BODY_Z + 0.17
for side, sx in (("L", -1), ("R", 1)):
    # open eye: a glowing pill
    eye = uv_sphere(1.0, 32, 16, scale=(0.082, 0.04, 0.115))
    finish(eye, f"Eye{side}", M["eye"], root)
    place(eye, 0.24 * sx, eye_z, lift=0.01)

    # happy eye: ∩ arc, hidden by default in the app
    happy = arc(0.085, 0.024, "top", (0, 0, 0))
    finish(happy, f"EyeHappy{side}", M["eye"], root)
    place(happy, 0.24 * sx, eye_z - 0.03, lift=0.02)
    happy.hide_render = True

    cheek = uv_sphere(1.0, 24, 12, scale=(0.085, 0.02, 0.05))
    finish(cheek, f"Cheek{side}", M["cheek"], root)
    place(cheek, 0.4 * sx, BODY_Z - 0.01, lift=0.006)

mouth = arc(0.075, 0.02, "bottom", (0, 0, 0))
finish(mouth, "Mouth", M["mouth"], root)
place(mouth, 0, BODY_Z + 0.0, lift=0.02)

bpy.ops.mesh.primitive_torus_add(major_radius=0.04, minor_radius=0.018, major_segments=32, minor_segments=10)
mouth_o = bpy.context.active_object
mouth_o.rotation_euler = (math.pi / 2, 0, 0)
activate(mouth_o)
bpy.ops.object.transform_apply(rotation=True)
finish(mouth_o, "MouthO", M["mouth"], root)
place(mouth_o, 0, BODY_Z - 0.02, lift=0.02)
mouth_o.hide_render = True

# ---- arms: little nubs, pivot at the shoulder so the app can wave them
for side, sx in (("L", -1), ("R", 1)):
    arm = uv_sphere(1.0, 32, 16, scale=(0.15, 0.15, 0.22))
    arm.location = (1.02 * sx, -0.02, BODY_Z - 0.22)
    arm.rotation_euler = (0, math.radians(-28 * sx), 0)
    activate(arm)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    finish(arm, f"Arm{side}", M["body"], root)
    set_origin(arm, (0.9 * sx, -0.02, BODY_Z - 0.04))

# ---- feet
for side, sx in (("L", -1), ("R", 1)):
    foot = uv_sphere(1.0, 32, 16, location=(0.42 * sx, -0.08, 0.1), scale=(0.27, 0.32, 0.13))
    finish(foot, f"Foot{side}", M["foot"], root)

# ---- antenna: stalk (pivot at its base) with a glowing bulb
top = BODY_Z + 0.98
bpy.ops.mesh.primitive_cylinder_add(radius=0.03, depth=0.3, vertices=24, location=(0, 0, top + 0.13))
stalk = bpy.context.active_object
finish(stalk, "Antenna", M["stalk"], root)
set_origin(stalk, (0, 0, top - 0.02))
bulb = uv_sphere(0.095, 32, 16, location=(0, 0, top + 0.32))
finish(bulb, "AntennaBall", M["bulb"])
bulb.parent = stalk
bulb.matrix_parent_inverse = stalk.matrix_world.inverted()

# ---------------------------------------------------------------- export

os.makedirs(WEB_PUBLIC, exist_ok=True)
glb_path = os.path.join(WEB_PUBLIC, "sillu.glb")
bpy.ops.export_scene.gltf(
    filepath=glb_path,
    export_format="GLB",
    export_apply=True,
    export_yup=True,
    use_selection=False,
    export_cameras=False,
    export_lights=False,
)
print("exported", glb_path, os.path.getsize(glb_path) // 1024, "KB")

# ---------------------------------------------------------------- beauty render

if RENDER:
    cam_data = bpy.data.cameras.new("Camera")
    cam_data.lens = 70
    cam = bpy.data.objects.new("Camera", cam_data)
    scene.collection.objects.link(cam)
    cam.location = (2.6, -6.4, 2.35)
    direction = Vector((0, 0, BODY_Z + 0.1)) - cam.location
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam

    def area(name, loc, energy, size, color="#ffffff"):
        d = bpy.data.lights.new(name, "AREA")
        d.energy, d.size, d.color = energy, size, srgb(color)[:3]
        o = bpy.data.objects.new(name, d)
        o.location = loc
        o.rotation_euler = (Vector((0, 0, BODY_Z)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        scene.collection.objects.link(o)

    area("Key", (-3.0, -4.0, 4.5), 520, 3.0, "#fff4e0")
    area("Rim", (3.5, 3.0, 3.5), 600, 2.0, "#ffe2f2")
    area("Fill", (4.0, -3.0, 1.0), 140, 4.0, "#e6f0ff")

    world = bpy.data.worlds.new("World")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = srgb("#fff7e6")
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.35
    scene.world = world

    # A shadow catcher so the render has a soft contact shadow on transparency.
    bpy.ops.mesh.primitive_plane_add(size=20, location=(0, 0, 0))
    floor = bpy.context.active_object
    floor.is_shadow_catcher = True

    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 64
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.render.resolution_x = scene.render.resolution_y = 1024
    scene.view_settings.view_transform = "Standard"
    scene.render.filepath = os.path.join(HERE, "sillu.png")
    bpy.ops.render.render(write_still=True)
    print("rendered", scene.render.filepath)

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "sillu.blend"))
print("saved blend")
