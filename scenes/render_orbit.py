"""Blender scene: glossy spheres orbiting a central sphere, 4K, 10 s seamless loop.

Run headless:  blender -b -P scenes/render_orbit.py -- renders
"""
import math
import os
import sys

import bpy

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT_DIR = argv[0] if argv else "renders"
os.makedirs(OUT_DIR, exist_ok=True)

FPS = 30
N = 300  # 10 s
TAU = 2 * math.pi

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

engines = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"
if hasattr(scene.eevee, "taa_render_samples"):
    scene.eevee.taa_render_samples = 32

scene.render.resolution_x = 3840
scene.render.resolution_y = 2160
scene.render.resolution_percentage = 100
scene.render.fps = FPS
scene.frame_start = 1
scene.frame_end = N

# Blender 5.x: video output needs media_type = VIDEO before the FFMPEG format
if hasattr(scene.render.image_settings, "media_type"):
    scene.render.image_settings.media_type = "VIDEO"
scene.render.image_settings.file_format = "FFMPEG"
scene.render.ffmpeg.format = "MPEG4"
scene.render.ffmpeg.codec = "H264"
scene.render.ffmpeg.constant_rate_factor = "HIGH"
scene.render.ffmpeg.ffmpeg_preset = "GOOD"  # Blender 5 enum: BEST / GOOD / REALTIME
scene.render.filepath = os.path.join(OUT_DIR, "orbit_glossy_4k.mp4")

# World: dark background
world = bpy.data.worlds.new("World")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.02, 0.03, 0.07, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.5
scene.world = world


def make_mat(name, color, metal=0.0, rough=0.25):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Roughness"].default_value = rough
    return mat


def add_sphere(name, radius, color, metal=0.0, rough=0.25):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, segments=64, ring_count=32)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(make_mat(name + "_mat", color, metal, rough))
    return obj


# Camera: on -Y axis, looking toward +Y (Blender Z is up)
bpy.ops.object.camera_add(location=(0, -7, 0), rotation=(math.radians(90), 0, 0))
scene.camera = bpy.context.active_object
scene.camera.data.lens = 50

# Lights
bpy.ops.object.light_add(type="SUN", location=(0, 0, 5))
sun = bpy.context.active_object
sun.data.energy = 3.0
sun.rotation_euler = (math.radians(45), 0, math.radians(30))
bpy.ops.object.light_add(type="AREA", location=(3, -4, 4))
area = bpy.context.active_object
area.data.energy = 800
area.data.size = 4

# Central glossy sphere
center = add_sphere("center", 0.85, (1.0, 0.5, 0.45), rough=0.2)

# Orbiting spheres: positions are keyframed for every frame so the loop is seamless
palette = [(0.4, 0.8, 1.0), (1.0, 0.85, 0.4), (0.7, 0.5, 1.0), (0.5, 1.0, 0.7)]
orbiters = []
for i in range(8):
    orbiters.append(add_sphere(f"orbit_{i}", 0.36, palette[i % 4], rough=0.15))

for f in range(1, N + 1):
    t = (f - 1) / N
    scene.frame_set(f)
    for i, obj in enumerate(orbiters):
        th = TAU * t + i * TAU / len(orbiters)
        obj.location = (1.9 * math.cos(th), 0.45 * math.sin(2 * th), 1.9 * math.sin(th))
        obj.keyframe_insert(data_path="location", frame=f)

# Linear interpolation so motion is constant speed
for obj in orbiters:
    if obj.animation_data and obj.animation_data.action:
        for fc in obj.animation_data.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR"

bpy.ops.render.render(animation=True)
print("DONE", scene.render.filepath, flush=True)
