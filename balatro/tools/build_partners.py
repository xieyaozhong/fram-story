"""Jester Deck • the six schools. Editable 3D portrait studies, Blender 5.2 LTS.
python build_partners.py --out renders [--save] [--gpu] [--width 448] [--samples 24] [--only moon nine]
Or blender -b -P build_partners.py -- --out renders --save
"""

import argparse
import sys
from functools import lru_cache
from math import cos, pi, radians, sin, sqrt, tau
from pathlib import Path
from random import Random

import bpy
from mathutils import Vector

schools = {
    "twin": "E63288",
    "powder": "F03914",
    "moon": "5157ED",
    "volt": "05B4C4",
    "rock": "EB9A27",
    "nine": "74D933",
}
sides = (-1, 1)
ink, gold, brass, ivory, red = "170F25", "F7B64B", "9F5625", "FFF0CF", "D71038"


def rgb(code):
    return tuple(((v / 255 + 0.055) / 1.055) ** 2.4 for v in bytes.fromhex(code))


@lru_cache(None)
def mat(code, metal=0.0, rough=0.34, light=0.0, bump=0.0):
    if not isinstance(code, str):
        return code
    m = bpy.data.materials.new(code)
    m.diffuse_color = (*rgb(code), 1)
    tree = m.node_tree
    bs = tree.nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value = m.diffuse_color
    bs.inputs["Metallic"].default_value = metal
    bs.inputs["Roughness"].default_value = rough
    if light:
        bs.inputs["Emission Color"].default_value = m.diffuse_color
        bs.inputs["Emission Strength"].default_value = light
    if bump:
        noise = tree.nodes.new("ShaderNodeTexNoise")
        noise.location = (-650, 150)
        noise.inputs["Scale"].default_value = 12 if bump > 0.2 else 85
        detail = tree.nodes.new("ShaderNodeBump")
        detail.location = (-340, 150)
        detail.inputs["Strength"].default_value = bump
        detail.inputs["Distance"].default_value = 0.032
        tree.links.new(noise.outputs["Fac"], detail.inputs["Height"])
        tree.links.new(detail.outputs["Normal"], bs.inputs["Normal"])
    return m


def glow(code, power=2):
    return mat(code, light=power)


def silk(code):
    return mat(code, 0.1, 0.45, bump=0.11)


def link(data, name, parent, xyz, color=None, rot=(0, 0, 0)):
    ob = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(ob)
    ob.parent = parent
    ob.location = xyz
    ob.rotation_euler = tuple(map(radians, rot))
    if color:
        data.materials.append(mat(color))
    return ob


def group(parent, name, xyz=(0, 0, 0), rot=(0, 0, 0)):
    ob = link(None, name, parent, xyz, rot=rot)
    ob.empty_display_size = 0.12
    return ob


def mesh(parent, name, xyz, vertices, faces, color, rot=(0, 0, 0), bevel=0.0, smooth=True):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    for p in data.polygons:
        p.use_smooth = smooth
    ob = link(data, name, parent, xyz, color, rot)
    if bevel:
        mod = ob.modifiers.new("Polished edges", "BEVEL")
        mod.width, mod.segments, mod.harden_normals = bevel, 4, True
        ob.modifiers.new("Face normals", "WEIGHTED_NORMAL")
    return ob


def loft(p, xyz, rows, color, name="Turned", rot=(0, 0, 0), n=48, bevel=0.0, smooth=True):
    """Horizontal sections, bottom to top. Each is (height, radius X, radius Y, [Y offset])."""
    verts = [
        (r[1] * cos(t * tau / n), r[2] * sin(t * tau / n) + (r[3] if len(r) > 3 else 0), r[0])
        for r in rows
        for t in range(n)
    ]
    faces = [
        (i + j, i + k, i + k + n, i + j + n)
        for i in range(0, len(verts) - n, n)
        for j in range(n)
        for k in [(j + 1) % n]
    ]
    faces.extend([tuple(reversed(range(n))), tuple(range(len(verts) - n, len(verts)))])
    return mesh(p, name, xyz, verts, faces, color, rot, bevel, smooth)


def oval(p, xyz, radii, color, rot=(0, 0, 0), name="Bead"):
    a, b, c = (radii,) * 3 if isinstance(radii, (int, float)) else radii
    return loft(
        p,
        xyz,
        [(c * sin(v), a * cos(v), b * cos(v)) for i in range(21) for v in [(i / 20 - 0.5) * (pi - 0.002)]],
        color,
        name,
        rot,
        n=32,
    )


def tube(p, points, width, color, name="Piping", loop=False, sharp=False):
    data = bpy.data.curves.new(name, "CURVE")
    data.dimensions = "3D"
    data.resolution_u, data.bevel_resolution = 10, 3
    data.bevel_depth, data.use_fill_caps = width, True
    sp = data.splines.new("POLY" if sharp else "BEZIER")
    pts = sp.points if sharp else sp.bezier_points
    pts.add(len(points) - 1)
    for dst, src in zip(pts, points):
        dst.co = (*src[:3], 1) if sharp else src[:3]
        if not sharp:
            dst.handle_left_type = dst.handle_right_type = "AUTO"
        if len(src) > 3:
            dst.radius = src[3]
    sp.use_cyclic_u = loop
    return link(data, name, p, (0, 0, 0), color)


def ring(p, xyz, rx, ry, width, color, rot=(0, 0, 0)):
    o = tube(p, [(rx * cos(a * pi / 8), ry * sin(a * pi / 8), 0) for a in range(16)], width, color, "Rim", True)
    o.location, o.rotation_euler = xyz, tuple(map(radians, rot))
    return o


def facet(p, xyz, points, depth, color, bevel=0.015, rot=(0, 0, 0), name="Enamel"):
    n = len(points)
    verts = [(x, y, z) for y in (-depth / 2, depth / 2) for x, z in points]
    faces = [tuple(range(n)), tuple(reversed(range(n, n * 2)))]
    faces += [(k, i, i + n, k + n) for i in range(n) for k in [(i + 1) % n]]
    ob = mesh(p, name, xyz, verts, faces, color, rot, bevel, False)
    if ob.data.polygons[0].normal.y > 0:
        ob.data.flip_normals()
    return ob


def block(p, xyz, size, color, bevel=0.04, rot=(0, 0, 0), name="Block"):
    x, y, z = (v / 2 for v in size)
    return facet(p, xyz, [(-x, -z), (x, -z), (x, z), (-x, z)], y, color, bevel, rot, name)


def diamond(p, xyz, r, color, rot=(0, 0, 0)):
    return facet(p, xyz, [(0, r), (-0.54 * r, 0), (0, -r), (0.54 * r, 0)], 0.32 * r, color, 0.07 * r, rot)


def crest(p, xyz, r, color):
    oval(p, xyz, (r, 0.48 * r, r), gilt)
    x, y, z = xyz
    oval(p, (x, y - 0.34 * r, z), (0.76 * r, 0.43 * r, 0.76 * r), color)
    ring(p, (x, y - 0.36 * r, z), 0.85 * r, 0.85 * r, 0.062 * r, gilt, (90, 0, 0))


