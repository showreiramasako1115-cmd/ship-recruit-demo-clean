#!/usr/bin/env python
"""海女バスケ「今日の獲物」プレビズ (Blender 5.x / bpy)

6カット x 5秒 (24fps, 9:16) の下書きアニメーションを作る。
この映像を動画生成AI (Higgsfield MAGI-2) の video_references に入れて実写化する前提。

使い方:
  python build_previz.py --blend out.blend                 # .blend を保存
  python build_previz.py --render out_dir                  # 全720フレームをPNGで出力
  python build_previz.py --render out_dir --frames 1 121   # 指定フレームだけ
  blender -b -P build_previz.py -- --blend out.blend       # Blender本体から実行する場合
"""
import argparse
import math
import os
import random
import sys
from math import cos, pi, sin
from math import radians as R

import bpy  # bpy を先に読み込む（pip版では bmesh が bpy 経由で入る）
import bmesh
from mathutils import Vector

FPS, SHOT_LEN, NSHOTS = 24, 120, 6
ZW = -1.0                       # 海面の高さ
TH, SH, FOOT = 0.36, 0.34, 0.055  # 太もも / すね / 足の厚み
RIM = Vector((0.0, 4.62, 3.05))   # リング中心
SUN_DIR = Vector((0.24, 0.96, 0.17)).normalized()


# ---------------------------------------------------------------- 基本ヘルパー
def link(o):
    bpy.context.scene.collection.objects.link(o)
    return o


def empty(name, parent=None, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, None)
    o.empty_display_size = 0.05
    link(o)
    o.parent = parent
    o.location = loc
    return o


def material(name, rgb, rough=0.7, metal=0.0, emit=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if b is None:
        b = nt.nodes.new('ShaderNodeBsdfPrincipled')
        out = next((n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'), None) or nt.nodes.new('ShaderNodeOutputMaterial')
        nt.links.new(b.outputs[0], out.inputs[0])
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*rgb, 1)
        b.inputs['Emission Strength'].default_value = emit
    m.diffuse_color = (*rgb, 1)
    return m


def finish(name, me, mat, parent, loc, rot, scale, smooth):
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    link(o)
    o.parent = parent
    o.location = loc
    o.rotation_euler = rot
    o.scale = scale
    return o


def from_bm(name, bm, mat, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), smooth=True):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return finish(name, me, mat, parent, loc, rot, scale, smooth)


def from_py(name, verts, faces, mat, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), smooth=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    return finish(name, me, mat, parent, loc, rot, scale, smooth)


def box(name, size, mat, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    return from_bm(name, bm, mat, parent, loc, rot, size, smooth=False)


def sphere(name, r, mat, seg=20, **kw):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r)
    return from_bm(name, bm, mat, **kw)


def cyl(name, r, h, mat, seg=16, r2=None, **kw):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    return from_bm(name, bm, mat, **kw)


def torus(name, major, minor, mat, seg=32, sub=8, **kw):
    verts, faces = [], []
    for i in range(seg):
        a = 2 * pi * i / seg
        for j in range(sub):
            b = 2 * pi * j / sub
            verts.append(((major + minor * cos(b)) * cos(a), (major + minor * cos(b)) * sin(a), minor * sin(b)))
    for i in range(seg):
        for j in range(sub):
            i2, j2 = (i + 1) % seg, (j + 1) % sub
            faces.append((i * sub + j, i2 * sub + j, i2 * sub + j2, i * sub + j2))
    return from_py(name, verts, faces, mat, smooth=True, **kw)


def arc_strip(name, r, a0, a1, width, mat, center=(0, 0), z=0.012, n=40):
    """コートのライン用の弧"""
    verts, faces = [], []
    for i in range(n + 1):
        a = R(a0 + (a1 - a0) * i / n)
        for rr in (r - width / 2, r + width / 2):
            verts.append((center[0] + rr * cos(a), center[1] + rr * sin(a), z))
    for i in range(n):
        faces.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    return from_py(name, verts, faces, mat)


def gable_roof(name, w, d, h, mat, loc):
    hw, hd = w / 2, d / 2
    verts = [(-hw, -hd, 0), (hw, -hd, 0), (hw, hd, 0), (-hw, hd, 0), (-hw, 0, h), (hw, 0, h)]
    faces = [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5), (0, 3, 2, 1)]
    return from_py(name, verts, faces, mat, loc=loc)


# ---------------------------------------------------------------- シーン
def build_world(M):
    scene = bpy.context.scene
    world = bpy.data.worlds.new('DawnSky')
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    bg = nt.nodes.new('ShaderNodeBackground')
    out = nt.nodes.new('ShaderNodeOutputWorld')
    add = nt.nodes.new('ShaderNodeMath')
    add.operation = 'MULTIPLY_ADD'
    add.inputs[1].default_value = 0.5
    add.inputs[2].default_value = 0.5
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    nt.links.new(sep.outputs['Z'], add.inputs[0])
    nt.links.new(add.outputs[0], ramp.inputs[0])
    nt.links.new(ramp.outputs[0], bg.inputs[0])
    nt.links.new(bg.outputs[0], out.inputs[0])
    el = ramp.color_ramp.elements
    el[0].position, el[0].color = 0.40, (0.20, 0.30, 0.42, 1)
    el[1].position, el[1].color = 1.0, (0.10, 0.25, 0.60, 1)
    for pos, col in ((0.50, (1.0, 0.52, 0.25, 1)), (0.56, (1.0, 0.74, 0.50, 1)), (0.70, (0.45, 0.62, 0.88, 1))):
        e = el.new(pos)
        e.color = col
    bg.inputs[1].default_value = 0.9

    sun = bpy.data.lights.new('Sun', 'SUN')
    sun.energy = 3.6
    sun.color = (1.0, 0.80, 0.60)
    sun.angle = R(4)
    so = link(bpy.data.objects.new('Sun', sun))
    so.location = SUN_DIR * 50
    so.rotation_euler = (-SUN_DIR).to_track_quat('-Z', 'Y').to_euler()
    sphere('SunDisc', 16, M['sun'], loc=SUN_DIR * 600)


