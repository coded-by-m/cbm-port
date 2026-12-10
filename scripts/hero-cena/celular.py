"""Seção 01, a cena da hero — o celular (Blender, Cycles).

A cena de referência só tinha o monitor. Este script renderiza um celular no
mesmo enquadramento (2720×1530, fundo transparente) para o passo 2 (telas.py)
pousar na frente do bloco vermelho, à esquerda do monitor.

A câmera foi deduzida da referência: as linhas horizontais do monitor fogem
para um horizonte em y≈1167 px e a distância focal fica perto de 4000 px
(lente de ~53 mm). Com a câmera a 8 cm do piso, o que estiver em Y metros de
distância pousa em y = 1167 + 322/Y px — é assim que o celular cai no piso.

  "C:/Program Files/Blender Foundation/Blender 5.1/blender.exe" -b --python scripts/hero-cena/celular.py

Saídas, ao lado deste arquivo: celular.png (intermediário, ignorado) e
celular.json (os quatro cantos da tela do aparelho, em px da cena).
"""
import bpy, bmesh, json, math, os, sys
from mathutils import Vector, Matrix, Euler
from bpy_extras.object_utils import world_to_camera_view

AQUI = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
ESCALA = float(args[0]) if args else 1.0          # 0.5 = rascunho rápido
AMOSTRAS = int(args[1]) if len(args) > 1 else 160

W_PX, H_PX = 2720, 1530
F_PX = 4000.0
HORIZONTE = 1167.0
CAM_ALT = 0.0806

# o aparelho (metros). Um pouco maior que um celular de verdade: lê melhor.
DIST = 1.66                  # distância da câmera
X_PX = 1392                  # centro, em px da cena: cobre a quina de baixo do monitor
TELA_W = 0.0842
TELA_H = TELA_W * 1688 / 780  # a proporção das capturas de celular
BORDA = 0.0021               # vidro preto em volta da tela
ARO = 0.0010                 # metal visível em volta do vidro
ESP = 0.0096
R_TELA = 0.0118
GIRO = math.radians(23)      # o mesmo lado do monitor mais perto da câmera
DEITA = math.radians(5)      # topo levemente para trás

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = AMOSTRAS
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x = int(W_PX * ESCALA)
scene.render.resolution_y = int(H_PX * ESCALA)
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.view_settings.view_transform = 'Standard'
scene.view_settings.look = 'None'
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for tipo in ('OPTIX', 'CUDA', 'HIP', 'ONEAPI'):
        try:
            prefs.compute_device_type = tipo
            prefs.get_devices()
            if any(d.type != 'CPU' for d in prefs.devices):
                for d in prefs.devices: d.use = True
                scene.cycles.device = 'GPU'
                print('GPU:', tipo)
                break
        except Exception:
            pass
except Exception as e:
    print('sem GPU', e)

# ── câmera ─────────────────────────────────────────────────────────────
cam_d = bpy.data.cameras.new('cam')
cam_d.sensor_width = 36
cam_d.lens = 36 * F_PX / W_PX
cam = bpy.data.objects.new('cam', cam_d)
scene.collection.objects.link(cam)
scene.camera = cam
cam.location = (0, 0, CAM_ALT)
cam.rotation_euler = (math.radians(90), 0, 0)         # olha para +Y, sem inclinar
def y_px(p):
    bpy.context.view_layer.update()
    v = world_to_camera_view(scene, cam, Vector(p))
    return (1 - v.y) * H_PX
cam_d.shift_y = (HORIZONTE - H_PX / 2) / W_PX
if abs(y_px((0, 1e5, CAM_ALT)) - HORIZONTE) > 2:
    cam_d.shift_y = -cam_d.shift_y
print('horizonte em y =', round(y_px((0, 1e5, CAM_ALT)), 1), '| piso a', DIST, 'm em y =', round(y_px((0, DIST, 0)), 1))

# ── materiais ──────────────────────────────────────────────────────────
def material(nome, **entradas):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    for chave, valor in entradas.items():
        if chave in b.inputs:
            b.inputs[chave].default_value = valor
        else:
            print('  (entrada ausente:', chave, ')')
    return m

metal = material('metal', **{'Base Color': (0.085, 0.088, 0.095, 1), 'Metallic': 1.0, 'Roughness': 0.34})
vidro = material('vidro', **{'Base Color': (0.004, 0.004, 0.005, 1), 'Metallic': 0.0, 'Roughness': 0.045,
                             'Coat Weight': 1.0, 'Coat Roughness': 0.03})

def emissor(nome, cor, forca):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial')
    e.inputs['Color'].default_value = (*cor, 1); e.inputs['Strength'].default_value = forca
    nt.links.new(e.outputs[0], o.inputs['Surface'])
    return m

# ── o aparelho ─────────────────────────────────────────────────────────
def contorno(w, h, r, seg=20):
    """Retângulo de cantos redondos no plano XZ, centrado, anti-horário visto de -Y."""
    pts = []
    for cx, cz, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + r*math.cos(a), cz + r*math.sin(a)))
    return pts