def card(p, xyz, rot, suit, scale=1.0, stock=ivory):
    c = group(p, "Playing card • " + suit, xyz, rot)
    c.scale = (scale,) * 3
    block(c, (0, 0, 0), (0.71, 0.07, 1), stock, 0.032, name="Stock")
    tube(
        c,
        [(x, -0.038, z) for x, z in [(-0.30, 0.44), (-0.30, -0.44), (0.30, -0.44), (0.30, 0.44)]],
        0.008,
        gilt,
        loop=True,
        sharp=True,
    )
    col = red if suit == "heart" else ink
    for x, z, s in [(0, 0, 1), (-0.222, 0.333, 0.28), (0.222, -0.333, -0.28)]:
        f = group(c, "Suit", (x, -0.051, z))
        f.scale = (s, abs(s), s)
        if suit == "club":
            for px, pz in [(0, 0.11), (-0.102, -0.033), (0.102, -0.033)]:
                oval(f, (px, 0, pz), (0.102, 0.014, 0.102), col)
        else:
            pts = [
                (sin(a) ** 3 * 0.193, (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a) + 2) * 0.012)
                for i in range(48)
                for a in [tau * i / 48]
            ]
            facet(f, (0, 0, 0), pts, 0.017, col, 0.002, (0, 180 if suit == "spade" else 0, 0))
        if suit != "heart":
            facet(f, (0, 0, -0.12), [(0, 0.12), (-0.065, -0.10), (0.065, -0.10)], 0.017, col, 0.002)
    return c


def jacket(root, color, trim, width=1.0, studs=True):
    p = group(root, "Tailoring")
    p.scale.x = width
    loft(
        p,
        (0, 0, 0),
        [
            (-3, 1.87, 0.81),
            (-2.1, 1.75, 0.80),
            (-1.51, 1.63, 0.75),
            (-1.22, 1.5, 0.68),
            (-1, 1.27, 0.62),
            (-0.79, 0.68, 0.46),
            (-0.47, 0.43, 0.38),
        ],
        color,
        "Coat",
        bevel=0.07,
    )
    for s in sides:
        for x, w, col in [(0.84, 0.12, trim), (0.97, 0.018, gilt)]:
            tube(
                p,
                [
                    (s * 0.50, -0.24, -0.64),
                    (s * x, -0.59, -1.11),
                    (s * x * 0.65, -0.77, -1.78),
                    (s * 0.15, -0.84, -2.58),
                ],
                w,
                col,
                "Lapel",
            )
        if not studs:
            continue
        for i in range(3):
            oval(p, (s * (1.17 - i * 0.19), -0.516 - i * 0.079, -1.39 - i * 0.40), (0.058, 0.081, 0.058), gilt)
    return p


def glove(p, xyz, col, scale=1, angle=0, closed=False):
    h = group(p, "Glove", xyz, (0, angle, 0))
    h.scale = (scale,) * 3
    oval(h, (0, 0, 0), (0.31, 0.184, 0.359), col, name="Palm")
    for i in range(4):
        a = i - 1.5
        tip = (a * 0.146, -0.139, 0.22 - 0.03 * abs(a)) if closed else (a * 0.235, -0.09, 0.74 - 0.112 * abs(a))
        tube(h, [(a * 0.14, 0, 0.08), (a * 0.15, 0, 0.32 if closed else 0.43), (*tip, 0.85)], 0.081, col, "Digit")
        oval(h, tip, 0.069, col)
    digit = (-0.242 if closed else -0.476, -0.215, 0.219)
    tube(h, [(-0.188, -0.036, -0.093), (-0.34, -0.118, 0.091), digit], 0.106, col, "Thumb")
    oval(h, digit, 0.106, col)
    ring(h, (0, 0.02, -0.246), 0.296, 0.226, 0.017, brass)
    oval(h, (0, 0.02, -0.31), (0.31, 0.25, 0.127), gilt)
    return h


def grip(root, xyz, angle, suit, glove_color, coat, size=1.0, stock=ivory):
    h = group(root, "Card hand", xyz, (0, angle, 0))
    h.scale = (size,) * 3
    card(h, (0, 0, 0), (0, 0, 0), suit, stock=stock)
    oval(h, (0.02, 0.11, -0.44), (0.27, 0.14, 0.26), glove_color)
    for i in range(4):
        oval(
            h, ((i - 1.5) * 0.117, -0.094, -0.45 + 0.05 * cos(i - 1)), (0.066, 0.09, 0.133), glove_color, (0, 8, 0)
        )
    oval(h, (0.24, -0.05, -0.32), (0.091, 0.102, 0.178), glove_color, (0, -22, 0))
    oval(h, (0, 0.12, -0.69), (0.29, 0.23, 0.12), gilt)
    tube(h, [(0, 0.12, -0.74), (-0.12, 0.28, -1.25), (-0.18, 0.52, -1.95)], 0.297, coat, "Sleeve")
    return h


def star(p, xyz, r, color):
    pts = [
        (cos(t * pi / 4) * (0.72 if t % 2 == 0 else 0.21) * r, sin(t * pi / 4) * (1 if t % 2 == 0 else 0.21) * r)
        for t in range(8)
    ]
    return facet(p, xyz, pts, r * 0.14, color, 0.01 * r)