def build_set(M):
    random.seed(7)
    # 海
    box('Sea', (4000, 4000, 0.1), M['sea'], loc=(0, 0, ZW - 0.05))
    # 陸・防波堤
    box('Land', (600, 306.3, 4), M['ground'], loc=(0, -146.85, -2))
    box('Seawall', (120, 0.5, 2.9), M['wall'], loc=(0, 6.55, -0.55))
    box('SeawallCap', (120, 0.62, 0.08), M['concrete'], loc=(0, 6.55, 0.9))
    for i in range(8):  # 消波ブロックがわりの岩
        sphere(f'Rock{i}', 1.0, M['rock'], seg=8, loc=(-22 + i * 6.3 + random.uniform(-1, 1), 7.6, ZW - 0.1),
               scale=(random.uniform(.8, 1.4), random.uniform(.6, .9), random.uniform(.5, .8)), smooth=False)
    # コート
    box('Court', (15, 12.4, 0.02), M['concrete'], loc=(0, 0, 0.0))
    W = M['line']
    box('LaneL', (0.06, 5.5, 0.004), W, loc=(-1.8, 3.15, 0.013))
    box('LaneR', (0.06, 5.5, 0.004), W, loc=(1.8, 3.15, 0.013))
    box('FTLine', (3.66, 0.06, 0.004), W, loc=(0, 0.4, 0.013))
    box('Baseline', (15, 0.06, 0.004), W, loc=(0, 5.9, 0.013))
    arc_strip('FTCircle', 1.8, 180, 360, 0.06, W, center=(0, 0.4))
    arc_strip('ThreeArc', 6.75, 192, 348, 0.06, W, center=(0, 4.62))
    # ゴール（古い手作り）
    cyl('HoopPole', 0.07, 3.6, M['rust'], loc=(0, 5.75, 1.8))
    box('HoopArm', (0.07, 0.75, 0.07), M['rust'], loc=(0, 5.4, 3.45))
    box('Backboard', (1.8, 0.05, 1.05), M['board'], loc=(0, 5.02, 3.45))
    box('BoardMark', (0.59, 0.01, 0.45), M['rust'], loc=(0, 4.99, 3.27))
    box('BoardMarkIn', (0.5, 0.012, 0.36), M['board'], loc=(0, 4.985, 3.27))
    torus('Rim', 0.23, 0.014, M['rim'], loc=tuple(RIM))
    box('RimNeck', (0.1, 0.17, 0.03), M['rim'], loc=(0, 4.92, 3.05))
    net = cyl('Net', 0.23, 0.42, M['net'], seg=12, r2=0.13, loc=(0, 4.62, 2.84), rot=(pi, 0, 0))
    bm = bmesh.new()
    bm.from_mesh(net.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if len(f.verts) > 4], context='FACES_ONLY')
    bm.to_mesh(net.data)
    bm.free()
    wf = net.modifiers.new('wire', 'WIREFRAME')
    wf.thickness = 0.012
    # 磯桶・浮き・ベンチ
    for i, (x, y) in enumerate(((4.3, -0.8), (5.0, -0.3), (4.7, -1.5))):
        cyl(f'Tub{i}', 0.3, 0.3, M['wood'], r2=0.34, loc=(x, y, 0.16))
    for i in range(7):
        sphere(f'Float{i}', 0.17, M['float'], seg=12, loc=(5.4 + random.uniform(-.5, .5), 3.6 + random.uniform(-.5, .5), 0.17 + (i % 2) * 0.2))
    box('Bench', (1.8, 0.4, 0.06), M['wood'], loc=(-5.2, 2.5, 0.42))
    for sx in (-0.75, 0.75):
        box(f'BenchLeg{sx}', (0.08, 0.36, 0.42), M['wood'], loc=(-5.2 + sx, 2.5, 0.21))
    # 軽トラ
    tx, ty = -4.6, -4.6
    box('TruckBed', (1.4, 2.0, 0.35), M['white'], loc=(tx, ty - 0.55, 0.62))
    box('TruckCab', (1.4, 1.1, 1.15), M['white'], loc=(tx, ty + 1.0, 1.0))
    box('TruckGlass', (1.3, 0.05, 0.5), M['dark'], loc=(tx, ty + 1.56, 1.25))
    for wx in (-0.62, 0.62):
        for wy in (-1.1, 0.95):
            cyl(f'Wheel{wx}{wy}', 0.27, 0.16, M['dark'], loc=(tx + wx, ty + wy, 0.27), rot=(0, pi / 2, 0))
    # 自販機・電柱
    box('Vending', (1.0, 0.7, 1.8), M['vend'], loc=(5.2, -5.6, 0.9))
    box('VendingFace', (0.86, 0.02, 0.8), M['vendglow'], loc=(5.2, -5.24, 1.25))
    for i, (x, y) in enumerate(((-7.3, -6.2), (8.6, -7.0), (-20, -9), (24, -10))):
        cyl(f'Pole{i}', 0.12, 8, M['wood'], seg=8, loc=(x, y, 4))
        box(f'PoleBar{i}', (1.8, 0.1, 0.1), M['wood'], loc=(x, y, 7.3))
    # 段々の集落
    for i in range(1, 5):
        box(f'Terrace{i}', (600, 280, 1.6), M['hill2'], loc=(0, -16 - 8 * (i - 1) - 140, i * 1.6 - 0.8))
    k = 0
    for row, (y, z) in enumerate(((-11.5, 0), (-20, 1.6), (-28, 3.2), (-36, 4.8))):
        x = -34 + random.uniform(0, 4)
        while x < 36:
            w, d, h = random.uniform(5.5, 8.5), random.uniform(4.5, 6), random.uniform(2.6, 3.2)
            if row == 0 and -7 < x < 9:   # コート背後は少し空ける
                x += 6
                continue
            body = M['plaster'] if random.random() < 0.6 else M['woodwall']
            box(f'House{k}', (w, d, h), body, loc=(x, y, z + h / 2))
            gable_roof(f'Roof{k}', w + 0.8, d + 0.9, random.uniform(1.2, 1.8), M['tile'], loc=(x, y, z + h))
            k += 1
            x += w + random.uniform(1.5, 4)
    # 山・岬
    for i, (x, y, s) in enumerate(((-90, -120, (80, 50, 42)), (20, -160, (110, 60, 58)), (120, -110, (80, 55, 36)),
                                   (-190, -70, (70, 60, 30)), (210, -60, (90, 60, 34)))):
        sphere(f'Hill{i}', 1.0, M['hill'], seg=16, loc=(x, y, 0), scale=s)
    sphere('CapeL', 1.0, M['hill'], seg=16, loc=(-170, 190, ZW), scale=(110, 45, 26))
    sphere('CapeR', 1.0, M['hill'], seg=16, loc=(230, 300, ZW), scale=(130, 60, 34))
    # 沖の岩と鳥居
    sphere('ToriiRock', 1.0, M['rock'], seg=10, loc=(17, 36, ZW), scale=(4.5, 3.4, 2.2), smooth=False)
    for sx in (-1.1, 1.1):
        cyl(f'ToriiLeg{sx}', 0.13, 3.0, M['torii'], seg=10, loc=(17 + sx, 36, ZW + 3.4))
    box('ToriiTop', (3.4, 0.24, 0.22), M['torii'], loc=(17, 36, ZW + 4.95))
    box('ToriiBar', (2.7, 0.16, 0.16), M['torii'], loc=(17, 36, ZW + 4.35))
    # 漁船
    for i, (x, y, rz) in enumerate(((-9.5, 11.5, 0.25), (10.5, 14.0, -0.4), (-24, 22, 1.2))):
        box(f'Hull{i}', (1.9, 6.2, 0.9), M['white'], loc=(x, y, ZW + 0.3), rot=(0, 0, rz))
        box(f'HullStripe{i}', (1.94, 6.24, 0.16), M['boatblue'], loc=(x, y, ZW + 0.55), rot=(0, 0, rz))
        box(f'Cabin{i}', (1.3, 1.6, 1.2), M['white'], loc=(x + sin(rz) * 1.2, y - cos(rz) * 1.2, ZW + 1.3), rot=(0, 0, rz))