def malha(nome, pts, y_frente, y_fundo=None):
    bm = bmesh.new()
    frente = [bm.verts.new((x, y_frente, z)) for x, z in pts]
    f = bm.faces.new(frente)
    if y_fundo is not None:
        r = bmesh.ops.extrude_face_region(bm, geom=[f])
        bmesh.ops.translate(bm, verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, y_fundo - y_frente, 0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(nome, me)
    scene.collection.objects.link(ob)
    return ob

VID_W, VID_H = TELA_W + 2*BORDA, TELA_H + 2*BORDA
COR_W, COR_H = VID_W + 2*ARO, VID_H + 2*ARO
corpo = malha('corpo', contorno(COR_W, COR_H, R_TELA + BORDA + ARO), -ESP/2, ESP/2)
corpo.data.materials.append(metal)
bev = corpo.modifiers.new('chanfro', 'BEVEL')
bev.width = 0.0014; bev.segments = 5; bev.limit_method = 'ANGLE'; bev.angle_limit = math.radians(50)
frente = malha('vidro', contorno(VID_W, VID_H, R_TELA + BORDA), -ESP/2 - 0.00005)
frente.data.materials.append(vidro)
for ob in (corpo, frente):
    for p in ob.data.polygons: p.use_smooth = True
bpy.context.view_layer.objects.active = corpo
corpo.select_set(True)
try:
    bpy.ops.object.shade_auto_smooth(angle=math.radians(40))
except Exception as e:
    print('shade_auto_smooth indisponível:', e)
corpo.select_set(False)

raiz = bpy.data.objects.new('aparelho', None)
scene.collection.objects.link(raiz)
corpo.parent = raiz; frente.parent = raiz
x_m = (X_PX - W_PX / 2) / F_PX * DIST
# gira em torno do eixo vertical e deita um pouco; depois sobe até a base tocar o piso
raiz.rotation_euler = Euler((-DEITA, 0, -GIRO), 'XYZ')
raiz.location = (x_m, DIST, 0)
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
zmin = min((corpo.evaluated_get(dg).matrix_world @ v.co).z for v in corpo.evaluated_get(dg).to_mesh().vertices)
raiz.location.z -= zmin
bpy.context.view_layer.update()

# ── luz ────────────────────────────────────────────────────────────────
mundo = bpy.data.worlds.new('mundo'); scene.world = mundo
mundo.use_nodes = True
fundo = next(n for n in mundo.node_tree.nodes if n.type == 'BACKGROUND')
fundo.inputs['Color'].default_value = (0.020, 0.024, 0.030, 1); fundo.inputs['Strength'].default_value = 1.0

def cartao(nome, centro, tam, mat, olha_para):
    bpy.ops.mesh.primitive_plane_add(size=1, location=centro)
    ob = bpy.context.active_object; ob.name = nome
    ob.scale = (tam[0], tam[1], 1)
    d = Vector(olha_para) - Vector(centro)
    ob.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    ob.data.materials.append(mat)
    ob.visible_camera = False
    return ob

alvo = raiz.location + Vector((0, 0, TELA_H / 2))
# o bloco vermelho, atrás: acende as quinas e o lado do aparelho
cartao('bloco', (0.35, DIST + 0.55, 0.20), (3.2, 0.42), emissor('vermelho', (1.0, 0.11, 0.13), 5.0), (0.35, 0, 0.20))
# luz fria do alto, à esquerda, como a da cena
cartao('alto', (-1.1, DIST - 0.9, 1.5), (1.2, 1.2), emissor('frio', (0.80, 0.88, 1.0), 11.0), alvo)
# uma luz rasante pela esquerda, para o aro de metal aparecer
cartao('lado', (-1.3, DIST - 0.25, 0.35), (0.5, 1.4), emissor('lado', (0.82, 0.88, 1.0), 3.0), alvo)
# (o reflexo do vidro não é daqui: telas.py desenha a mesma cunha de luz do monitor)

# ── os cantos da tela, em px da cena ───────────────────────────────────
def px(p_local):
    v = world_to_camera_view(scene, cam, raiz.matrix_world @ Vector(p_local))
    return [round(v.x * W_PX, 3), round((1 - v.y) * H_PX, 3)]
yv = -ESP/2 - 0.00005
quad = [px((-TELA_W/2, yv, TELA_H/2)), px((TELA_W/2, yv, TELA_H/2)), px((TELA_W/2, yv, -TELA_H/2)), px((-TELA_W/2, yv, -TELA_H/2))]
json.dump({'tela': quad, 'raio': R_TELA / TELA_W, 'base_y': round(y_px((x_m, DIST, 0)), 2)},
          open(os.path.join(AQUI, 'celular.json'), 'w'))
print('tela do celular:', quad)

# só a região do aparelho é renderizada
xs = [px((sx*COR_W/2, sy*ESP/2, sz*COR_H/2))[0] for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
ys = [px((sx*COR_W/2, sy*ESP/2, sz*COR_H/2))[1] for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
scene.render.use_border = True
scene.render.use_crop_to_border = False
scene.render.border_min_x = max(0, (min(xs) - 24) / W_PX); scene.render.border_max_x = min(1, (max(xs) + 24) / W_PX)
scene.render.border_min_y = max(0, 1 - (max(ys) + 24) / H_PX); scene.render.border_max_y = min(1, 1 - (min(ys) - 24) / H_PX)
scene.render.filepath = os.path.join(AQUI, 'celular.png' if ESCALA == 1.0 else 'celular-rascunho.png')
bpy.ops.render.render(write_still=True)
print('ok', scene.render.filepath)