def studio(key, duel, args):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mat.cache_clear()
    global gilt
    gilt = mat(gold, 0.84, 0.235)
    scene = bpy.context.scene
    scene.name = key + (" · Duel" if duel else " · Portrait")
    scene.render.engine = "CYCLES"
    scene.cycles.samples = args.samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 5
    if args.gpu:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "OPTIX"
        prefs.refresh_devices()
        for dev in prefs.devices:
            dev.use = dev.type == "OPTIX"
        scene.cycles.device = "GPU"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.render.resolution_x = args.width
    scene.render.resolution_y = round(args.width * 1.25)
    scene.render.resolution_percentage = 100
    scene.world = bpy.data.worlds.new("Midnight")
    scene.world.color = (0.045, 0.048, 0.104)
    camera = bpy.data.cameras.new("Portrait")
    camera.type = "ORTHO"
    camera.ortho_scale = 5.0
    scene.camera = link(camera, "Portrait", None, (0, -12, 0), rot=(90, 0, 0))
    stage = group(None, "Stage")
    tone = schools[key]
    for name, pos, code, energy, size in [
        ("Softbox", (-3.7, -5, 4.9), "FFE3CB", 680, 4.1),
        ("Bounce", (3, -4, 1.1), "C1CCFF", 235, 3.4),
        ("Right edge", (3, 1.3, 2), tone, 870, 2.1),
        ("Left edge", (-2.4, 1, 1.9), "B9B3FF", 570, 1.8),
        ("Top", (0, 0.55, 4.9), "FFF7CD", 260, 1.7),
    ]:
        light = bpy.data.lights.new(name, "AREA")
        light.shape, light.size, light.energy, light.color = "DISK", size, energy, rgb(code)
        lamp = link(light, name, stage, pos)
        lamp.rotation_euler = (-Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    # A radial gradient on the backdrop, independent of exposure on the actor.
    back = bpy.data.materials.new("Velvet")
    tree = back.node_tree
    tree.nodes.clear()

    def node(kind, x):
        n = tree.nodes.new("ShaderNode" + kind)
        n.location = (x, 0)
        return n

    coord = node("TexCoord", -900)
    dist = node("VectorMath", -690)
    dist.operation = "DISTANCE"
    dist.inputs[1].default_value = (0, 0, 0)
    ramp = node("ValToRGB", -450)
    ramp.color_ramp.elements[0].color = (*(v * 0.67 for v in rgb(tone)), 1)
    ramp.color_ramp.elements[1].color = (0.005, 0.001, 0.011, 1)
    fac = node("Math", -560)
    fac.operation = "MULTIPLY"
    fac.inputs[1].default_value = 0.384
    emit = node("Emission", -110)
    out = node("OutputMaterial", 140)
    for a, b in [
        (coord.outputs["Object"], dist.inputs[0]),
        (dist.outputs[1], fac.inputs[0]),
        (fac.outputs[0], ramp.inputs[0]),
        (ramp.outputs[0], emit.inputs[0]),
        (emit.outputs[0], out.inputs[0]),
    ]:
        tree.links.new(a, b)
    wall = block(stage, (0, 2.6, 0.56), (7, 0.05, 8), back, 0)
    wall.visible_diffuse = wall.visible_glossy = False
    for r in [2.08, 2.135]:
        ring(stage, (0, 2.31, 0.22), r, r, 0.006, glow("A55F17", 0.35), (90, 0, 0))
    for k in range(15):
        x, z = cos(pi * k / 14), sin(pi * k / 14)
        tube(
            stage,
            [(x * 1.30, 2.3, z * 1.30 + 0.22, 0.06), (x * 3.5, 2.3, z * 3.5 + 0.22)],
            0.009,
            glow("A56521", 0.28),
        )
    rng = Random(52)
    for i in range(42):
        x, z = rng.uniform(-2, 2), rng.uniform(-2.35, 2.4)
        if abs(x) > 1.14 or z > 1.72:
            oval(stage, (x, 2.15, z), rng.uniform(0.009, 0.024), glow(tone if i % 2 else gold, 1.65))
    for s in sides:
        for x, z, r in [(1.21, 2.12, 0.085), (1.81, 1.52, 0.131), (1.58, 0.44, 0.06), (1.84, -0.18, 0.10)]:
            star(stage, (s * x, 2.19, z), r, glow("FFCF5C", 3))
    if duel:
        for i in range(2):
            ring(
                stage, (0, 0.35, -0.94), 2.56, 1.95, 0.011 + i * 0.007, glow(tone, 3), (12 + i * 3, -16 - i * 6, 0)
            )
    root = group(None, key.upper())
    return scene, root


def powder(p, duel):
    leather = mat("41202A", 0.18, 0.39, bump=0.15)
    coal = mat("1D1723", 0.47, 0.25)
    flare = glow("FF9A0F", 2.8)
    jacket(p, leather, silk("E9AC6B"))
    for k in range(3):
        ring(p, (0, -0.04, -0.60 - 0.108 * k), 0.79, 0.73, 0.142, silk("C81020"), (0, (-1) ** k * 9, 0))
    tube(
        p,
        [(0.48, 0.03, -0.52), (0.99, 0.12, -0.47), (1.52, 0.26, -0.13), (2.14, 0.28, -0.31, 0.05)],
        0.21,
        silk(red),
        "Scarf",
    )
    h = group(
        p, "Bomb", (-0.09 if duel else 0.05, 0, 0.60), (-5 if duel else 6, 13 if duel else -8, 14 if duel else -13)
    )
    oval(h, (0, 0, 0), 1.075, coal, name="Black enamel")
    tube(p, [(0, -0.79, -0.704), (0, -0.83, -1.431), (0, -0.866, -2.61)], 0.061, leather, "Zip")
    for i in range(16):
        block(p, ((i % 2 - 0.5) * 0.041, -0.888, -1.013 - i * 0.103), (0.069, 0.033, 0.049), gilt, 0.009)
    for s in sides:
        for i in range(22):
            a = i / 21
            x = 0.843 - 0.515 * a - 0.17 * a * a
            oval(p, (s * x, -0.666 - 0.20 * a, -1.14 - a * 1.433), (0.119, 0.125, 0.106), silk("D99F71"))
    ring(h, (0, 0, 0.46), 0.98, 0.98, 0.097, leather)
    ring(h, (0, 0, 0.395), 1.0, 1.0, 0.018, gilt)
    for s in sides:
        lens = group(h, "Aviator lens", (0.42 * s, -0.81, 0.645), (-32, 0, s * 21))
        oval(lens, (0, 0, 0), (0.384, 0.135, 0.36), leather)
        for r, y, c in [(0.32, -0.09, gilt), (0.252, -0.141, brass)]:
            ring(lens, (0, y, 0), r, r, 0.046, c, (90, 0, 0))
        oval(lens, (0, -0.117, 0), (0.264, 0.077, 0.264), mat("FF7107", 0.44, 0.14, light=0.28))
        eye = group(h, "Eye", (0.391 * s, -0.953, 0.072), (0, 0, 20 * s))
        oval(eye, (0, 0, 0), (0.249, 0.095, 0.265), flare)
        oval(eye, (-s * 0.043, -0.098, 0.046), (0.101, 0.041, 0.157), ink)
        oval(eye, (-0.06, -0.143, 0.115), 0.035, glow(ivory))
        if not duel:
            tube(
                eye,
                [(-s * 0.25, -0.109, 0.09), (0, -0.125, 0.185), (s * 0.253, -0.10, 0.281, 0.31)],
                0.073,
                coal,
                "Brow",
            )
    tube(h, [(-0.16, -0.923, 0.66), (0, -0.968, 0.705), (0.16, -0.923, 0.66)], 0.054, gilt, "Bridge")
    for i in range(9):
        t = (i - 4) * 0.136
        top = -0.35 + 0.42 * t * t
        low = top - (0.117 if duel else 0.236) * (1 - 0.94 * t * t)
        y = -sqrt(1.155 - t * t - ((low + top) * 0.5) ** 2)
        block(
            h,
            (t, y - 0.034, (top + low) / 2),
            (0.13, 0.086, top - low),
            flare,
            0.022,
            (19, -33 * t, 54 * t),
            "Tooth",
        )
    if duel:
        oval(h, (0, -0.878, -0.507), (0.56, 0.14, 0.322), mat("2D061D", 0, 0.65))
        oval(h, (0, -1.009, -0.649), (0.156, 0.039, 0.074), red)
        for i in range(-2, 3):
            block(
                h,
                (i * 0.144, -0.968 + i * i * 0.015, -0.754 + i * i * 0.014),
                (0.127, 0.103, 0.089),
                flare,
                0.02,
                (35, -8 * i, 6 * i),
                "Tooth",
            )
    for i in range(3):
        ring(h, (0, 0, 1.045 + 0.065 * i), 0.236, 0.236, 0.062, gilt if i != 1 else leather)
    tube(h, [(0, 0, 1.16), (0.024, 0, 1.42), (0.29, 0, 1.59), (0.64, 0, 1.44)], 0.069, silk("DFB674"), "Fuse")
    star(h, (0.64, -0.02, 1.44), 0.211, glow("FFD947", 7))
    for i in range(11):
        a = i * 2.4
        tube(
            h,
            [
                (0.64 + cos(a) * 0.084, 0, 1.44 + sin(a) * 0.084),
                (0.64 + cos(a) * 0.32, 0, 1.44 + sin(a) * 0.32, 0.01),
            ],
            0.013,
            flare,
        )
    if duel:
        for s in sides:
            z = -1.35 if s > 0 else -0.4
            tube(p, [(s * 0.93, 0, -1.36), (s * 1.46, -0.52, -1.64), (s * 1.39, -1.16, z - 0.17)], 0.33, leather)
            glove(p, (s * 1.39, -1.49, z), leather, 1.13, 17 * s, s < 0)
        card(p, (-0.187, -1.95, -1.716), (32, 26, 12), "heart", 1.38)
    else:
        grip(p, (-1.19, -1.05, -0.73), -16, "heart", leather, leather)
        for k in range(3):
            x = 0.88 + 0.173 * k
            block(p, (x, -0.89, -1.98), (0.145, 0.16, 0.54), [red, gold, "0970B0"][k])
            loft(p, (x, -0.89, -1.71), [(0, 0.085, 0.085), (0.196, 0.003, 0.003)], ivory, "Rocket")
        block(p, (1.05, -0.965, -2.32), (0.741, 0.22, 0.38), leather)
        for x in (0.793, 1.29):
            oval(p, (x, -1.08, -2.22), 0.042, gilt)


def volt(p, duel):
    teal = silk("006576")
    rubber = mat("FFAC12", 0.04, 0.366, bump=0.08)
    light = glow("FF9D0D", 6.0)
    blue = glow("32F6FF", 2.42)
    jacket(p, silk("F2A826"), teal, studs=False)
    for i in range(3):
        ring(p, (0, 0, -0.696 - 0.085 * i), 0.626, 0.617, 0.113, silk("FFA714"))
    for s in sides:
        block(p, (s * 0.80, -0.696, -1.38), (0.359, 0.18, 0.238), gilt, 0.065, (0, -22 * s, 0))
    block(p, (0, -0.756, -2.18), (1.64, 0.35, 1.07), teal, 0.155)
    block(p, (0, -0.977, -2.005), (1.25, 0.172, 0.555), gilt, 0.07)
    block(p, (0, -1.025, -2.005), (1.173, 0.174, 0.46), ink, 0.048)
    for i in range(8):
        block(p, ((i - 3.5) * 0.133, -1.127, -2.005), (0.098, 0.068, 0.32), blue if duel or i < 5 else teal, 0.021)
    h = group(p, "Bulb", (0, 0, 0.73), (0, 9 if duel else -9, 7 if duel else 10))
    glass = mat("0D334C", 0.54, 0.115)
    rows = [(-1.14, 0.414, 0.414), (-0.92, 0.479, 0.479), (-0.76, 0.63, 0.63)]
    rows += [(sin(t), cos(t), cos(t)) for t in [-0.825 + i * 0.0955 for i in range(26)]]
    loft(h, (0, 0, 0), rows, glass, "Smoked glass")
    loft(h, (0, 0, 0), [(-1.56, 0.366, 0.366), (-1.021, 0.39, 0.39)], brass, "Socket")
    for k in range(5):
        ring(h, (0, 0, -1.417 + k * 0.084), 0.403, 0.403, 0.068, gilt)
    for s in sides:
        if duel:
            oval(h, (s * 0.34, -0.969, 0.16), 0.035, light)
            ring(h, (s * 0.374, -0.947, 0.106), 0.15, 0.18, 0.035, light, (90, 0, s * 17))
            tube(h, [(s * 0.19, -0.912, 0.333), (s * 0.585, -0.687, 0.479)], 0.042, light)
        else:
            tube(
                h,
                [(s * 0.169, -1.008, 0.084), (s * 0.373, -0.957, 0.239), (s * 0.562, -0.857, 0.096)],
                0.042,
                light,
            )
        tube(h, [(s * 0.249, -0.365, -1.12), (s * 0.231, -0.616, -0.744), (s * 0.186, -0.96, -0.311)], 0.014, gilt)
        tube(
            h,
            [(s * 0.754, -0.42, 0.465, 0.08), (s * 0.91, -0.42, 0.051), (s * 0.74, -0.44, -0.531, 0.066)],
            0.022,
            blue,
        )
    tube(h, [(-0.417, -0.922, -0.13), (0, -0.963, -0.387), (0.417, -0.922, -0.13)], 0.044, light)
    if duel:
        tube(h, [(-0.417, -0.922, -0.13), (0, -1, -0.166), (0.417, -0.922, -0.13)], 0.025, light)
    cap = group(h, "Conductor cap", (-0.186, 0, 0.786), (0, -13, -8))
    oval(cap, (0, 0, 0.142), (0.867, 0.787, 0.32), teal)
    ring(cap, (0, 0, 0.046), 0.715, 0.679, 0.103, teal)
    ring(cap, (0, 0, 0.044), 0.794, 0.775, 0.016, gilt)
    oval(cap, (0, -0.548, -0.01), (0.667, 0.538, 0.066), teal)
    ring(cap, (0, -0.548, -0.017), 0.663, 0.53, 0.013, gilt)
    facet(
        cap,
        (0, -0.81, 0.201),
        [(0.043, 0.167), (-0.12, -0.02), (-0.018, -0.02), (-0.055, -0.184), (0.13, 0.037), (0.016, 0.032)],
        0.08,
        gilt,
    )
    if duel:
        for s in sides:
            z = 0.06 if s > 0 else -1.12
            tube(p, [(s * 1.0, 0, -1.5), (s * 1.53, -0.42, -1.5), (s * 1.373, -1.38, z - 0.23)], 0.332, rubber)
            glove(p, (s * 1.374, -1.56, z), rubber, 1.23 if s < 0 else 0.95, 22 * s)
            tube(
                p,
                [(s, 0.12, 0.782), (1.52 * s, 0.09, 1.28), (1.27 * s, 0, 1.29), (s * 2, 0, 2.037)],
                0.024,
                blue,
                sharp=True,
            )
    else:
        tube(p, [(1.17, 0, -1.38), (1.52, -0.56, -2.064), (1.39, -0.93, -1.093)], 0.34, rubber)
        glove(p, (1.386, -1, -0.953), rubber, 1, -14, True)
        plug = group(p, "Plug", (1.229, -1.25, -0.445), (0, -13, 0))
        block(plug, (0, 0, 0), (0.427, 0.33, 0.45), ink, 0.09)
        for s in sides:
            block(plug, (s * 0.111, 0, 0.334), (0.056, 0.077, 0.254), gilt, 0.021)
        tube(
            plug, [(0, 0, -0.14), (0.022, 0, -0.64), (-0.22, 0.10, -1.16), (0.08, 0.11, -2.17)], 0.049, ink, "Cable"
        )


def face(h, skin, hair, eyes, wink=0, laugh=False, doll=False):
    # Sculpt the chin and jaw as sections that narrow towards the front.
    rows = [
        (-1.021, 0.074, 0.12, -0.265),
        (-0.978, 0.274, 0.322, -0.239),
        (-0.84, 0.50, 0.52, -0.18),
        (-0.68, 0.688, 0.656, -0.111),
        (-0.459, 0.829, 0.762, -0.065),
        (-0.231, 0.902, 0.82, -0.025),
        (-0.045, 0.924, 0.85),
        (0.24, 0.942, 0.851),
        (0.51, 0.866, 0.801),
        (0.788, 0.735, 0.708),
        (0.974, 0.52, 0.532),
        (1.088, 0.25, 0.291),
        (1.108, 0.038, 0.039),
    ]
    head = loft(h, (0, 0, 0), rows, skin, "Cheeks and jaw")
    head.modifiers.new("Porcelain", "SUBSURF").levels = 2
    oval(h, (0, -0.821, -0.299), (0.084, 0.092, 0.071), skin, name="Nose")
    oval(h, (0, -0.811, -0.222), (0.067, 0.061, 0.146), skin)
    for s in sides:
        oval(h, (s * 0.857, -0.025, -0.296), (0.143, 0.129, 0.236), skin)
        diamond(h, (s * 0.9, -0.111, -0.562), 0.126, gilt)
        e = group(h, "Expression", (0.392 * s, -0.764, -0.081), (-3, 0, s * 26))
        tube(
            e,
            [
                (-s * 0.25, -0.018, 0.278, 0.38),
                (-s * 0.109, -0.05, 0.356),
                (0.086 * s, -0.039, 0.375, 0.84),
                (0.271 * s, 0.017, 0.312, 0.07),
            ],
            0.037,
            "50303C",
            "Eyebrow",
        )
        if wink == s or wink == 2:
            rise = 0.052 if doll else -0.067
            tube(
                e,
                [
                    (-s * 0.215, -0.016, 0, 0.22),
                    (0, -0.04, rise),
                    (0.196 * s, -0.012, 0.017),
                    (0.282 * s, 0, 0.082, 0.04),
                ],
                0.036,
                ink,
                "Wink",
            )
            for k in range(3):
                x = s * (0.10 + 0.049 * k)
                tube(
                    e,
                    [(x, -0.04, rise * (0.74 - 0.3 * k)), (x + s * 0.076, -0.071, rise - 0.066 + 0.033 * k, 0.082)],
                    0.017,
                    ink,
                )
        else:
            oval(e, (0, -0.017, 0), (0.233, 0.067, 0.162 if doll else 0.139), "FFF6F1", (0, -s * 6, 0), "Sclera")
            oval(e, (-s * 0.028, -0.072, 0), (0.141, 0.049, 0.159 if doll else 0.139), ink)
            oval(e, (-s * 0.028, -0.091, -0.01), (0.125, 0.048, 0.14 if doll else 0.121), eyes)
            oval(e, (-s * 0.028, -0.119, 0.02), (0.078, 0.031, 0.096), ink)
            oval(e, (-0.067, -0.158, 0.064), 0.037, glow("FFFFEE", 1.1))
            oval(e, (0.036, -0.155, -0.052), 0.017, glow("FFD6EB"))
            tube(
                e,
                [
                    (-s * 0.236, -0.021, -0.034, 0.1),
                    (-s * 0.14, -0.065, 0.10, 0.72),
                    (s * 0.082, -0.089, 0.151),
                    (s * 0.212, -0.037, 0.082),
                    (s * 0.325, 0.016, 0.196, 0.032),
                ],
                0.031,
                ink,
                "Liner",
            )
            for k in range(3):
                x = 0.092 + 0.05 * k
                tube(
                    e,
                    [(s * x, -0.058, 0.129 - 0.017 * k), (s * (x + 0.069), -0.055, 0.224 - 0.014 * k, 0.058)],
                    0.014,
                    ink,
                    "Lash",
                )
        if doll:
            f = group(h, "Blush", (0.582 * s, -0.652, -0.358), (11, 0, s * 39))
            oval(f, (0, 0.017, 0), (0.143, 0.017, 0.065), "FD9995")
            if s == 1:
                facet(
                    f,
                    (0, -0.027, -0.011),
                    [
                        (0, 0.044),
                        (-0.045, 0.076),
                        (-0.094, 0.04),
                        (-0.089, -0.01),
                        (0, -0.102),
                        (0.089, -0.01),
                        (0.094, 0.04),
                        (0.045, 0.076),
                    ],
                    0.016,
                    red,
                    0.008,
                )
    if laugh:
        oval(h, (0, -0.784, -0.603), (0.204, 0.05, 0.142), mat("501026", 0, 0.6), (19, 0, 0))
        tube(
            h,
            [
                (-0.217, -0.802, -0.531, 0.05),
                (-0.131, -0.817, -0.683),
                (0, -0.812, -0.733),
                (0.131, -0.817, -0.683),
                (0.217, -0.802, -0.531, 0.05),
            ],
            0.023,
            red,
            "Lips",
        )
        oval(h, (0, -0.801, -0.683), (0.129, 0.035, 0.051), "E95267", (19, 0, 0))
        tube(
            h,
            [(-0.213, -0.798, -0.501, 0.12), (0, -0.864, -0.564), (0.213, -0.798, -0.501, 0.12)],
            0.044,
            ivory,
            "Smile",
        )
    else:
        tube(
            h,
            [
                (-0.216, -0.783, -0.48, 0.05),
                (-0.074, -0.832, -0.537),
                (0.074, -0.832, -0.537),
                (0.216, -0.783, -0.48, 0.05),
            ],
            0.042,
            red,
            "Lips",
        )
        tube(h, [(-0.168, -0.801, -0.51, 0.05), (0, -0.839, -0.592), (0.168, -0.801, -0.51, 0.05)], 0.038, "FE4D68")
        tube(h, [(-0.20, -0.796, -0.487, 0.1), (0, -0.868, -0.546), (0.20, -0.796, -0.487, 0.1)], 0.011, "711137")
    oval(h, (0, 0.256, 0.154), (1.084, 0.881, 1.096), hair, name="Hair")


def ruff(p, z, r):
    n = 256
    coords = []
    for i in range(n):
        a = tau * i / n
        coords.append((cos(a), sin(a), sin(a * 14)))
    vs = [(x * r * u, y * r * u, (u - 0.23) * f * 0.16) for u in [0.32, 1.0] for x, y, f in coords]
    ob = mesh(
        p,
        "Pleated organza",
        (0, 0, z),
        vs,
        [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)],
        silk("FFEAD6"),
    )
    ob.modifiers.new("Fold", "SOLIDIFY").thickness = 0.032
    tube(p, [(r * x, r * y, z + 0.123 * f) for x, y, f in coords], 0.013, gilt, loop=True)