def build_char(name, height, accent, M):
    s = height / 1.5
    J = {}
    root = empty(name + '_root')
    root.scale = (s, s, s)
    hips = empty(name + '_hips', root)
    sphere(name + '_pelvis', 1.0, M['cloth'], parent=hips, scale=(0.17, 0.12, 0.12))
    spine = empty(name + '_spine', hips, (0, 0, 0.05))
    sphere(name + '_torso', 1.0, M['cloth'], parent=spine, loc=(0, 0, 0.21), scale=(0.168, 0.118, 0.27))
    cyl(name + '_sash', 0.158, 0.075, accent, parent=spine, loc=(0, 0, 0.03), scale=(1, 0.74, 1))
    head = empty(name + '_head', spine, (0, 0, 0.45))
    cyl(name + '_neck', 0.04, 0.1, M['skin'], seg=10, parent=head, loc=(0, 0, 0.02))
    sphere(name + '_face', 0.105, M['skin'], parent=head, loc=(0, 0.005, 0.13))
    sphere(name + '_scarf', 0.113, M['cloth'], parent=head, loc=(0, -0.028, 0.148))
    box(name + '_mask', (0.14, 0.04, 0.05), M['dark'], loc=(0, 0.07, 0.222), parent=head)
    J.update(root=root, hips=hips, spine=spine, head=head)
    for side, sx in (('L', -1), ('R', 1)):
        sh = empty(f'{name}_sh{side}', spine, (sx * 0.185, 0, 0.39))
        sphere(f'{name}_shoulder{side}', 0.055, M['cloth'], seg=12, parent=sh)
        cyl(f'{name}_upper{side}', 0.042, 0.25, M['cloth'], seg=10, parent=sh, loc=(0, 0, -0.125))
        el = empty(f'{name}_el{side}', sh, (0, 0, -0.25))
        sphere(f'{name}_elbow{side}', 0.042, M['cloth'], seg=12, parent=el)
        cyl(f'{name}_fore{side}', 0.036, 0.22, M['cloth'], seg=10, parent=el, loc=(0, 0, -0.11))
        sphere(f'{name}_handmesh{side}', 0.05, M['skin'], seg=12, parent=el, loc=(0, 0, -0.25))
        hand = empty(f'{name}_hand{side}', el, (0, 0, -0.27))
        hip = empty(f'{name}_hip{side}', hips, (sx * 0.085, 0, -0.02))
        cyl(f'{name}_thigh{side}', 0.066, TH, M['cloth'], seg=10, parent=hip, loc=(0, 0, -TH / 2))
        kn = empty(f'{name}_kn{side}', hip, (0, 0, -TH))
        sphere(f'{name}_knee{side}', 0.056, M['cloth'], seg=12, parent=kn)
        cyl(f'{name}_shin{side}', 0.048, SH, M['cloth'], seg=10, parent=kn, loc=(0, 0, -SH / 2))
        sphere(f'{name}_foot{side}', 1.0, M['skin'], seg=12, parent=kn, loc=(0, 0.045, -SH - 0.012), scale=(0.05, 0.11, 0.042))
        J.update({'sh' + side: sh, 'el' + side: el, 'hand' + side: hand, 'hip' + side: hip, 'kn' + side: kn})
    return {'J': J, 'scale': s}


