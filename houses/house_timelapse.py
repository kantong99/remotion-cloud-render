"""Stylized 3D house build timelapse, 4K. Parts grow stage by stage while the camera orbits.

Env (set by the workflow, defaults give the full 20 s version):
  TOTAL_FRAMES  length of the whole timeline (150 = 5 s preview, 600 = 20 s full)
  FRAME_START / FRAME_END  frame range this job renders (shards of the full timeline)
  SEG_NAME      output name prefix

Run: TOTAL_FRAMES=600 blender -b -P houses/house_timelapse.py -- segs
"""
import math
import os
import sys

import bpy

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT_DIR = argv[0] if argv else "segs"
os.makedirs(OUT_DIR, exist_ok=True)

FPS = 30
N = int(os.environ.get("TOTAL_FRAMES", "600"))
F0 = int(os.environ.get("FRAME_START", "1"))
F1 = int(os.environ.get("FRAME_END", str(N)))
SEG = os.environ.get("SEG_NAME", "house")

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# Cycles on CPU: EEVEE needs an OpenGL/EGL context that the headless runner lacks
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 12
scene.cycles.use_denoising = True

scene.render.resolution_x = 3840
scene.render.resolution_y = 2160
scene.render.resolution_percentage = 100
scene.render.fps = FPS
scene.frame_start = F0
scene.frame_end = F1

# Blender 5.x needs media_type = VIDEO before the FFMPEG format
if hasattr(scene.render.image_settings, "media_type"):
    scene.render.image_settings.media_type = "VIDEO"
scene.render.image_settings.file_format = "FFMPEG"
scene.render.ffmpeg.format = "MPEG4"
scene.render.ffmpeg.codec = "H264"
scene.render.ffmpeg.constant_rate_factor = "HIGH"
scene.render.ffmpeg.ffmpeg_preset = "GOOD"
scene.render.filepath = os.path.join(OUT_DIR, f"{SEG}_{F0:04d}_{F1:04d}.mp4")

bpy.context.preferences.edit.keyframe_new_interpolation_type = "BEZIER"

# Backdrop: soft grey gradient like the reference
world = bpy.data.worlds.new("World")
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.42, 0.42, 0.44, 1)
bg.inputs["Strength"].default_value = 0.9
scene.world = world


def make_mat(color, rough=0.6, emit=0.0):
    mat = bpy.data.materials.new(f"m{len(bpy.data.materials)}")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = rough
    if emit > 0:
        bsdf.inputs["Emission Color"].default_value = (1.0, 0.72, 0.3, 1)
        bsdf.inputs["Emission Strength"].default_value = emit
    return mat


MATS = {
    "wall": make_mat((0.035, 0.035, 0.04), rough=0.45),
    "trim": make_mat((0.02, 0.02, 0.025), rough=0.4),
    "roof": make_mat((0.09, 0.09, 0.1), rough=0.7),
    "tank": make_mat((0.75, 0.76, 0.78), rough=0.25),
    "glow": make_mat((1.0, 0.7, 0.3), rough=0.5, emit=6.0),
    "sign": make_mat((1.0, 0.8, 0.3), rough=0.5, emit=3.0),
    "fence": make_mat((0.92, 0.92, 0.9), rough=0.5),
    "plinth": make_mat((0.45, 0.22, 0.14), rough=0.8),
    "wood": make_mat((0.55, 0.3, 0.15), rough=0.6),
    "leaf": make_mat((0.1, 0.35, 0.15), rough=0.8),
    "trunk": make_mat((0.25, 0.15, 0.08), rough=0.8),
    "pole": make_mat((0.05, 0.05, 0.05), rough=0.4),
}


def box(name, loc, dims, mat):
    """Box whose bottom sits at loc[2]; loc is the bottom-centre point."""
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