def twin(p, duel):
    china = mat("FFDDD3", 0.065, 0.293)
    for s in sides:
        dark = s == -1
        dress = silk("C60757" if dark else "25132F")
        hair = mat("201128" if dark else "FFF1F8", 0.21, 0.236)
        bow = silk("2B1335" if dark else "EB0964")
        actor = group(p, "Rose" if dark else "Pearl", (s * 0.933, 0, 0), (0, -s * 3, 7 * s))
        h = group(actor, "Doll head", (0, 0, 0.742), (-9 if duel else 4, -s * 12, -s * 14))
        h.scale = (0.814,) * 3
        face(h, china, hair, mat("E01269", 0.24, 0.198), 0 if duel else -s, duel, True)
        for j in sides:
            for k in range(11):
                a = k * 0.177 - 0.33
                x, y = j * cos(a), sin(a)
                tube(
                    h,
                    [
                        (0.267 * x, 0.197 * y, 0.99),
                        (0.853 * x, 0.819 * y, 0.683),
                        (1.014 * x, 0.912 * y, -0.246),
                        (0.989 * x, 0.968 * y, -0.706),
                        (0.817 * x, 1.032 * y - 0.074, -0.875, 0.24),
                    ],
                    0.154,
                    hair,
                    "Bob",
                )
        for k in range(-7, 8):
            a = k * 0.132
            x, y = sin(a), -cos(a)
            tube(
                h,
                [
                    (0.159 * x, 0.174 * y, 1.088),
                    (0.68 * x, 0.638 * y, 0.924),
                    (0.911 * x, 0.871 * y, 0.556),
                    (0.97 * x, 0.904 * y, 0.418 + 0.059 * cos(2 * a)),
                ],
                0.102,
                hair,
                "Fringe",
            )
        b = group(h, "Ribbon", (s * 0.67, -0.542, 0.988), (0, s * 24, 0))
        for j in sides:
            outline = [(0, 0), (j * 0.37, 0.214), (j * 0.55, 0.222), (j * 0.565, -0.168), (j * 0.385, -0.142)]
            facet(b, (0, 0, 0), outline, 0.212, bow, 0.064)
            tube(
                b,
                [
                    (j * x, -0.105, y)
                    for x, y in [(0, 0), (0.37, 0.214), (0.55, 0.214), (0.561, -0.168), (0.22, -0.089)]
                ],
                0.014,
                gilt,
            )
        crest(b, (0, -0.122, 0), 0.159, glow("FE7425", 0.42))
        loft(
            actor,
            (0, 0, 0),
            [
                (-2.98, 1.044, 0.633),
                (-2.21, 0.628, 0.474),
                (-1.80, 0.549, 0.444),
                (-0.905, 0.747, 0.492),
                (-0.517, 0.374, 0.289),
                (-0.44, 0.224, 0.232),
            ],
            dress,
            "Bodice",
            bevel=0.1,
        )
        oval(actor, (0, 0, -0.271), (0.192, 0.18, 0.36), china)
        ruff(actor, -0.53, 0.739)
        for j in sides:
            tube(
                actor,
                [
                    (j * 0.25, -0.43, -0.654),
                    (j * 0.18, -0.485, -1.51),
                    (j * 0.16, -0.485, -2.14),
                    (j * 0.326, -0.533, -2.66),
                ],
                0.014,
                gilt,
            )
            oval(actor, (j * 0.65, 0, -1.038), (0.34, 0.405, 0.46), dress, name="Puff")
            ring(actor, (j * 0.65, 0, -1.356), 0.236, 0.286, 0.039, gilt)
            tube(actor, [(j * 0.65, 0, -1.32), (j * 0.73, 0, -1.935), (j * 0.63, -0.066, -2.74)], 0.21, dress)
        for k in range(5):
            oval(actor, (0, -0.506, -0.884 - 0.31 * k), 0.066, gilt)
        if duel:
            hand = glove(actor, (s * 0.442, -0.897, -0.769), china, 0.771, s * 19)
            hand.scale.x *= -s
            tube(
                actor,
                [(s * 0.733, -0.1, -1.91), (s * 0.541, -0.585, -1.55), (s * 0.382, -0.818, -0.943)],
                0.21,
                dress,
            )
            card(p, (s * 0.571, -1.452, -1.462), (12, -s * 19, 11 * s), "spade", 0.919)
        else:
            grip(actor, (s * 0.446, -0.887, -0.446), s * 17, "heart", china, dress, 0.805)
    if duel:
        ring(p, (0, 0.101, -1.081), 1.916, 0.777, 0.021, glow("FF389F", 4), (76, -6, 0))


