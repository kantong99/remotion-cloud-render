"""'Brush Your Teeth Bear' opening preview: 5 s, 1080x1920 (Shorts vertical), Cycles CPU.

Bear yawns, a toothbrush arrives, and brushing bubbles start (frames 1-150, 30 fps).
Run: blender -b -P bears/brush_bear_preview.py -- out
"""
import math
import os
import random
import sys

import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT_DIR = argv[0] if argv else "out"
os.makedirs(OUT_DIR, exist_ok=True)

FPS = 30
N = 150

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 48  # higher quality: less noise in shadows and foam
scene.cycles.use_denoising = True

scene.render.resolution_x = 1080
scene.render.resolution_y = 1920
scene.render.resolution_percentage = 100
scene.render.fps = FPS
scene.frame_start = 1
scene.frame_end = N

if hasattr(scene.render.image_settings, "media_type"):
    scene.render.image_settings.media_type = "VIDEO"
scene.render.image_settings.file_format = "FFMPEG"
scene.render.ffmpeg.format = "MPEG4"
scene.render.ffmpeg.codec = "H264"
scene.render.ffmpeg.constant_rate_factor = "HIGH"
scene.render.ffmpeg.ffmpeg_preset = "GOOD"
scene.render.filepath = os.path.join(OUT_DIR, "bear_brush_preview_1080x1920.mp4")

bpy.context.preferences.edit.keyframe_new_interpolation_type = "BEZIER"

world = bpy.data.worlds.new("World")
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.7, 0.85, 0.95, 1)
bg.inputs["Strength"].default_value = 0.9
scene.world = world


def make_mat(color, rough=0.5, emit=0.0):
    mat = bpy.data.materials.new(f"m{len(bpy.data.materials)}")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = rough
    if emit > 0:
        bsdf.inputs["Emission Color"].default_value = (*color, 1)
        bsdf.inputs["Emission Strength"].default_value = emit
    return mat


FUR = make_mat((0.55, 0.32, 0.16), 0.8)
MUZZLE = make_mat((0.92, 0.75, 0.55), 0.7)
BLACK = make_mat((0.02, 0.02, 0.02), 0.3)
MINT = make_mat((0.45, 0.95, 0.8), 0.3)
WHITE = make_mat((1.0, 1.0, 1.0), 0.1)
BED = make_mat((0.55, 0.75, 1.0), 0.8)
BLANKET = make_mat((1.0, 0.55, 0.35), 0.9)
PILLOW = make_mat((1.0, 0.95, 0.8), 0.9)