def sphere(name, loc, radius, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, segments=24, ring_count=12, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(MATS[mat])
    return obj


def grow(obj, f0, f1):
    """Scale from nearly nothing to full size between frames f0 and f1."""
    target = tuple(obj.scale)
    f0 = max(f0, 2)
    obj.scale = tuple(s * 0.01 for s in target)
    obj.keyframe_insert(data_path="scale", frame=1)
    obj.keyframe_insert(data_path="scale", frame=f0)
    obj.scale = target
    obj.keyframe_insert(data_path="scale", frame=f1)


def stage_frames(index, total):
    span = (N - 30) / total  # last 30 frames: hold the finished house while the camera settles
    start = 1 + index * span
    return int(start), int(start + span * 0.85)


def window(prefix, x, y, z, w, h, facing_y):
    """Warm glowing pane with a dark frame and a centre mullion, all flush to the wall."""
    parts = [box(f"{prefix}_pane", (x - w / 2, y, z), (w, 0.04, h), "glow")]
    t, d = 0.07, 0.1
    yy = y - 0.02 * facing_y
    parts.append(box(f"{prefix}_top", (x - w / 2, yy, z + h), (w, d, t), "trim"))
    parts.append(box(f"{prefix}_bot", (x - w / 2, yy, z - t), (w, d, t), "trim"))
    parts.append(box(f"{prefix}_l", (x - w / 2 - t, yy, z), (t, d, h), "trim"))
    parts.append(box(f"{prefix}_r", (x + w / 2, yy, z), (t, d, h), "trim"))
    parts.append(box(f"{prefix}_mull", (x - t / 2, yy, z), (t, d, h), "trim"))
    return parts


# ---- Ground: brick plaza and plinth (footprints kept inside the plinth) -------
W, D, H, Z0 = 4.4, 3.2, 2.6, 0.25     # main block size, wall height, plinth height
ground = box("plaza", (-0.2, 0, -0.15), (9.0, 6.0, 0.15), "plinth")
stages = []

# 1. Plinth and dark walls, exact footprint (no overhang)
stages.append([box("plinth_block", (-W / 2, -D / 2, 0), (W, D, Z0), "trim"),
               box("body", (-W / 2, -D / 2, Z0), (W, D, H), "wall")])

# 2. Front windows and door with frames, side window, wall-top cornice
front_y = -D / 2 - 0.02
s2 = []
s2 += window("win_l", -1.15, front_y, Z0 + 0.8, 1.1, 1.05, 1)
s2 += window("win_r", 1.15, front_y, Z0 + 0.8, 1.1, 1.05, 1)
s2 += window("win_side", W / 2 + 0.02, 0.6, Z0 + 0.8, 0.9, 1.05, 0)
s2 += [box("door_frame", (-0.55, front_y - 0.02, Z0), (1.1, 0.1, 1.4), "trim"),
       box("door", (-0.45, front_y - 0.05, Z0), (0.9, 0.06, 1.3), "wood"),
       box("cornice", (-W / 2, -D / 2 - 0.02, Z0 + H - 0.1), (W, 0.12, 0.1), "trim")]
stages.append(s2)

# 3. Roof slab and parapet kept inside the walls
top = Z0 + H
s3 = [box("roof", (-W / 2, -D / 2, top), (W, D, 0.12), "roof"),
      box("parapet_f", (-W / 2, -D / 2 + 0.02, top + 0.12), (W, 0.12, 0.35), "trim"),
      box("parapet_b", (-W / 2, D / 2 - 0.14, top + 0.12), (W, 0.12, 0.35), "trim"),
      box("parapet_l", (-W / 2 + 0.02, -D / 2, top + 0.12), (0.12, D, 0.35), "trim"),
      box("parapet_r", (W / 2 - 0.14, -D / 2, top + 0.12), (0.12, D, 0.35), "trim"),
      box("sign_frame", (-1.1, -D / 2 - 0.03, top - 0.55), (2.2, 0.06, 0.42), "trim"),
      box("sign_glow", (-1.05, -D / 2 - 0.05, top - 0.5), (2.1, 0.03, 0.32), "sign")]
stages.append(s3)

# 4. Rooftop tanks, unit boxes, vents and pipes (all inside the roof)
rt = top + 0.12
s4 = [cyl("tank_a", (-1.4, 0.2, rt), 0.42, 0.85, "tank"),
      cyl("tank_b", (-0.6, 0.2, rt), 0.42, 0.85, "tank"),
      box("unit", (0.7, -0.5, rt), (0.9, 0.7, 0.45), "tank"),
      box("vent_a", (1.5, 0.4, rt), (0.25, 0.25, 0.3), "trim"),
      box("vent_b", (1.85, 0.4, rt), (0.25, 0.25, 0.3), "trim"),
      cyl("pipe", (-1.4, 0.2, rt + 0.85), 0.05, 0.25, "trim", verts=8)]
stages.append(s4)

# 5. Stairs at the right side, planters at the door, lamp post, picket fence
steps = [box(f"step_{i}", (W / 2 + 0.25 + i * 0.3, D / 2 - 1.0, i * 0.12), (0.3, 0.9, 0.12), "wood")
         for i in range(6)]
planters = []
for i, x in enumerate([-1.9, 0.5]):
    planters.append(box(f"planter_{i}", (x, -D / 2 - 0.45, 0), (0.6, 0.3, 0.3), "wood"))
    planters.append(sphere(f"bush_{i}", (x + 0.3, -D / 2 - 0.45, 0.45), 0.22, "leaf"))
lamp = [cyl("lamp_pole", (W / 2 + 1.0, -D / 2 - 0.6, 0), 0.04, 2.0, "pole", verts=8),
        sphere("lamp_glow", (W / 2 + 1.0, -D / 2 - 0.6, 2.1), 0.14, "glow")]
fence = [box(f"picket_{i}", (-W / 2 - 1.4 + i * 0.18, -D / 2 - 1.0, 0.0), (0.07, 0.07, 0.75), "fence")
         for i in range(14)]
stages.append(steps + planters + lamp + fence)

# 6. Trees at the left corner
trees = []
for i, (x, y, s) in enumerate([(-3.4, 1.4, 1.0), (-3.0, 2.2, 0.8), (-3.8, 2.4, 0.7)]):
    trees.append(cyl(f"trunk_{i}", (x, y, 0), 0.08 * s, 0.9 * s, "trunk", verts=8))
    bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.6 * s, depth=1.8 * s,
                                    location=(x, y, 1.8 * s))
    cone = bpy.context.active_object
    cone.name = f"tree_{i}"
    cone.data.materials.append(MATS["leaf"])
    trees.append(cone)
stages.append(trees)

# ---- Animate: stages grow one after another ----------------------------------
for si, parts in enumerate(stages):
    f0, f1 = stage_frames(si, len(stages))
    for obj in parts:
        grow(obj, f0, f1)
grow(ground, 1, 20)

# ---- Camera orbit -----------------------------------------------------------
bpy.ops.object.camera_add(location=(8, -8, 4))
cam = bpy.context.active_object
cam.data.lens = 50
scene.camera = cam
target = bpy.data.objects.new("cam_target", None)
scene.collection.objects.link(target)
target.location = (0, 0, 1.4)
con = cam.constraints.new("TRACK_TO")
con.target = target
con.track_axis = "TRACK_NEGATIVE_Z"
con.up_axis = "UP_Y"

for f in range(1, N + 1):
    t = (f - 1) / (N - 1)
    ang = math.radians(35 + 55 * t)
    radius = 10.5 - 1.5 * t
    cam.location = (radius * math.cos(ang), -radius * math.sin(ang) * 0.9, 4.2 - 0.8 * t)
    cam.keyframe_insert(data_path="location", frame=f)

# ---- Lights -----------------------------------------------------------------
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