def moon(p, duel):
    velvet = silk("1D215D")
    silver = mat("DBD4FF", 0.32, 0.272)
    skin = mat("FFE1CE", 0.02, 0.422)
    sapphire = mat("304DDF", 0.42, 0.133, light=0.57)
    jacket(p, velvet, silk("483F94"), 1.21)
    oval(p, (0, 0, -0.571), (0.419, 0.337, 0.67), skin)
    ring(p, (0, 0, -0.97), 0.801, 0.674, 0.21, velvet, (0, -12, 0))
    ring(p, (0, 0, -1.037), 0.986, 0.888, 0.024, gilt, (0, -12, 0))
    crest(p, (0.214, -0.94, -1.109), 0.261, sapphire)
    diamond(p, (0.214, -0.989, -1.53), 0.20, gilt)
    h = group(
        p, "Moon charioteer", (0.157 if duel else -0.052, 0, 0.623), (-13 if duel else 10, -5 if duel else -9, 19)
    )
    oval(h, (0, 0.432, 0.013), (1.335, 1.081, 1.458), velvet, name="Hood")
    face(h, skin, silver, sapphire, 0 if duel else 2)
    for s in sides:
        border = [
            (0, -0.439, 1.379),
            (0.661 * s, -0.464, 1.085),
            (1.097 * s, -0.33, 0.497),
            (1.231 * s, -0.167, -0.338),
            (0.873 * s, -0.076, -0.973),
            (0.533 * s, -0.242, -1.336),
        ]
        tube(h, border, 0.219, velvet, "Hood facing")
        tube(h, [(x, y - 0.223, z) for x, y, z in border], 0.025, gilt)
        for x, y, z in border[1:4]:
            star(h, (x, y - 0.231, z), 0.084, gilt)
        for k in range(5):
            d = k * 0.057
            wave = [
                (0, -0.666, 0.996 - 0.027 * k),
                (0.44 * s, -0.779 + d, 0.924 - 0.027 * k),
                (0.873 * s, -0.591 + d, 0.438),
                (s * (0.912 + d), -0.473, -0.162),
                (0.842 * s, -0.569 + d, -0.755),
            ]
            if s < 0:
                wave += [
                    (-0.413 - d, -0.894, -1.285),
                    (-0.614 - d, -1.271, -1.848),
                    (-1.0 - d, -1.49, -2.29),
                    (-0.714 - d, -1.62, -2.577, 0.035),
                ]
            else:
                wave += [(0.641 + d, -0.538, -1.056), (0.821 + d, -0.347, -1.632, 0.035)]
            tube(h, wave, 0.112, silver, "Silver wave")
    for s in sides:
        track = [
            (s * 0.93, -0.77, -1.347),
            (s * 1.10, -0.699, -1.714),
            (s * 1.5, -0.56, -2.09),
            (s * 1.63, -0.594, -2.496),
        ]
        tube(p, track, 0.009, gilt)
        for x, y, z in track:
            star(p, (x, y, z), 0.064, gilt)
    tube(
        h,
        [
            (-0.258, -0.911, 1.291, 0.066),
            (-0.17, -0.91, 1.06),
            (0, -0.924, 1.019),
            (0.17, -0.91, 1.06),
            (0.258, -0.911, 1.291, 0.066),
        ],
        0.063,
        gilt,
        "Crescent",
    )
    oval(h, (0, -0.931, 1.202), 0.141, glow("E0EEFF", 1.23))
    if duel:
        glove(p, (-1.081, -1.257, -1.384), silver, 1.083, -39)
        tube(p, [(-1, 0, -1.46), (-0.502, -0.667, -2.238), (-0.826, -1.212, -1.69)], 0.353, velvet)
        for x, z, r in [(-1.264, -0.25, 0.405), (-1.64, 0.698, 0.226), (1.583, 1.534, 0.176)]:
            oval(p, (x, -1.589, z), r, glow("FFDF93", 1.7))
        ring(p, (0, 0.822, -0.42), 2.266, 1.75, 0.012, glow("ADCAFF", 3.0), (18, -27, 0))
    else:
        tube(
            p,
            [
                (1.245, -0.855, -2.74),
                (1.343, -0.857, -0.084),
                (1.385, -0.851, 0.965),
                (1.599, -0.856, 1.255),
                (1.82, -0.857, 1.179),
                (1.711, -0.853, 0.937),
            ],
            0.032,
            gilt,
            "Crook",
        )
        tube(p, [(1.71, -0.857, 0.943), (1.71, -0.857, 0.67)], 0.012, gilt)
        for k in range(4):
            oval(p, (1.71, -0.857, 0.924 - 0.084 * k), 0.034, gilt)
        tube(
            p,
            [
                (1.764, -0.857, 0.702, 0.04),
                (1.555, -0.857, 0.509),
                (1.652, -0.857, 0.288),
                (1.895, -0.857, 0.338, 0.05),
            ],
            0.104,
            glow("FFDC89", 2.21),
        )
        glove(p, (1.273, -0.932, -1.14), silver, 0.827, 7, True)
        tube(p, [(1.334, -0.01, -1.452), (1.576, -0.342, -2.218), (1.256, -0.903, -1.466)], 0.258, velvet)