def sphere(name, loc, radius, mat, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, segments=32, ring_count=16, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    return obj


def cube(name, loc, dims, mat):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = dims
    obj.data.materials.append(mat)
    return obj


def cylinder(name, loc, radius, depth, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=radius, depth=depth, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    return obj


def aim(obj, a, b, frame=None):
    """Stretch a unit-length cylinder (along Z) from point a to point b; keyframe it if frame is given."""
    a, b = Vector(a), Vector(b)
    d = b - a
    obj.rotation_mode = "QUATERNION"
    obj.location = (a + b) / 2
    obj.rotation_quaternion = d.to_track_quat("Z", "Y")
    obj.scale = (obj.scale.x, obj.scale.y, d.length)
    if frame is not None:
        for path in ("location", "rotation_quaternion", "scale"):
            obj.keyframe_insert(data_path=path, frame=frame)


def limb(name, a, b, radius, mat):
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=radius, depth=1, location=(0, 0, 0))
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    aim(obj, a, b)
    return obj


# ---- Bed, blanket, pillow ----------------------------------------------------
cube("bed", (0, 0, -0.9), (3.4, 2.2, 0.5), BED)
cube("blanket", (0.0, 0.1, -0.35), (3.5, 2.3, 0.35), BLANKET)
sphere("pillow", (-1.0, 0.6, 0.0), 0.5, PILLOW, scale=(1.1, 0.6, 0.4))

# ---- Bear, grouped under a head pivot so the head can yawn -----------------
body = sphere("body", (0, 0.15, 0.7), 0.85, FUR, scale=(1.0, 0.85, 1.1))
pivot = bpy.data.objects.new("head_pivot", None)
scene.collection.objects.link(pivot)
pivot.location = (0, 0, 1.75)

head_parts = [
    sphere("head", (0, 0, 1.9), 0.62, FUR),
    sphere("ear_l", (-0.44, 0, 2.45), 0.22, FUR),
    sphere("ear_r", (0.44, 0, 2.45), 0.22, FUR),
    sphere("muzzle", (0, -0.5, 1.8), 0.3, MUZZLE, scale=(1.0, 0.75, 0.8)),
    sphere("nose", (0, -0.78, 1.92), 0.09, BLACK),
    sphere("eye_l", (-0.22, -0.55, 2.05), 0.09, BLACK),
    sphere("eye_r", (0.22, -0.55, 2.05), 0.09, BLACK),
]
for part in head_parts:
    part.parent = pivot
    part.matrix_parent_inverse = pivot.matrix_world.inverted()

# Yawn: tilt the head back, then settle, then gentle sway while brushing
for f, rx in [(1, 0.0), (14, 0.0), (32, -0.45), (48, -0.45), (62, 0.0), (120, 0.06), (150, -0.02)]:
    pivot.rotation_euler = (rx, 0, 0)
    pivot.keyframe_insert(data_path="rotation_euler", frame=f)

# ---- Legs (sitting, feet forward) and left arm resting on the blanket -------
for side in (-1, 1):
    limb(f"leg_{side}", (0.4 * side, -0.2, 0.2), (0.42 * side, -0.85, 0.05), 0.2, FUR)
    foot = sphere(f"foot_{side}", (0.42 * side, -0.92, 0.04), 0.2, FUR, scale=(1.0, 1.4, 0.6))
limb("arm_left", (-0.55, -0.2, 1.2), (-0.95, -0.55, 0.4), 0.13, FUR)
sphere("paw_left", (-0.95, -0.55, 0.36), 0.16, FUR)

# ---- Toothbrush and right arm (arm follows the paw each frame) ----------------
brush = cube("brush", (1.2, -0.9, 1.2), (0.09, 0.09, 0.9), MINT)
paw = sphere("paw", (1.2, -0.9, 1.2), 0.17, FUR)
arm_r = limb("arm_right", (0.55, -0.2, 1.2), (1.2, -0.9, 1.2), 0.13, FUR)
SHOULDER_R = (0.55, -0.2, 1.2)

for f in range(1, N + 1):
    if f < 20:
        loc = (1.2, -0.9, 1.2)
    elif f < 55:
        k = (f - 20) / 35
        loc = (1.2 + (0.35 - 1.2) * k, -0.9 + (-0.6 + 0.9) * k, 1.2 + (1.9 - 1.2) * k)
    else:
        s = math.sin(2 * math.pi * (f - 55) / 24)
        loc = (0.35 + 0.12 * s, -0.6, 1.9 + 0.03 * abs(s))
    key = f % 2 == 1 or f == N
    for obj in (brush, paw):
        obj.location = loc
        if key:
            obj.keyframe_insert(data_path="location", frame=f)
    aim(arm_r, SHOULDER_R, loc, frame=f if key else None)

# ---- Foam bubbles rising from the mouth ------------------------------------
rng = random.Random(7)
for i in range(10):
    start = 62 + i * 7
    x = 0.3 + rng.uniform(-0.25, 0.25)
    z = 1.9 + rng.uniform(-0.1, 0.1)
    b = sphere(f"bubble_{i}", (x, -0.7, z), 0.1, WHITE)
    b.scale = (0.01, 0.01, 0.01)
    b.keyframe_insert(data_path="scale", frame=max(start - 1, 1))
    b.keyframe_insert(data_path="scale", frame=start)
    size = rng.uniform(0.6, 1.1)
    b.scale = (size, size, size)
    b.keyframe_insert(data_path="scale", frame=start + 12)
    b.location = (x, -0.7, z)
    b.keyframe_insert(data_path="location", frame=start)
    b.location = (x + rng.uniform(-0.2, 0.2), -0.7, z + rng.uniform(0.5, 0.9))
    b.keyframe_insert(data_path="location", frame=min(start + 20, N))

# ---- Camera: front view, slow push in -----------------------------------------
target = bpy.data.objects.new("cam_target", None)
scene.collection.objects.link(target)
target.location = (0, 0, 1.7)

bpy.ops.object.camera_add(location=(0, -8, 2.0))
cam = bpy.context.active_object
cam.data.lens = 50
scene.camera = cam
con = cam.constraints.new("TRACK_TO")
con.target = target
con.track_axis = "TRACK_NEGATIVE_Z"
con.up_axis = "UP_Y"
for f in (1, N):
    k = (f - 1) / (N - 1)
    cam.location = (0, -8.0 + 0.8 * k, 2.0)
    cam.keyframe_insert(data_path="location", frame=f)

# ---- Lights ------------------------------------------------------------------
bpy.ops.object.light_add(type="SUN", location=(0, 0, 8))
sun = bpy.context.active_object
sun.data.energy = 3.0
sun.rotation_euler = (math.radians(55), 0, math.radians(20))
bpy.ops.object.light_add(type="AREA", location=(-4, -6, 5))
area = bpy.context.active_object
area.data.energy = 500
area.data.size = 6

bpy.ops.render.render(animation=True)
print("DONE", scene.render.filepath, flush=True)
