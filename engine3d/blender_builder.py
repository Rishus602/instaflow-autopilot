"""
Reusable Blender Python (bpy) Procedural 3D Scene Builder
Usage (when Blender is installed):
  blender --background --python engine3d/blender_builder.py -- engine3d/EPISODE_SCENES/ep01_the_3am_memory.json output.mp4
"""
import json
import math
import os
import sys

try:
    import bpy
except ImportError:
    print("Blender Python (bpy) must be run inside Blender: blender --background --python engine3d/blender_builder.py")
    sys.exit(1)

ROOT = os.path.dirname(os.path.abspath(__file__))

def load_json(rel):
    with open(os.path.join(ROOT, rel), "r", encoding="utf-8") as f:
        return json.load(f)

def hex_to_rgba(h, alpha=1.0):
    h = h.lstrip("#")
    return (int(h[0:2], 16) / 255.0, int(h[2:4], 16) / 255.0, int(h[4:6], 16) / 255.0, alpha)

def make_mat(name, color_hex, roughness=0.6, metallic=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_to_rgba(color_hex)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return mat

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def build_environment(env, mats):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -0.1))
    desk = bpy.context.active_object
    desk.name = "Desk"
    desk.scale = (env["desk"]["size"][0], env["desk"]["size"][2], env["desk"]["size"][1])
    desk.data.materials.append(make_mat("DeskMat", env["desk"]["color"], env["desk"]["roughness"]))

def build_rohan(spec):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(-0.55, 0.0, 0.5))
    torso = bpy.context.active_object
    torso.name = "Rohan_Torso"
    torso.scale = (spec["body"]["torsoScale"][0], spec["body"]["torsoScale"][2], spec["body"]["torsoScale"][1])
    torso.data.materials.append(make_mat("RohanHoodie", spec["appearance"]["outfitColor"], 0.78))

    bpy.ops.mesh.primitive_cube_add(size=0.82, location=(-0.55, 0.0, 1.38))
    head = bpy.context.active_object
    head.name = "Rohan_Head"
    head.data.materials.append(make_mat("RohanSkin", spec["appearance"]["skinColor"], 0.62))
    return head

def build_kai9(spec):
    bpy.ops.mesh.primitive_cube_add(size=0.68, location=(0.88, 0.3, 1.05))
    body = bpy.context.active_object
    body.name = "KAI9_Body"
    body.data.materials.append(make_mat("KAI9Shell", spec["appearance"]["shellColor"], spec["appearance"]["roughness"], spec["appearance"]["metalness"]))
    return body

def main():
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ep_path = args[0] if len(args) > 0 else os.path.join(ROOT, "EPISODE_SCENES", "ep01_the_3am_memory.json")
    out_mp4 = args[1] if len(args) > 1 else os.path.join(ROOT, "output_blender.mp4")

    with open(ep_path, "r", encoding="utf-8") as f:
        ep = json.load(f)

    env = load_json(f"ENVIRONMENT_LIBRARY/{ep['environmentId']}.json")
    rohan_spec = load_json("CHARACTER_LIBRARY/rohan.json")
    kai_spec = load_json("CHARACTER_LIBRARY/kai9.json")
    mats = load_json("MATERIAL_LIBRARY/materials.json")
    shots = load_json("CAMERA_PRESETS/shots.json")

    clear_scene()
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items.keys() else "BLENDER_EEVEE"
    scene.render.resolution_x = ep["output"]["width"]
    scene.render.resolution_y = ep["output"]["height"]
    scene.render.fps = ep["output"]["fps"]
    scene.frame_start = 1
    scene.frame_end = int(ep["output"]["durationSec"] * ep["output"]["fps"])
    scene.render.image_settings.file_format = "FFMPEG"
    scene.render.ffmpeg.format = "MPEG4"
    scene.render.ffmpeg.codec = "H264"
    scene.render.filepath = out_mp4

    build_environment(env, mats)
    r_head = build_rohan(rohan_spec)
    kai = build_kai9(kai_spec)

    # Key light
    bpy.ops.object.light_add(type="POINT", location=(1.4, -2.0, 2.5))
    key = bpy.context.active_object
    key.data.energy = 260
    key.data.color = (1.0, 0.72, 0.45)

    # Hover keyframes on KAI-9
    for f in range(1, scene.frame_end + 1, 6):
        kai.location.z = 1.05 + math.sin(f * 0.14) * 0.09
        kai.keyframe_insert(data_path="location", frame=f)

    # Camera
    bpy.ops.object.camera_add(location=(0.16, -6.2, 1.5))
    cam = bpy.context.active_object
    cam.rotation_euler = (math.pi / 2, 0, 0)
    scene.camera = cam

    bpy.ops.render.render(animation=True)
    print(f"Rendered Blender procedural 3D animation -> {out_mp4}")

if __name__ == "__main__":
    main()