def rock(p, duel):
    stone = mat("918377", 0.05, 0.7, bump=0.41)
    slate = mat("534748", 0.09, 0.67, bump=0.48)
    pale = mat("D2B99A", 0.09, 0.56, bump=0.37)
    amber = glow("FFB017", 5 if duel else 2)
    moss = mat("729824", 0.04, 0.69, bump=0.38)
    jacket(p, slate, stone, 1.26, studs=False)
    for s in sides:
        tube(
            p,
            [
                (0.8 * s, -0.621, -1.223),
                (1.199 * s, -0.624, -1.533),
                (1.153 * s, -0.642, -1.74),
                (1.595 * s, -0.548, -2.145),
                (1.57 * s, -0.573, -2.38, 0.07),
            ],
            0.013,
            amber,
            "Kintsugi",
            sharp=True,
        )
        tube(
            p,
            [(1.153 * s, -0.642, -1.74), (1.434 * s, -0.685, -1.778), (1.623 * s, -0.572, -1.623, 0.035)],
            0.01,
            amber,
            "Kintsugi",
            sharp=True,
        )
    for k in range(3):
        tube(
            p,
            [
                (-1.4 + 0.2 * k, -0.856, -2.96),
                (0.451 + 0.19 * k, -0.965, -1.578),
                (1.18 + 0.161 * k, -0.484, -0.834),
            ],
            [0.228, 0.119, 0.028][k],
            [stone, slate, gilt][k],
            "Sash",
        )
    h = group(
        p,
        "Guardian",
        (0.113 if duel else 0.06, 0, 0.555),
        (9 if duel else 4, 13 if duel else -5, 24 if duel else -17),
    )
    loft(
        h,
        (0, 0, 0),
        [
            (-0.927, 0.48, 0.443),
            (-0.681, 0.795, 0.656),
            (-0.284, 0.964, 0.763),
            (0.417, 0.916, 0.809),
            (0.865, 0.81, 0.75),
        ],
        stone,
        "Stone",
        n=10,
        bevel=0.07,
        smooth=False,
    )
    for s in sides:
        block(h, (s * 0.838, 0.037, -0.038), (0.347, 0.285, 0.619), stone, 0.144, (0, 7 * s, 0))
        block(h, (s * 0.526, -0.583, -0.236), (0.558, 0.224, 0.453), stone, 0.101, (0, -17 * s, s * 31))
        eye = group(h, "Eye socket", (0.39 * s, -0.692, 0.05), (0, 0, 24 * s))
        oval(eye, (0, -0.044, 0.01), (0.276, 0.068, 0.158), slate, (0, -7 * s, 0))
        oval(eye, (0, -0.108, 0.013), (0.198, 0.057, 0.063), amber, (0, -11 * s, 0))
        tube(
            eye,
            [
                (-s * 0.31, -0.114, 0.15),
                (-s * 0.086, -0.161, 0.248),
                (s * 0.201, -0.094, 0.294),
                (s * 0.461, -0.067, 0.195, 0.041),
            ],
            0.131,
            pale,
            "Carved brow",
        )
        tube(eye, [(-s * 0.22, -0.11, -0.043), (0, -0.093, -0.09), (s * 0.27, -0.068, -0.04, 0.06)], 0.034, stone)
        tube(
            h,
            [
                (0.089 * s, -0.916, -0.314),
                (0.389 * s, -1, -0.452),
                (0.736 * s, -0.793, -0.576),
                (0.87 * s, -0.638, -0.45, 0.027),
            ],
            0.117,
            pale,
            "Moustache",
        )
        tube(
            h,
            [
                (s * 0.818, -0.458, 0.33),
                (s * 0.732, -0.559, 0.129),
                (s * 0.86, -0.402, 0.022),
                (s * 0.727, -0.713, -0.19, 0.05),
            ],
            0.016,
            amber,
            "Kintsugi",
            sharp=True,
        )
    loft(
        h,
        (0, -0.792, -0.032),
        [(-0.276, 0.079, 0.124), (-0.196, 0.209, 0.228), (-0.049, 0.143, 0.142), (0.259, 0.099, 0.099)],
        pale,
        "Nose",
        n=7,
        bevel=0.064,
        smooth=False,
    )
    for i in range(-3, 4):
        x = i * 0.177
        length = 1.2 - 0.044 * i * i
        loft(
            h,
            (x, -0.748 + 0.014 * i * i, -0.446),
            [
                (-length, 0.016, 0.01, -0.192),
                (-length * 0.61, 0.109, 0.116, -0.139),
                (-0.177, 0.15, 0.172),
                (0.07, 0.127, 0.146),
            ],
            pale if i % 2 == 0 else stone,
            "Fluted beard",
            rot=(0, 7 * i, 0),
            n=6,
            bevel=0.018,
            smooth=False,
        )
    tube(
        h,
        [(-0.281, -0.965, -0.961), (-0.107, -0.98, -0.919), (0.04, -0.991, -1.029), (0.214, -0.969, -0.93, 0.032)],
        0.014,
        amber,
        "Kintsugi",
        sharp=True,
    )
    # The pan he wears is also a planter.
    for r, z, c in [
        (1.086, 0.528, slate),
        (0.998, 0.613, stone),
        (0.789, 0.742, slate),
        (0.664, 0.873, pale),
        (0.522, 1.089, stone),
    ]:
        loft(
            h,
            (0, 0, z),
            [(-0.131, r, r * 0.89), (0.111, r * 0.943, r * 0.817)],
            c,
            "Crown",
            n=16,
            bevel=0.043,
            smooth=False,
        )
    for i in range(15):
        t = i * 0.16 - 1
        oval(h, (sin(t) * 0.628, -cos(t) * 0.562, 0.837 + 0.021 * sin(i)), (0.085, 0.045, 0.041), moss)
    ring(h, (0, 0, 0.829), 0.678, 0.574, 0.033, moss)
    ring(h, (0, 0, 0.487), 1.08, 0.96, 0.021, gilt)
    block(h, (1.279, 0, 0.64), (1.044, 0.255, 0.148), stone, 0.035, (0, -9, 0))
    tube(h, [(0, -0.21, 1.14), (-0.053, -0.23, 1.414), (-0.12, -0.207, 1.512)], 0.026, moss, "Sprout")
    for s in sides:
        oval(h, (-0.124 + s * 0.174, -0.201, 1.594), (0.203, 0.09, 0.038), "99D62E", (0, -s * 26, 0))
    if duel:
        glove(p, (1.069, -1.59, -0.871), stone, 1.327, 30)
        tube(p, [(1.54, -0.179, -1.273), (1.396, -0.79, -1.646), (0.819, -1.593, -1.181)], 0.489, stone)
        for i in range(3):
            card(
                p,
                ((i - 1) * 1.041, -1.964, -1.986 + 0.201 * i),
                (29, 23 - i * 21, 18 * i - 19),
                ["club", "spade", "heart"][i],
                [0.72, 1.21, 0.634][i],
                pale,
            )
        for i in range(10):
            a = i * 2.4
            block(
                p, (1.633 * cos(a), -0.91, 1.773 * sin(a)), (0.162, 0.137, 0.14), stone, 0.02, (i * 52, 54, i * 76)
            )
    else:
        grip(p, (-1.322, -1.095, -0.714), -12, "spade", stone, slate, 1.15, pale)