# ---------------------------------------------------------------- ポーズ
def sm(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


def lerp(a, b, u):
    return a + (b - a) * u


def seg(t, t0, t1):
    return sm((t - t0) / (t1 - t0))


def track(t, keys, ease=True):
    if t <= keys[0][0]:
        return keys[0][1]
    for (ta, va), (tb, vb) in zip(keys, keys[1:]):
        if t <= tb:
            u = (t - ta) / (tb - ta)
            u = sm(u) if ease else u
            if isinstance(va, (int, float)):
                return lerp(va, vb, u)
            return tuple(lerp(a, b, u) for a, b in zip(va, vb))
    return keys[-1][1]


def ground_hz(p):
    g = lambda k: p.get(k, 0.0)
    reach = max(cos(R(g('hip' + s + '_o'))) * (TH * cos(R(g('hip' + s))) + SH * cos(R(g('hip' + s) - g('kn' + s))))
                for s in 'LR')
    return 0.02 + reach + FOOT + g('air')


def G(p):
    q = dict(p)
    q.setdefault('hz', ground_hz(q))
    return q


def pmix(a, b, u):
    return {k: lerp(a.get(k, 0.0), b.get(k, 0.0), u) for k in set(a) | set(b)}


def ptrack(t, keys):
    if t <= keys[0][0]:
        return dict(keys[0][1])
    for (ta, pa), (tb, pb) in zip(keys, keys[1:]):
        if t <= tb:
            return pmix(pa, pb, sm((t - ta) / (tb - ta)))
    return dict(keys[-1][1])


def padd(a, **kw):
    q = dict(a)
    for k, v in kw.items():
        q[k] = q.get(k, 0.0) + v
    return q


def walk(phase, A=26, K=42, arm=22, lean=4):
    s, c = sin(phase), cos(phase)
    return dict(hipL=A * s, hipR=-A * s, knL=8 + K * max(0, c), knR=8 + K * max(0, -c),
                shL_f=-arm * s, shR_f=arm * s, elL=22, elR=22, shL_o=6, shR_o=6, lean=lean)


STAND = dict(elL=12, elR=12, shL_o=8, shR_o=8, knL=4, knR=4)
HIPS_HANDS = dict(shL_f=-15, shL_o=38, elL=95, shR_f=-15, shR_o=38, elR=95, knL=4, knR=4)
DEFENSE = dict(hipL=48, knL=82, hipR=48, knR=82, hipL_o=24, hipR_o=24, lean=24, head_p=-14,
               shL_f=35, shL_o=62, shR_f=35, shR_o=62, elL=28, elR=28)
SIT = dict(hz=0.17, hipL=92, knL=62, hipR=84, knR=28, hipL_o=14, hipR_o=14, lean=-24, head_p=-12,
           shL_f=-52, shR_f=-52, shL_o=14, shR_o=14, elL=6, elR=6)


def apply_pose(ch, root, pose):
    J = ch['J']
    g = lambda k: pose.get(k, 0.0)
    x, y, z0, h = root
    J['root'].location = (x, y, z0)
    J['root'].rotation_euler = (0, 0, R(h))
    hz = pose['hz'] if 'hz' in pose else ground_hz(pose)
    J['hips'].location = (0, 0, hz)
    J['hips'].rotation_euler = (R(-g('pitch')), R(g('roll')), R(g('yaw')))
    J['spine'].rotation_euler = (R(-g('lean')), R(g('side')), R(g('twist')))
    J['head'].rotation_euler = (R(-g('head_p')), 0, R(g('head_y')))
    J['shL'].rotation_euler = (R(g('shL_f')), R(g('shL_o')), 0)
    J['shR'].rotation_euler = (R(g('shR_f')), R(-g('shR_o')), 0)
    J['elL'].rotation_euler = (R(g('elL')), 0, 0)
    J['elR'].rotation_euler = (R(g('elR')), 0, 0)
    J['hipL'].rotation_euler = (R(g('hipL')), R(g('hipL_o')), 0)
    J['hipR'].rotation_euler = (R(g('hipR')), R(-g('hipR_o')), 0)
    J['knL'].rotation_euler = (R(-g('knL')), 0, 0)
    J['knR'].rotation_euler = (R(-g('knR')), 0, 0)


def dribble(root, side, t, freq=2.2, top=0.78, lat=0.3, fwd=0.32):
    """ドリブル中のボール位置と、手の高さ係数 u (1=手, 0=床)"""
    x, y, z0, h = root
    u = abs(cos(pi * freq * t))
    rx, ry = cos(R(h)), sin(R(h))
    fx, fy = -sin(R(h)), cos(R(h))
    p = Vector((x + rx * side * lat + fx * fwd, y + ry * side * lat + fy * fwd, z0 + 0.125 + (top - 0.125) * u))
    return p, u


def shake(t, amp, seed=0.0):
    return Vector((sin(t * 5.1 + seed) + 0.5 * sin(t * 11.3 + seed * 2), 0.6 * sin(t * 4.3 + 1 + seed),
                   sin(t * 6.7 + 2 + seed) + 0.5 * sin(t * 13.1 + seed))) * amp


# ---------------------------------------------------------------- 6カット
def shot1(t):
    """海面からボールを掲げて浮上（つかみ）"""
    hz = track(t, [(0, -0.80), (0.55, 0.02), (1.0, -0.12), (5, -0.12)]) + 0.03 * sin(2 * pi * 0.7 * t)
    legs = dict(hipL=18 + 14 * sin(5 * t), knL=40, hipR=4 - 14 * sin(5 * t), knR=34)
    up = dict(shR_f=172, shR_o=6, elR=8, shL_f=28, shL_o=48, elL=40, head_p=-12, lean=-4, **legs)
    side = dict(shR_f=34, shR_o=40, elR=96, shL_f=150, shL_o=30, elL=30, head_p=-4, lean=6, **legs)
    out = dict(shR_f=112, shR_o=62, elR=40, shL_f=80, shL_o=44, elL=40, head_p=-8, lean=2, **legs)   # 腕は外回りで下ろす
    pose = ptrack(t, [(0, up), (2.6, up), (3.0, out), (3.5, side), (5, side)])
    if t > 3.4:
        pose['shL_o'] += 14 * sin(2 * pi * 1.5 * t)      # 左手を振る
    pose['hz'] = hz
    if t < 2.4:
        pose['shR_o'] += 5 * sin(2 * pi * 1.4 * t)
    kiyo = padd(STAND, shL_f=165, shL_o=22 + 16 * sin(2 * pi * 1.6 * t), elL=18)

    def ball(H):
        return H('tome', 'R')

    cam = Vector(track(t, [(0, (2.15, 15.75, ZW + 0.24)), (5, (1.95, 15.05, ZW + 0.34))]))
    tgt = Vector(track(t, [(0, (1.5, 13, ZW + 0.40)), (0.8, (1.5, 13, ZW + 0.66)), (5, (1.5, 13, ZW + 0.62))]))
    return dict(chars={'tome': ((1.5, 13.0, ZW, 0), pose), 'sachi': ((-2.4, 5.7, 0, 0), HIPS_HANDS),
                       'kiyo': ((2.9, 5.5, 0, 0), kiyo)},
                ball=ball, cam=(cam + shake(t, 0.012), tgt, 40),
                splash=[((1.5, 13.0), t + 0.15), ((1.5, 13.0), t - 0.5)])


def shot2(t):
    """3人が朝日のコートへ歩いていく後ろ姿"""
    y = -5.6 + 1.0 * t
    ph = 2 * pi * (y / 1.25)
    tome_root = (0.0, y, 0, 0)
    bpos, u = dribble(tome_root, 1, t, freq=1.6, top=0.80)
    tome = walk(ph)
    tome.update(shR_f=18 + 8 * u, elR=42 + 40 * u, shR_o=14)
    sachi = walk(ph + 2.0)
    sachi.update(shL_f=30, elL=95, shR_f=30, elR=95, shL_o=-6, shR_o=-6)   # 手を組んで準備運動
    kiyo = walk(ph + 4.0)
    kiyo.update(shL_f=150, elL=125, shL_o=20)                              # 手ぬぐいを直す
    cam = Vector((0.25, y - 4.7 - 0.16 * t, 0.72))
    tgt = Vector((0.0, y + 3.5, 1.95))
    return dict(chars={'tome': (tome_root, tome), 'sachi': ((-1.15, y - 0.4, 0, 0), sachi),
                       'kiyo': ((1.2, y - 0.25, 0, 0), kiyo)},
                ball=lambda H: bpos, cam=(cam + shake(t, 0.01, 3), tgt, 26))


def shot3(t):
    """ローアングルのクロスオーバー → ディフェンスが尻もち"""
    low = dict(hipL=52, knL=78, hipR=30, knR=58, lean=34, head_p=-22)
    lowR = dict(low, shL_f=48, shL_o=30, elL=80)
    lowL = dict(hipR=52, knR=78, hipL=30, knL=58, lean=34, head_p=-22, shR_f=48, shR_o=30, elR=80)
    jab = 0.07 * sin(2 * pi * 1.1 * t) * (1 - seg(t, 2.2, 2.5))
    tx = track(t, [(0, 0.30), (2.4, 0.36), (2.9, -0.38), (5, -1.05)]) + jab
    ty = track(t, [(0, 0.0), (2.9, 0.08), (5, 3.0)])
    th = track(t, [(0, 0), (2.9, 4), (3.4, 16), (5, 10)])
    root = (tx, ty, 0, th)
    if t < 2.4:
        bpos, u = dribble(root, 1, t, freq=2.4, top=0.52)
        pose = dict(lowR, shR_f=20 + 10 * u, elR=30 + 38 * u, shR_o=16)
    elif t < 2.9:
        k = (t - 2.4) / 0.5                      # 右 → 床 → 左
        a, _ = dribble(root, 1, 2.5, freq=2.4, top=0.52)
        b, _ = dribble(root, -1, 2.5, freq=2.4, top=0.52)
        bpos = a.lerp(b, k)
        bpos.z = 0.125 + 0.36 * abs(cos(pi * k))
        u = abs(cos(pi * k))
        pose = pmix(dict(lowR, shR_f=24, elR=60, shR_o=4), dict(lowL, shL_f=24, elL=60, shL_o=4), sm(k))
    else:
        run = walk(2 * pi * (ty / 1.5), A=42, K=70, arm=0, lean=30)
        bpos, u = dribble(root, -1, t, freq=2.4, top=0.60, fwd=0.42)
        pose = pmix(lowL, dict(run, shL_f=22 + 10 * u, elL=32 + 38 * u, shL_o=14, shR_f=-30, elR=70, head_p=-18),
                    seg(t, 2.9, 3.3))
    # サチ：逆を突かれて尻もち
    d = G(padd(DEFENSE, side=6 * sin(2 * pi * 1.1 * t)))
    lunge = G(dict(DEFENSE, hipR_o=46, hipL_o=8, side=-24, shR_o=80, lean=30))
    tip = G(dict(hipL=30, knL=20, hipR=62, knR=50, lean=-30, shL_f=70, shL_o=50, shR_f=95, shR_o=40, elL=20, elR=20,
                 head_p=-20))
    sit = dict(SIT)
    sp = ptrack(t, [(0, d), (2.3, d), (2.75, lunge), (3.15, tip), (3.7, sit), (5, padd(sit, head_y=-40, shR_f=30))])
    sx = track(t, [(0, 0.1), (1.6, 0.28), (2.75, 0.85), (3.7, 1.0), (5, 1.0)])
    sy = track(t, [(0, 1.6), (2.75, 1.5), (3.7, 2.05), (5, 2.05)])
    kiyo = padd(STAND, shR_f=40, elR=60, shL_f=40, elL=60)
    cam = Vector(track(t, [(0, (-2.2, 2.6, 0.30)), (2.4, (-2.1, 2.5, 0.30)), (5, (-2.75, 2.1, 0.36))]))
    tgt = Vector(track(t, [(0, (0.25, 0.75, 0.85)), (2.9, (0.2, 0.8, 0.85)), (5, (-0.6, 2.6, 0.85))]))
    return dict(chars={'tome': (root, pose), 'sachi': ((sx, sy, 0, 180), sp), 'kiyo': ((2.6, 0.6, 0, 60), kiyo)},
                ball=lambda H: bpos, cam=(cam + shake(t, 0.008, 5), tgt, 26))


def shot4(t):
    """ビハインドバックパス → キヨがアリウープのロブ"""
    rx, ry = track(t, [(0, (-1.4, 0.4)), (1.2, (-1.2, 1.2)), (3.6, (-0.55, 2.5)), (4.4, (-0.3, 2.9)), (5, (-0.27, 3.0))])
    root = (rx, ry, 0, track(t, [(0, -10), (5, 0)]))
    run = walk(2 * pi * (ry / 1.3), A=38, K=65, arm=30, lean=18)
    bdr, u = dribble(root, 1, t, freq=2.4, top=0.66, fwd=0.4)
    dr = dict(run, shR_f=22 + 10 * u, elR=34 + 38 * u, shR_o=14)
    bb = dict(run, shR_f=-48, elR=62, shR_o=10, twist=-24, head_y=-40)
    cut = dict(run, head_p=-26, head_y=-25)
    gather = dict(hipL=62, knL=104, hipR=62, knR=104, lean=30, shL_f=-40, shR_f=-40, elL=20, elR=20, head_p=-30)
    jump = dict(hipL=58, knL=90, hipR=-8, knR=30, lean=-4, shR_f=158, elR=24, shL_f=40, shL_o=40, elL=40, head_p=-32)
    pose = ptrack(t, [(0, G(dr)), (1.0, G(dr)), (1.25, G(bb)), (1.7, G(cut)), (4.1, G(cut)), (4.4, G(gather)),
                      (5, padd(G(jump), hz=0.6))])
    if 1.7 < t < 4.1:   # 走りのサイクルは毎フレーム更新
        pose = G(cut)
    kh = track(t, [(0, 88), (1.7, 88), (2.5, 33), (5, 33)])
    ready = dict(STAND, shL_f=50, elL=70, shR_f=50, elR=70, hipL=14, knL=26, hipR=14, knR=26, lean=8)
    hold = dict(shL_f=52, elL=98, shR_f=52, elR=98, shL_o=-6, shR_o=-6, hipL=10, knL=18, hipR=10, knR=18)
    dip = dict(shL_f=22, elL=62, shR_f=22, elR=62, shL_o=-8, shR_o=-8, hipL=44, knL=76, hipR=44, knR=76, lean=18)
    rel = dict(shL_f=150, elL=10, shR_f=150, elR=10, shL_o=4, shR_o=4, lean=-6, head_p=-28, air=0.07)
    kp = ptrack(t, [(0, G(ready)), (1.35, G(ready)), (1.6, G(hold)), (2.3, G(hold)), (2.9, G(dip)), (3.2, G(rel)),
                    (5, G(rel))])
    sit = padd(SIT, head_y=track(t, [(0, 50), (3.2, 20), (5, -30)]), head_p=-track(t, [(0, 0), (3.2, 0), (5, 20)]))
    P1 = Vector((0.9, 3.1, 4.3))

    def ball(H):
        if t < 1.2:
            return bdr
        if t < 1.6:
            k = (t - 1.2) / 0.4
            p = H('tome', 'R').lerp(H('kiyo', 'B'), k)
            p.z += 0.25 * sin(pi * k)
            return p
        if t < 3.2:
            return H('kiyo', 'B')
        k = (t - 3.2) / 1.8
        p0 = ball.rel
        p = p0.lerp(P1, k)
        p.z = p0.z + (P1.z - p0.z) * (1 - (1 - k) ** 2)
        return p

    cam = Vector((4.2, -2.6, 3.4))
    tgt = Vector(track(t, [(0, (-1.0, 2.2, 1.0)), (3.0, (-0.8, 2.6, 1.2)), (5, (-0.6, 4.0, 2.6))]))
    return dict(chars={'tome': (root, pose), 'kiyo': ((2.3, 1.1, 0, kh), kp), 'sachi': ((1.0, 2.05, 0, 180), sit)},
                ball=ball, cam=(cam + shake(t, 0.012, 7), tgt, 26))


def shot5(t):
    """スローモーションの海女ダンク（朝日を背に）"""
    air = track(t, [(0, 0.6), (2.6, 1.45), (4.0, 1.36), (5, 0.95)])
    rx, ry = track(t, [(0, (-0.27, 3.0)), (2.6, (-0.17, 4.2)), (5, (-0.17, 4.25))])
    rise = dict(shR_f=152, elR=30, shL_f=40, shL_o=50, elL=40, hipL=70, knL=95, hipR=-5, knR=45, lean=-5, head_p=-30)
    cock = dict(shR_f=188, elR=52, shL_f=30, shL_o=62, elL=30, hipL=40, knL=110, hipR=-26, knR=82, lean=-16, head_p=-24)
    slam = dict(shR_f=138, elR=22, shL_f=10, shL_o=58, elL=40, hipL=56, knL=90, hipR=20, knR=60, lean=14, head_p=8)
    hang = dict(shR_f=168, elR=6, shL_f=20, shL_o=40, elL=50, hipL=52, knL=70, hipR=40, knR=58, lean=4, head_p=-6,
                pitch=-10)
    drop = dict(shR_f=120, elR=30, shL_f=30, shL_o=40, elL=40, hipL=30, knL=40, hipR=20, knR=30, lean=6)
    pose = ptrack(t, [(0, rise), (1.5, rise), (2.4, cock), (2.9, slam), (3.3, hang), (4.1, padd(hang, pitch=14)),
                      (5, drop)])
    pose['hz'] = 0.8 + air
    w = seg(t, 2.6, 2.9) - seg(t, 4.0, 4.3)
    sit = padd(SIT, head_p=-32, head_y=-30, shR_f=track(t, [(0, 30), (3, 30), (3.6, 190)]))
    cheer = dict(STAND, shL_f=track(t, [(0, 150), (2.9, 150), (3.4, 175)]), shR_f=track(t, [(0, 150), (2.9, 150), (3.4, 175)]),
                 shL_o=18, shR_o=18, air=track(t, [(0, 0), (3.0, 0), (3.5, 0.18), (4.0, 0), (4.5, 0.16), (5, 0)]),
                 head_p=-28)

    def ball(H):
        if t < 1.6:
            a = Vector(track(t, [(0, (0.9, 3.1, 4.3)), (1.6, (0.2, 3.9, 3.95))], ease=False))
            return a.lerp(H('tome', 'R'), sm(t / 1.6))
        if t < 2.9:
            return H('tome', 'R')
        dt = t - 2.9
        return Vector((RIM.x, RIM.y, 3.0 - 0.31 * dt * dt - 0.12 * dt))

    cam = Vector(track(t, [(0, (-1.15, 2.2, 0.22)), (5, (-0.8, 2.7, 0.30))]))
    return dict(chars={'tome': ((rx, ry, 0, 0), pose), 'sachi': ((1.0, 2.05, 0, 180), sit),
                       'kiyo': ((2.3, 1.1, 0, 33), cheer)},
                ball=ball, cam=(cam + shake(t, 0.006, 9), Vector((0.0, 4.4, 2.62)), 24),
                pin=('tome', 'R', Vector((RIM.x + 0.02, RIM.y - 0.22, RIM.z + 0.02)), w))


def shot6(t):
    """ボールが海へ → トメが防波堤を越えて飛び込む（→カット1へループ）"""
    BW = 0.72                                    # ボールが床に着く時刻
    land = dict(hipL=58, knL=96, hipR=58, knR=96, lean=28, shL_f=30, shL_o=30, shR_f=30, shR_o=30, elL=30, elR=30)
    fall = dict(shR_f=120, elR=30, shL_f=30, shL_o=40, elL=40, hipL=30, knL=40, hipR=20, knR=30, lean=6)
    watch = dict(STAND, head_p=-4)
    shade = dict(STAND, shR_f=118, elR=128, shR_o=12, lean=6)
    run = walk(2 * pi * (t - 2.5) * 2.2, A=44, K=72, arm=36, lean=24)
    crouch = dict(hipL=64, knL=108, hipR=64, knR=108, lean=34, shL_f=-50, shR_f=-50, elL=10, elR=10)
    dive = dict(shL_f=176, shR_f=176, shL_o=6, shR_o=6, elL=4, elR=4, knL=4, knR=4, head_p=-10)
    gz = lambda p, a=0.0: dict(p, hz=ground_hz(p) + a)
    if t < 3.5:
        pose = ptrack(t, [(0, gz(fall, 0.95)), (0.4, gz(land)), (0.75, gz(land)), (1.15, gz(watch)), (1.6, gz(shade)),
                          (2.4, gz(shade)), (2.6, gz(run)), (3.3, gz(run)), (3.5, gz(crouch))])
        if 2.6 <= t <= 3.3:
            pose = gz(run)
        rx, ry = track(t, [(0, (-0.17, 4.25)), (2.5, (-0.17, 4.2)), (3.3, (-0.8, 5.65)), (3.5, (-0.8, 5.85))])
        rh = track(t, [(0, 0), (2.4, 0), (2.7, 20), (3.2, 8), (3.5, 0)])
    else:
        k = min(1.0, (t - 3.5) / 1.0)
        pose = pmix(crouch, dive, sm(k * 3))
        pose['hz'] = 0.8 + 5.6 * k - 7.7 * k * k if k < 1 else -1.6
        pose['pitch'] = track(k, [(0, 20), (0.15, 72), (0.5, 112), (1, 160)], ease=False)
        rx, ry, rh = -0.8, 5.85 + 2.75 * k, 0
    sachi = ptrack(t, [(0, dict(STAND, shL_f=170, shR_f=170)), (1.0, STAND),
                       (2.4, dict(shL_f=20, shL_o=52, elL=112, shR_f=20, shR_o=52, elR=112, head_p=-6)),
                       (3.6, dict(shL_f=20, shL_o=52, elL=112, shR_f=20, shR_o=52, elR=112, head_p=-6)),
                       (4.4, HIPS_HANDS), (5, HIPS_HANDS)])
    kiyo = ptrack(t, [(0, dict(STAND, shL_f=170, shR_f=170)), (1.2, STAND), (2.3, dict(STAND, shR_f=95, elR=6)),
                      (3.6, dict(STAND, shR_f=95, elR=6)), (4.4, dict(STAND, shR_f=165, shR_o=24, elR=18)),
                      (5, dict(STAND, shR_f=165, shR_o=-8, elR=18))])

    def ball(H):
        if t < BW:
            k = t / BW
            return Vector((RIM.x, RIM.y, 1.9 - (1.9 - 0.125) * k * k))
        dt = t - BW
        if dt < 1.298:
            return Vector((0.23 * dt, RIM.y + 2.6 * dt, 0.125 + 5.5 * dt - 4.9 * dt * dt))
        d2 = dt - 1.298
        return Vector((0.3 + 0.1 * d2, 7.99 + 0.36 * d2, ZW + 0.05 + 0.03 * sin(5 * d2) - 0.18 * math.exp(-4 * d2)))

    cam = Vector((-1.8, 0.6, 2.6))
    tgt = Vector(track(t, [(0, (-0.1, 5.2, 1.5)), (2.2, (-0.3, 7.5, 0.1)), (5, (-0.4, 7.9, 0.0))]))
    return dict(chars={'tome': ((rx, ry, 0, rh), pose), 'sachi': ((-2.2, 4.3, 0, 0), sachi),
                       'kiyo': ((-1.5, 5.8, 0, 0), kiyo)},
                ball=ball, cam=(cam + shake(t, 0.014, 11), tgt, 28),
                splash=[((0.3, 7.99), t - BW - 1.298), ((-0.8, 8.6), t - 4.5)])


SHOTS = [shot1, shot2, shot3, shot4, shot5, shot6]
SHOT_NAMES = ['01_surface', '02_walk', '03_crossover', '04_lob', '05_dunk', '06_dive']


# ---------------------------------------------------------------- ベイク
def bake(chars, ball, cams, splashes):
    scene = bpy.context.scene
    vl = bpy.context.view_layer
    release_cache = {}

    def hold_pos(name, side):
        J = chars[name]['J']
        if side == 'B':
            l, r = J['handL'].matrix_world.translation, J['handR'].matrix_world.translation
            fwd = J['spine'].matrix_world.to_3x3() @ Vector((0, 1, 0))
            return (l + r) / 2 + fwd.normalized() * 0.06
        hand = J['hand' + side].matrix_world.translation
        elbow = J['el' + side].matrix_world.translation
        return hand + (hand - elbow).normalized() * 0.10

    for si, fn in enumerate(SHOTS):
        if si == 3:   # ロブのリリース位置を先に求める
            st = fn(3.2)
            for n, (root, pose) in st['chars'].items():
                apply_pose(chars[n], root, pose)
            vl.update()
            fn_release = hold_pos('kiyo', 'B').copy()
        for k in range(SHOT_LEN):
            f = si * SHOT_LEN + k + 1
            t = k / FPS
            st = fn(t)
            for n, (root, pose) in st['chars'].items():
                apply_pose(chars[n], root, pose)
            vl.update()
            if st.get('pin'):
                n, side, target, w = st['pin']
                if w > 0:
                    J = chars[n]['J']
                    delta = (target - J['hand' + side].matrix_world.translation) * w
                    J['root'].location = Vector(J['root'].location) + delta
                    vl.update()
            if si == 3:
                st['ball'].rel = fn_release
            ball.location = st['ball'](hold_pos)
            ball.rotation_euler = (f * 0.35, f * 0.11, 0)
            cam = cams[si]
            loc, tgt, lens = st['cam']
            cam.location = loc
            cam.rotation_euler = (tgt - loc).to_track_quat('-Z', 'Y').to_euler()
            cam.data.lens = lens
            sp = st.get('splash', [])
            for i, (ring, crown) in enumerate(splashes):
                tr = sp[i][1] if i < len(sp) else -1
                if 0 <= tr < 1.6:
                    x, y = sp[i][0]
                    r = 0.25 + 1.1 * tr
                    ring.location = (x, y, ZW + 0.02)
                    ring.scale = (r, r, max(0.05, 1 - tr / 1.6))
                    c = sin(pi * min(tr / 0.5, 1.0))
                    crown.location = (x, y, ZW + 0.05 * c)
                    crown.scale = (0.6 + 0.6 * tr, 0.6 + 0.6 * tr, max(0.01, 0.22 * c))
                else:
                    ring.location = crown.location = (0, 0, ZW - 5)
                    ring.scale = crown.scale = (0.01, 0.01, 0.01)
                for o in (ring, crown):
                    o.keyframe_insert('location', frame=f)
                    o.keyframe_insert('scale', frame=f)
            for ch in chars.values():
                for jn, o in ch['J'].items():
                    if jn in ('root', 'hips'):
                        o.keyframe_insert('location', frame=f)
                    if not jn.startswith('hand'):
                        o.keyframe_insert('rotation_euler', frame=f)
            ball.keyframe_insert('location', frame=f)
            ball.keyframe_insert('rotation_euler', frame=f)
            cam.keyframe_insert('location', frame=f)
            cam.keyframe_insert('rotation_euler', frame=f)
            cam.data.keyframe_insert('lens', frame=f)
    for i, cam in enumerate(cams):
        m = scene.timeline_markers.new(f'CUT{i + 1}_{SHOT_NAMES[i]}', frame=i * SHOT_LEN + 1)
        m.camera = cam


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = FPS
    scene.frame_start, scene.frame_end = 1, SHOT_LEN * NSHOTS
    M = dict(
        sea=material('Sea', (0.03, 0.16, 0.26), rough=0.16),
        ground=material('Ground', (0.33, 0.30, 0.25)),
        concrete=material('Concrete', (0.50, 0.50, 0.48), rough=0.85),
        wall=material('SeawallMat', (0.42, 0.42, 0.40), rough=0.9),
        line=material('Line', (0.92, 0.92, 0.88)),
        rust=material('Rust', (0.36, 0.20, 0.12), rough=0.8),
        board=material('Board', (0.86, 0.85, 0.80)),
        rim=material('RimMat', (0.85, 0.20, 0.05), rough=0.5),
        net=material('NetMat', (0.95, 0.95, 0.92)),
        wood=material('Wood', (0.42, 0.28, 0.16)),
        float=material('FloatMat', (0.95, 0.42, 0.08), rough=0.4),
        white=material('White', (0.88, 0.88, 0.86)),
        dark=material('Dark', (0.04, 0.04, 0.05), rough=0.4),
        vend=material('Vend', (0.75, 0.08, 0.08)),
        vendglow=material('VendGlow', (0.9, 0.95, 1.0), emit=2.5),
        hill=material('Hill', (0.07, 0.20, 0.08)),
        hill2=material('Hill2', (0.20, 0.27, 0.13)),
        plaster=material('Plaster', (0.80, 0.78, 0.72)),
        woodwall=material('WoodWall', (0.22, 0.15, 0.10)),
        tile=material('Tile', (0.10, 0.12, 0.16), rough=0.5),
        rock=material('RockMat', (0.16, 0.15, 0.14), rough=0.9),
        torii=material('Torii', (0.80, 0.12, 0.05)),
        boatblue=material('BoatBlue', (0.05, 0.20, 0.50)),
        cloth=material('IsogiWhite', (0.90, 0.89, 0.85), rough=0.9),
        skin=material('Skin', (0.62, 0.40, 0.29), rough=0.6),
        ballm=material('BallMat', (0.85, 0.30, 0.05), rough=0.55),
        foam=material('Foam', (0.95, 0.97, 1.0), rough=0.5),
        sun=material('SunMat', (1.0, 0.72, 0.38), emit=22),
        red=material('SashRed', (0.80, 0.08, 0.06)),
        indigo=material('SashIndigo', (0.06, 0.12, 0.42)),
        yellow=material('SashYellow', (0.90, 0.68, 0.08)),
    )
    # 海面にゆるい波
    nt = M['sea'].node_tree
    bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    noise = nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 1.4
    noise.inputs['Detail'].default_value = 3
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.35
    nt.links.new(noise.outputs[0], bump.inputs['Height'])
    nt.links.new(bump.outputs[0], bsdf.inputs['Normal'])

    build_world(M)
    build_set(M)
    chars = {
        'tome': build_char('Tome', 1.46, M['red'], M),      # トメ(72) 赤い帯
        'sachi': build_char('Sachi', 1.54, M['indigo'], M),  # サチ(65) 藍の帯
        'kiyo': build_char('Kiyo', 1.50, M['yellow'], M),    # キヨ(68) 黄の帯
    }
    ball = sphere('Basketball', 0.12, M['ballm'], seg=24)
    torus('BallSeam1', 0.1205, 0.004, M['dark'], seg=24, sub=4, parent=ball)
    torus('BallSeam2', 0.1205, 0.004, M['dark'], seg=24, sub=4, parent=ball, rot=(pi / 2, 0, 0))
    torus('BallSeam3', 0.1205, 0.004, M['dark'], seg=24, sub=4, parent=ball, rot=(0, pi / 2, 0))
    splashes = []
    for i in range(2):
        ring = torus(f'SplashRing{i}', 1.0, 0.035, M['foam'], seg=32, sub=6)
        crown = cyl(f'SplashCrown{i}', 0.35, 0.9, M['foam'], seg=12, r2=0.6)
        splashes.append((ring, crown))
    cams = []
    for i in range(NSHOTS):
        cd = bpy.data.cameras.new(f'Cam{i + 1}')
        cd.clip_start, cd.clip_end = 0.05, 3000
        cams.append(link(bpy.data.objects.new(f'Cam{i + 1}_{SHOT_NAMES[i]}', cd)))
    scene.camera = cams[0]
    bake(chars, ball, cams, splashes)

    r = scene.render
    r.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 16
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 3
    r.use_persistent_data = True          # 動かない背景を毎コマ作り直さない
    try:
        scene.cycles.denoising_quality = 'FAST'
    except Exception:
        pass
    r.resolution_x, r.resolution_y, r.resolution_percentage = 720, 1280, 100
    r.image_settings.file_format = 'PNG'
    return scene


def main():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    ap = argparse.ArgumentParser()
    ap.add_argument('--blend')
    ap.add_argument('--render')
    ap.add_argument('--frames', type=int, nargs='*')
    ap.add_argument('--range', type=int, nargs=2)
    ap.add_argument('--res', type=int, nargs=2, default=[720, 1280])
    ap.add_argument('--samples', type=int, default=16)
    a = ap.parse_args(argv)
    scene = build()
    scene.render.resolution_x, scene.render.resolution_y = a.res
    scene.cycles.samples = a.samples
    if a.blend:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(a.blend), compress=True)
    if a.render:
        os.makedirs(a.render, exist_ok=True)
        frames = a.frames or (range(a.range[0], a.range[1] + 1) if a.range else range(1, SHOT_LEN * NSHOTS + 1))
        for f in frames:
            path = os.path.join(a.render, f'f{f:04d}.png')
            if os.path.exists(path):
                continue
            scene.frame_set(f)
            scene.render.filepath = path
            bpy.ops.render.render(write_still=True)
            print('RENDERED', f, flush=True)


if __name__ == '__main__':
    main()
