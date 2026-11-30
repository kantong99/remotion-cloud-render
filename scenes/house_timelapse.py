"""Stylized 3D house build, timelapse: parts grow in stage by stage while the camera orbits.

Look follows the reference: dark charcoal walls, warm glowing windows, rooftop tanks,
white picket fence, brick base, soft grey backdrop.

Run headless: blender -b -P scenes/house_timelapse.py -- renders
"""
import math
import os
import sys

import bpy

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT_DIR = argv[0] if argv else "renders"
os.makedirs(OUT_DIR, exist_ok=True)

FPS = 30
N = 360  # 12 s timelapse

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# Cycles on CPU: EEVEE needs an OpenGL/EGL context that the headless runner lacks
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 16
scene.cycles.use_denoising = True

scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 100
scene.render.fps = FPS
scene.frame_start = 1
scene.frame_end = N

# Blender 5.x needs media_type = VIDEO before the FFMPEG format
if hasattr(scene.render.image_settings, "media_type"):
    scene.render.image_settings.media_type = "VIDEO"
scene.render.image_settings.file_format = "FFMPEG"
scene.render.ffmpeg.format = "MPEG4"
scene.render.ffmpeg.codec = "H264"
scene.render.ffmpeg.constant_rate_factor = "HIGH"
scene.render.ffmpeg.ffmpeg_preset = "GOOD"
scene.render.filepath = os.path.join(OUT_DIR, "house_timelapse_1080p.mp4")

# Keyframes added by grow() use LINEAR-free default (Bezier) easing
bpy.context.preferences.edit.keyframe_new_interpolation_type = "BEZIER"

# Backdrop: soft grey, like the reference
world = bpy.data.worlds.new("World")
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.42, 0.42, 0.44, 1)
bg.inputs["Strength"].default_value = 0.9
scene.world = world


def make_mat(name, color, rough=0.6, emit=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = rough
    if emit > 0:
        bsdf.inputs["Emission Color"].default_value = (1.0, 0.72, 0.3, 1)
        bsdf.inputs["Emission Strength"].default_value = emit
    return mat


MATS = {
    "wall": make_mat("wall", (0.035, 0.035, 0.04), rough=0.45),
    "trim": make_mat("trim", (0.02, 0.02, 0.025), rough=0.4),
    "roof": make_mat("roof", (0.09, 0.09, 0.1), rough=0.7),
    "tank": make_mat("tank", (0.75, 0.76, 0.78), rough=0.25),
    "glow": make_mat("glow", (1.0, 0.7, 0.3), rough=0.5, emit=6.0),
    "fence": make_mat("fence", (0.92, 0.92, 0.9), rough=0.5),
    "brick": make_mat("brick", (0.45, 0.22, 0.14), rough=0.8),
    "wood": make_mat("wood", (0.55, 0.3, 0.15), rough=0.6),
    "leaf": make_mat("leaf", (0.1, 0.35, 0.15), rough=0.8),
    "trunk": make_mat("trunk", (0.25, 0.15, 0.08), rough=0.8),
}


def box(name, loc, dims, mat):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(loc[0], loc[1], loc[2] + dims[2] / 2))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = dims
    obj.data.materials.append(MATS[mat])
    return obj


def cyl(name, loc, radius, height, mat, verts=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=height,
                                        location=(loc[0], loc[1], loc[2] + height / 2))
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(MATS[mat])
    return obj


def grow(obj, f0, f1):
    """Scale from nearly nothing to full size between frames f0 and f1."""
    target = tuple(obj.scale)
    tiny = tuple(s * 0.01 for s in target)
    f0 = max(f0, 2)
    obj.scale = tiny
    obj.keyframe_insert(data_path="scale", frame=1)
    obj.keyframe_insert(data_path="scale", frame=f0)
    obj.scale = target
    obj.keyframe_insert(data_path="scale", frame=f1)


def stage_frames(index, total):
    """Split the timeline into equal stages; returns (start, end) frame of stage index."""
    span = (N - 30) / total  # last 30 frames: pause on the finished house while the camera settles
    start = 1 + index * span
    return int(start), int(start + span * 0.85)


# ---- Ground: brick plaza and dark plinth -------------------------------------
ground = box("plaza", (-0.2, 0, -0.15), (9.0, 6.0, 0.15), "brick")
ground.scale = (9.0, 6.0, 0.15)

# ---- Building parts, grouped by build stage ----------------------------------
W, D, H = 4.4, 3.2, 2.6            # main block
stages = []

# 1. Foundation and walls
s1 = [box("base", (0, 0, 0), (W + 0.2, D + 0.2, 0.25), "trim"),
      box("body", (0, 0, 0.25), (W, D, H), "wall")]
stages.append(s1)