def nine(p, duel):
    fur = mat("1C172D", 0.013, 0.489, bump=0.162)
    ash = mat("352844", 0.016, 0.545, bump=0.123)
    lining = silk("92C72A")
    purple = silk("501791")
    lime = glow("A5FC27", 0.671)
    coat = group(p, "Velvet cape")
    loft(
        coat,
        (0, 0, 0),
        [
            (-3, 1.953, 1.0),
            (-1.768, 1.427, 0.828),
            (-1.27, 1.02, 0.655),
            (-0.927, 0.863, 0.632),
            (-0.576, 1.308, 0.773),
        ],
        purple,
        "Mantle",
        bevel=0.101,
    )
    oval(coat, (0, -0.336, -1.60), (0.731, 0.564, 1.47), fur)
    for s in sides:
        tube(
            coat,
            [
                (s * 1.361, -0.208, -0.456),
                (0.936 * s, -0.626, -0.676),
                (0.714 * s, -0.744, -1.268),
                (s * 1.028, -0.763, -1.967),
                (s * 1.74, -0.587, -2.714),
            ],
            0.233,
            purple,
            "Collar",
        )
        tube(
            coat,
            [
                (s * 1.475, -0.132, -0.253),
                (0.901 * s, -0.796, -0.618),
                (0.577 * s, -0.882, -1.372),
                (s * 0.762, -0.958, -2.071),
                (s * 1.491, -0.681, -2.71),
            ],
            0.038,
            gilt,
            "Braid",
        )
        tube(
            coat,
            [(s * 1.35, 0, -0.422), (0.869 * s, -0.671, -0.647), (0.563 * s, -0.778, -1.36, 0.12)],
            0.13,
            lining,
        )
        for k in range(2):
            diamond(coat, (s * (1.15 + 0.14 * k), -0.99, -1.852 - k * 0.289), 0.095, gilt, (0, -s * 24, 0))
        tube(
            coat,
            [
                (s * 0.933, -0.917, -1.533, 0.04),
                (s * 1.201, -0.933, -1.667),
                (s * 1.319, -0.956, -2.041),
                (s * 1.666, -0.76, -2.423),
            ],
            0.025,
            gilt,
        )
    tube(coat, [(-0.708, -0.753, -1.141), (0, -0.942, -1.558), (0.708, -0.753, -1.141)], 0.046, silk(red))
    oval(coat, (0, -1.007, -1.783), 0.246, gilt, name="Bell")
    ring(coat, (0, -1.007, -1.806), 0.247, 0.247, 0.021, gilt)
    oval(coat, (0, -1.244, -1.775), 0.053, ink)
    tube(coat, [(0, -1.252, -1.787), (0, -1.219, -1.922)], 0.01, ink)
    h = group(p, "Familiar", (0, -0.034, 0.5), (8 if duel else -2, -9 if duel else -6, -6 if duel else 15))
    h.scale = (1.077,) * 3
    oval(h, (0, 0, 0), (1.037, 0.875, 0.877), fur, name="Head")
    for i in range(-3, 4):
        x = i * 0.092
        tube(
            h,
            [
                (x, -0.407, 0.712, 0.104),
                (x * 0.87, -0.691, 0.481),
                (x * 0.44, -0.805, 0.237 + abs(i) * 0.072, 0.008),
            ],
            0.042,
            ash,
            "Tabby",
        )
    for s in sides:
        ear = group(h, "Ear", (s * 0.632, -0.018, 0.47), (0, 10 * s, 0))
        shape = [(-0.484, -0.037), (0.013, 0.672), (0.22, 0.855), (0.302, 0.746), (0.417, -0.155)]
        for scale, y, c, b in [(1, 0, fur, 0.125), (0.688, -0.157, "81405F", 0.084)]:
            facet(
                ear,
                (0, y, 0.028),
                [(s * x * scale, z * scale) for x, z in shape],
                0.372 if scale == 1 else 0.167,
                c,
                b,
            )
        for i in range(4):
            tube(
                h,
                [
                    (s * 0.663, -0.366, -0.085 - 0.123 * i),
                    (s * 0.947, -0.251, -0.161 - 0.109 * i),
                    (s * (1.201 - i * 0.039), -0.226, -0.162 - 0.18 * i, 0.021),
                ],
                0.122,
                fur,
                "Tuft",
            )
        for i in range(4):
            tube(
                ear,
                [(s * (0.14 + 0.048 * i), -0.274, 0.413 - i * 0.065), (0.001, -0.332, 0.209 - i * 0.052, 0.03)],
                0.021,
                ash,
            )
        e = group(h, "Cat eye", (s * 0.421, -0.753, 0.044), (0, -s * (23 if duel else 11), s * 22))
        oval(e, (0, 0, 0), (0.363, 0.119, 0.27), ink)
        oval(e, (0, -0.044, 0), (0.309, 0.146, 0.219 if not duel else 0.164), lime)
        oval(e, (0, -0.181, 0.005), (0.066, 0.028, 0.213 if not duel else 0.16), ink, (0, 13 * s, 0))
        oval(e, (-0.099, -0.194, 0.093), 0.049, glow(ivory))
        oval(e, (0.124, -0.187, -0.04), 0.016, glow(ivory))
        tube(
            e,
            [
                (-s * 0.281, -0.132, 0.033, 0.04),
                (s * 0.05, -0.12, 0.214 if not duel else 0.145),
                (0.362 * s, -0.041, 0.065, 0.054),
            ],
            0.048,
            ink,
            "Lid",
        )
        oval(h, (s * 0.184, -0.81, -0.264), (0.268, 0.194, 0.19), ash)
        for k in range(3):
            tube(
                h,
                [
                    (s * 0.237, -1.018, -0.337 + 0.041 * k),
                    (s * 0.73, -1.037, -0.337 + k * 0.061),
                    (s * (1.472 - k * 0.051), -1.114, -0.538 + k * 0.144, 0.026),
                ],
                0.009,
                ivory,
                "Whisker",
            )
    facet(h, (0, -1.043, -0.16), [(-0.133, 0.045), (0, -0.087), (0.133, 0.045), (0, 0.103)], 0.111, "F08C99", 0.039)
    card(h, (0.071, -1.007, -0.983), (-7, -7, 0), "club", 1.013)
    for s in sides:
        loft(h, (s * 0.164, -1.071, -0.431), [(-0.116, 0.008, 0.006), (0.049, 0.044, 0.04)], ivory, "Fang")
    for i in range(-4, 5):
        a = i * 0.336
        x, z = 1.7 * sin(a), 0.452 + 1.714 * cos(a)
        tube(
            p,
            [(x, 0, z - 0.115, 0.02), (x, 0, z), (x + 0.049, 0, z + 0.197, 0.032)],
            0.09,
            glow("91FA18", 2.521),
            "Soul fire",
        )
        oval(p, (x, -0.08, z), 0.058, glow("EBFFAF", 3.551))
    if duel:
        for s in sides:
            z = -1.516 if s < 0 else -0.39
            tube(
                p,
                [(s * 1.084, 0.031, -1.546), (s * 1.312, -0.922, -1.401), (s * 1.366, -1.557, z)],
                0.323,
                fur,
                "Foreleg",
            )
            paw = group(p, "Paw", (s * 1.366, -1.557, z), (0, 21 * s, 0))
            oval(paw, (0, 0, 0), (0.451, 0.417, 0.342), fur)
            for k in range(-1, 2):
                oval(paw, (k * 0.242, -0.259, 0.012), (0.182, 0.215, 0.231), ash)
                tube(
                    paw,
                    [(k * 0.242, -0.41, 0.109), (k * 0.25, -0.52, 0.058), (k * 0.254, -0.611, -0.093, 0.015)],
                    0.044,
                    ivory,
                    "Claw",
                )


