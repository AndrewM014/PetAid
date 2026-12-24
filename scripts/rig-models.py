"""Give the dog and cat a skeleton, so the viewer can lay them on their side.

    pip install bpy
    python scripts/rig-models.py <folder with the original GLBs> <output folder>

The originals are still models from https://mint.gg/free-3d-models (CC0 1.0).
Joints below are in the model's own space: x to its left, y up, z to its nose.
"""
import sys
from pathlib import Path

import bpy
from mathutils import Vector

# name: (parent, x, y, z). A joint named *Tip only ends the bone before it.
DOG = {
    "Back": (None, 0, 0.12, -0.50),
    "Torso": ("Back", 0, 0.10, -0.18),
    "Torso2": ("Torso", 0, 0.06, 0.10),
    "Torso3": ("Torso2", 0, 0.08, 0.36),
    "Neck1": ("Torso3", 0, 0.24, 0.46),
    "Neck2": ("Neck1", 0, 0.37, 0.50),
    "Neck3": ("Neck2", 0, 0.48, 0.53),
    "Head": ("Neck3", 0, 0.58, 0.58),
    "HeadTip": ("Head", 0, 0.54, 0.90),
    "Tail1": ("Back", 0, 0.17, -0.64),
    "Tail2": ("Tail1", 0, 0.17, -0.76),
    "Tail3": ("Tail2", 0, 0.28, -0.87),
    "Tail3Tip": ("Tail3", 0, 0.44, -0.91),
    "FrontUpperLeg": ("Torso3", 0.17, -0.08, 0.42),
    "FrontLowerLeg": ("FrontUpperLeg", 0.18, -0.34, 0.29),
    "IKFrontLeg": ("FrontLowerLeg", 0.17, -0.62, 0.32),
    "FF": ("IKFrontLeg", 0.17, -0.73, 0.35),
    "FFTip": ("FF", 0.17, -0.77, 0.44),
    "BackLeg": ("Back", 0.15, 0.00, -0.48),
    "BackUpperLeg": ("BackLeg", 0.18, -0.28, -0.36),
    "BackLowerLeg": ("BackUpperLeg", 0.17, -0.50, -0.62),
    "IKBackLeg": ("BackLowerLeg", 0.17, -0.69, -0.59),
    "FFB": ("IKBackLeg", 0.17, -0.75, -0.55),
    "FFBTip": ("FFB", 0.17, -0.77, -0.48),
}
CAT = {
    "Back": (None, 0, 0.12, -0.34),
    "Torso": ("Back", 0, 0.10, -0.06),
    "Torso2": ("Torso", 0, 0.08, 0.20),
    "Torso3": ("Torso2", 0, 0.08, 0.46),
    "Neck1": ("Torso3", 0, 0.20, 0.58),
    "Neck2": ("Neck1", 0, 0.28, 0.64),
    "Neck3": ("Neck2", 0, 0.36, 0.69),
    "Head": ("Neck3", 0, 0.43, 0.73),
    "HeadTip": ("Head", 0, 0.40, 0.93),
    "Tail1": ("Back", 0, 0.16, -0.50),
    "Tail2": ("Tail1", 0, 0.00, -0.62),
    "Tail3": ("Tail2", 0, -0.22, -0.69),
    "Tail3Tip": ("Tail3", 0, -0.28, -0.92),
    "FrontUpperLeg": ("Torso3", 0.13, -0.04, 0.54),
    "FrontLowerLeg": ("FrontUpperLeg", 0.14, -0.26, 0.45),
    "IKFrontLeg": ("FrontLowerLeg", 0.13, -0.55, 0.49),
    "FF": ("IKFrontLeg", 0.13, -0.65, 0.53),
    "FFTip": ("FF", 0.13, -0.69, 0.62),
    "BackLeg": ("Back", 0.12, 0.00, -0.34),
    "BackUpperLeg": ("BackLeg", 0.14, -0.24, -0.24),
    "BackLowerLeg": ("BackUpperLeg", 0.13, -0.42, -0.47),
    "IKBackLeg": ("BackLowerLeg", 0.13, -0.60, -0.42),
    "FFB": ("IKBackLeg", 0.13, -0.66, -0.38),
    "FFBTip": ("FFB", 0.13, -0.69, -0.32),
}


def both_sides(joints):
    """Copy every joint that is off the middle line to the other side."""
    out = {}
    for name, (parent, x, y, z) in joints.items():
        if x == 0:
            out[name] = (parent, x, y, z)
            continue
        for side, sign in (("L", 1), ("R", -1)):
            paired = parent and joints[parent][1] != 0
            out[name + side] = (parent + side if paired else parent, x * sign, y, z)
    return out


def rig(source, target, joints):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(source))
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    bpy.ops.object.select_all(action="DESELECT")
    for mesh in meshes:
        mesh.select_set(True)
    body = bpy.context.view_layer.objects.active = meshes[0]
    if len(meshes) > 1:
        bpy.ops.object.join()
    bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    # The file splits the skin along texture seams. Weights need one closed skin.
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=0.0004)
    bpy.ops.object.mode_set(mode="OBJECT")

    joints = both_sides(joints)
    at = {name: Vector((x, -z, y)) for name, (_, x, y, z) in joints.items()}
    bpy.ops.object.armature_add(location=(0, 0, 0))
    skeleton = bpy.context.object
    bpy.ops.object.mode_set(mode="EDIT")
    bones = skeleton.data.edit_bones
    bones.remove(bones[0])
    tips = [n for n in joints if "Tip" in n]
    for name in joints:
        if name not in tips:
            bones.new(name)
    first_child = {}
    for name, (parent, *_rest) in joints.items():
        if parent:
            # The spine goes on along the body, not into a leg or the tail.
            if parent not in first_child:
                first_child[parent] = name
    for name, (parent, *_rest) in joints.items():
        if name in tips:
            continue
        bones[name].head = at[name]
        bones[name].tail = at[first_child[name]]
        if parent:
            bones[name].parent = bones[parent]
    bpy.ops.object.mode_set(mode="OBJECT")

    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True)
    skeleton.select_set(True)
    bpy.context.view_layer.objects.active = skeleton
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    bare = sum(1 for v in body.data.vertices if not v.groups)
    print(f"{target.name}: {len(body.data.vertices)} points, {bare} without a bone")
    if bare > len(body.data.vertices) * 0.01:
        raise SystemExit("The skin did not attach to the skeleton.")
    bpy.ops.export_scene.gltf(filepath=str(target), export_format="GLB", export_animations=False)


if __name__ == "__main__":
    source, target = Path(sys.argv[1]), Path(sys.argv[2])
    target.mkdir(parents=True, exist_ok=True)
    rig(source / "golden-retriever-dog.glb", target / "dog.glb", DOG)
    rig(source / "bengal-cat.glb", target / "cat.glb", CAT)