# 2. Front windows and door (warm glow)
s2 = [box("win_l", (-1.25, -D / 2 - 0.02, 0.85), (1.1, 0.06, 1.0), "glow"),
      box("win_r", (1.25, -D / 2 - 0.02, 0.85), (1.1, 0.06, 1.0), "glow"),
      box("win_side", (W / 2 + 0.02, 0.5, 0.9), (0.06, 1.2, 1.0), "glow"),
      box("door", (0.0, -D / 2 - 0.03, 0.25), (0.8, 0.06, 1.3), "wood")]
stages.append(s2)

# 3. Roof slab and parapet frame
s3 = [box("roof", (0, 0, 0.25 + H), (W + 0.3, D + 0.3, 0.2), "roof"),
      box("parapet_f", (0, -D / 2 - 0.1, 0.25 + H + 0.2), (W + 0.3, 0.14, 0.4), "trim"),
      box("parapet_b", (0, D / 2 + 0.1, 0.25 + H + 0.2), (W + 0.3, 0.14, 0.4), "trim"),
      box("parapet_l", (-W / 2 - 0.1, 0, 0.25 + H + 0.2), (0.14, D + 0.3, 0.4), "trim"),
      box("parapet_r", (W / 2 + 0.1, 0, 0.25 + H + 0.2), (0.14, D + 0.3, 0.4), "trim")]
stages.append(s3)

# 4. Rooftop tanks, unit boxes and vents
s4 = [cyl("tank_a", (-1.2, 0.4, 0.25 + H + 0.2), 0.42, 0.85, "tank"),
      cyl("tank_b", (-0.4, 0.4, 0.25 + H + 0.2), 0.42, 0.85, "tank"),
      box("unit", (0.8, -0.4, 0.25 + H + 0.2), (0.9, 0.7, 0.45), "tank"),
      box("vent_a", (1.6, 0.5, 0.25 + H + 0.2), (0.25, 0.25, 0.3), "trim"),
      box("vent_b", (1.9, 0.5, 0.25 + H + 0.2), (0.25, 0.25, 0.3), "trim")]
stages.append(s4)

# 5. Stairs at the right side and picket fence on the left
steps = []
for i in range(6):
    steps.append(box(f"step_{i}", (W / 2 + 0.3 + i * 0.3, D / 2 - 0.4 + 0.0, 0.0 + i * 0.12),
                     (0.3, 0.9, 0.12), "wood"))
fence = []
for i in range(14):
    fence.append(box(f"picket_{i}", (-W / 2 - 1.4 + i * 0.18, -D / 2 - 1.0, 0.0),
                     (0.07, 0.07, 0.75), "fence"))
stages.append(steps + fence)

# 6. Trees and shrubs at the left corner
trees = []
for i, (x, y, s) in enumerate([(-3.4, 1.4, 1.0), (-3.0, 2.2, 0.8), (-3.8, 2.4, 0.7)]):
    trunk = cyl(f"trunk_{i}", (x, y, 0), 0.08 * s, 0.9 * s, "trunk", verts=8)
    top = bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.6 * s, depth=1.8 * s,
                                          location=(x, y, 0.9 * s + 0.9 * s))
    cone = bpy.context.active_object
    cone.name = f"tree_{i}"
    cone.data.materials.append(MATS["leaf"])
    trees += [trunk, cone]
stages.append(trees)

# ---- Animate: stages grow one after another ----------------------------------
for si, parts in enumerate(stages):
    f0, f1 = stage_frames(si, len(stages))
    for obj in parts:
        grow(obj, f0, f1)

# Ground and the fence/tree stages already keyed above
grow(ground, 1, 20)

# ---- Camera orbit (the timelapse camera) -------------------------------------
bpy.ops.object.camera_add(location=(8, -8, 4))
cam = bpy.context.active_object
cam.data.lens = 50
scene.camera = cam
target = bpy.data.objects.new("cam_target", None)
bpy.context.scene.collection.objects.link(target)
target.location = (0, 0, 1.4)
con = cam.constraints.new("TRACK_TO")
con.target = target
con.track_axis = "TRACK_NEGATIVE_Z"
con.up_axis = "UP_Y"

for f in range(1, N + 1):
    t = (f - 1) / (N - 1)
    ang = math.radians(35 + 55 * t)  # swing 55 degrees over the clip
    radius = 10.5 - 1.5 * t
    cam.location = (radius * math.cos(ang), -radius * math.sin(ang) * 0.9 + 0.0, 4.2 - 0.8 * t)
    cam.keyframe_insert(data_path="location", frame=f)

# ---- Lights: warm key and cool fill -----------------------------------------
bpy.ops.object.light_add(type="SUN", location=(0, 0, 8))
sun = bpy.context.active_object
sun.data.energy = 3.0
sun.rotation_euler = (math.radians(50), 0, math.radians(35))
bpy.ops.object.light_add(type="AREA", location=(-5, -6, 6))
area = bpy.context.active_object
area.data.energy = 600
area.data.size = 6

bpy.ops.render.render(animation=True)
print("DONE", scene.render.filepath, flush=True)