def main():
    if not bpy.app.background:
        raise RuntimeError("Run in background mode in a fresh process. This builder resets the scene.")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--art",
        type=Path,
        help="Pack the finished WebP reference from this portraits directory in each saved model",
    )
    parser.add_argument("--out", type=Path, default=Path("renders"))
    parser.add_argument("--only", choices=list(schools), nargs="+", default=list(schools))
    parser.add_argument("--save", action="store_true", help="Also write native editable Blender files")
    parser.add_argument("--width", type=int, default=448)
    parser.add_argument("--samples", type=int, default=24)
    parser.add_argument("--gpu", action="store_true", help="Use an NVIDIA OptiX device")
    cmd = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
    args = parser.parse_args(cmd)
    args.out = args.out.resolve()
    builders = {"twin": twin, "powder": powder, "moon": moon, "volt": volt, "rock": rock, "nine": nine}
    for key in args.only:
        for duel in (False, True):
            directory = args.out / ("duel" if duel else "base")
            directory.mkdir(parents=True, exist_ok=True)
            scene, root = studio(key, duel, args)
            builders[key](root, duel)
            bpy.context.view_layer.update()
            scene.render.filepath = str(directory / (key + ".png"))
            print("Rendering", scene.render.filepath, flush=True)
            bpy.ops.render.render(write_still=True)
            if args.save:
                if args.art:
                    ref = args.art / ("duel" if duel else "") / (key + "-v2.webp")
                    image = bpy.data.images.load(str(ref.resolve()))
                    image.name = "Game art • " + scene.name
                    image.use_fake_user = True
                    image.pack()
                    image.filepath = "//" + ref.name
                for screen in bpy.data.screens:
                    for area in screen.areas:
                        if area.type == "VIEW_3D":
                            view = area.spaces.active
                            view.region_3d.view_perspective = "CAMERA"
                            view.overlay.show_overlays = False
                            view.shading.color_type = "MATERIAL"
                scene.cycles.device = "CPU"
                scene.render.filepath = "//" + key + ".png"
                bpy.ops.wm.save_as_mainfile(filepath=str(directory / (key + ".blend")), compress=True)


if __name__ == "__main__":
    main()
