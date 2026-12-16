import bpy, math, os, random
from mathutils import Vector
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'assets' / '3d' / 'source'
ASSETS = SOURCE / 'models'
ARCHIVE = ROOT / 'assets' / '3d' / 'archive'
RENDERS = ROOT / 'assets' / '3d' / 'previews'
for output_dir in (SOURCE, ARCHIVE, RENDERS):
    output_dir.mkdir(parents=True, exist_ok=True)
OUT_BLEND = SOURCE / 'KOH_Simon_Path_Prototype.blend'
OUT_GLB = ARCHIVE / 'KOH_Simon_Path_Prototype.glb'
OUT_RENDER = RENDERS / 'KOH_Simon_Path_Prototype.png'
random.seed(23)

# ---------- Scene and collection structure ----------
for obj in list(bpy.data.objects):
    bpy.data.objects.remove(obj, do_unlink=True)
scene = bpy.context.scene
for child in list(scene.collection.children):
    scene.collection.children.unlink(child)
COL = {}
for name in ['00_PRESENTATION', '01_FLOATING_WORLD', '02_SIMON_STATIONS', '03_SKYBRIDGES', '04_LANDSCAPE', '05_CHARACTER', '06_LIGHTS_AND_CAMERA', '07_ATMOSPHERE']:
    collection = bpy.data.collections.new(name)
    scene.collection.children.link(collection)
    COL[name] = collection
CURRENT = COL['01_FLOATING_WORLD']

# ---------- Materials ----------
def srgb_channel(v):
    v = v / 255.0
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4

def color(hex_color):
    value = hex_color.lstrip('#')
    return tuple(srgb_channel(int(value[i:i+2], 16)) for i in (0, 2, 4)) + (1.0,)

def material(name, hex_color, metallic=0.0, roughness=0.5, emission=0.0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = color(hex_color)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = color(hex_color)
    shader.inputs['Metallic'].default_value = metallic
    shader.inputs['Roughness'].default_value = roughness
    emission_socket = shader.inputs.get('Emission Color') or shader.inputs.get('Emission')
    strength_socket = shader.inputs.get('Emission Strength')
    if emission_socket:
        emission_socket.default_value = color(hex_color)
    if strength_socket:
        strength_socket.default_value = emission
    return mat

MAT = {
    'deep': material('KOH | midnight enamel', '08172C', .62, .28),
    'navy': material('KOH | structural blue', '12365C', .55, .32),
    'blue': material('SIMON | electric blue', '1268E8', .38, .25, .1),
    'cyan': material('SIMON | luminous cyan', '51D8F2', .3, .22, 1.8),
    'ice': material('Architecture | ceramic white', 'DDEBFA', .16, .3),
    'steel': material('Architecture | brushed titanium', '718AA5', .8, .24),
    'glass': material('Architecture | blue glass', '528FB9', .45, .17, .08),
    'glass_lit': material('Architecture | illuminated glass', 'A8E9F7', .2, .19, .18),
    'road': material('Bridge | graphite composite', '182B42', .5, .3),
    'roadline': material('Bridge | safety glow', '43CCF1', .25, .22, 1.1),
    'warm': material('Wayfinding | warm gold', 'FFC675', .25, .28, .45),
    'green': material('Landscape | emerald', '206E65', .1, .58),
    'grass': material('Landscape | soft jade', '61B79A', .08, .62),
    'darkgreen': material('Landscape | deep foliage', '144A49', .08, .7),
    'star': material('Atmosphere | stars', 'C3E6FF', .1, .3, 2.0),
}

# ---------- Geometry helpers ----------
def put(obj, collection=None, mat=None):
    target = collection or CURRENT
    for old in list(obj.users_collection):
        old.objects.unlink(obj)
    target.objects.link(obj)
    if mat:
        obj.data.materials.clear()
        obj.data.materials.append(mat)
    return obj

def cube(name, location, dimensions, mat, bevel=0.0, collection=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = obj.modifiers.new('Soft manufactured edges', 'BEVEL')
        mod.width = bevel
        mod.segments = 3
        mod.limit_method = 'ANGLE'
        normal = obj.modifiers.new('Weighted corner normals', 'WEIGHTED_NORMAL')
    return put(obj, collection, mat)

def cylinder(name, location, radius, depth, mat, vertices=12, bevel=0.0, collection=None, radius_y=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=1, depth=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.scale = (radius, radius_y if radius_y is not None else radius, depth)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = obj.modifiers.new('Machined rim', 'BEVEL')
        mod.width = bevel
        mod.segments = 3
        obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
    return put(obj, collection, mat)

def torus(name, location, major, minor, mat, collection=None, rotation=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_segments=96, minor_segments=10, major_radius=major, minor_radius=minor, location=location, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    return put(obj, collection, mat)

def curve(name, points, mat, radius=0.05, collection=None):
    data = bpy.data.curves.new(name, 'CURVE')
    data.dimensions = '3D'
    data.resolution_u = 16
    data.bevel_depth = radius
    data.bevel_resolution = 3
    spline = data.splines.new('POLY')
    spline.points.add(len(points)-1)
    for p, xyz in zip(spline.points, points):
        p.co = (*xyz, 1)
    obj = bpy.data.objects.new(name, data)
    (collection or CURRENT).objects.link(obj)
    obj.data.materials.append(mat)
    return obj

def text_object(body, name, location, size, mat, collection=None, rotation=(math.pi/2, 0, 0), align='CENTER'):
    data = bpy.data.curves.new(name, 'FONT')
    data.body = body
    data.size = size
    data.align_x = align
    data.align_y = 'CENTER'
    data.extrude = 0.012
    data.bevel_depth = 0.002
    data.bevel_resolution = 2
    obj = bpy.data.objects.new(name, data)
    obj.location = location
    obj.rotation_euler = rotation
    (collection or CURRENT).objects.link(obj)
    obj.data.materials.append(mat)
    return obj

def smooth_mesh(obj):
    if obj.type == 'MESH':
        for face in obj.data.polygons:
            face.use_smooth = True

def track(obj, point):
    direction = Vector(point) - obj.location
    obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()

# ---------- Imported glTF assets: centered and normalized ----------
def import_asset(filename, name, destination, target_size, size_axis='max', collection=None):
    global CURRENT
    path = ASSETS / filename
    if not path.exists():
        raise FileNotFoundError(path)
    CURRENT = collection or COL['02_SIMON_STATIONS']
    previous = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(path))
    imported = [obj for obj in bpy.data.objects if obj not in previous]
    if not imported:
        raise RuntimeError('No objects imported from ' + filename)
    for obj in imported:
        for old in list(obj.users_collection):
            old.objects.unlink(obj)
        CURRENT.objects.link(obj)
    bpy.context.view_layer.update()
    mesh_objects = [obj for obj in imported if obj.type == 'MESH']
    corners = [obj.matrix_world @ Vector(corner) for obj in mesh_objects for corner in obj.bound_box]
    if not corners:
        raise RuntimeError('No mesh geometry in ' + filename)
    minimum = Vector(tuple(min(v[i] for v in corners) for i in range(3)))
    maximum = Vector(tuple(max(v[i] for v in corners) for i in range(3)))
    dimensions = maximum - minimum
    center = (minimum + maximum) / 2
    divisor = dimensions.z if size_axis == 'height' and dimensions.z > 0.001 else max(dimensions)
    scale = target_size / divisor

    root = bpy.data.objects.new(name, None)
    CURRENT.objects.link(root)
    root.empty_display_type = 'CIRCLE'
    root.empty_display_size = 1.2
    roots = [obj for obj in imported if obj.parent not in imported]
    for obj in roots:
        world = obj.matrix_world.copy()
        obj.parent = root
        obj.matrix_parent_inverse = root.matrix_world.inverted()
        obj.matrix_world = world
    root.scale = (scale, scale, scale)
    root.location = Vector(destination) - center * scale
    bpy.context.view_layer.update()
    print('ASSET', filename, 'bounds', tuple(round(v,2) for v in dimensions), 'scale', round(scale,4), 'meshes', len(mesh_objects))
    return root, imported, (minimum, maximum, center, dimensions, scale)

def duplicate_group(root, objects, delta, label):
    bpy.ops.object.select_all(action='DESELECT')
    root.select_set(True)
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = root
    bpy.ops.object.duplicate(linked=True)
    clones = list(bpy.context.selected_objects)
    new_root = next((obj for obj in clones if obj.parent is None), None)
    if not new_root:
        new_root = clones[0]
    new_root.name = label
    new_root.location += Vector(delta)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.update()
    return new_root, clones

# ---------- Elevated station islands ----------
PLATFORM_Z = 8.25

def station_platform(name, center, radius, accent, label):
    x, y = center
    col = COL['01_FLOATING_WORLD']
    cylinder(name + ' | shadow keel', (x,y,PLATFORM_Z-1.15), radius*0.78, 1.15, MAT['deep'], vertices=12, bevel=.16, collection=col)
    cylinder(name + ' | outer armored rim', (x,y,PLATFORM_Z-.52), radius, .38, MAT['navy'], vertices=12, bevel=.12, collection=col)
    cylinder(name + ' | luminous ring', (x,y,PLATFORM_Z-.29), radius*.965, .12, MAT['cyan'], vertices=96, bevel=.03, collection=col)
    cylinder(name + ' | porcelain deck', (x,y,PLATFORM_Z-.08), radius*.94, .36, MAT['ice'], vertices=12, bevel=.13, collection=col)
    cylinder(name + ' | inset deck', (x,y,PLATFORM_Z+.095), radius*.88, .08, MAT['road'], vertices=96, bevel=.025, collection=col)
    torus(name + ' | perimeter light', (x,y,PLATFORM_Z+.15), radius*.84, .045, accent, collection=col)
    # Graphic floor arcs and station wayfinding.
    for angle in (math.radians(-35), math.radians(35), math.radians(145), math.radians(215)):
        px = x + math.cos(angle)*radius*.71
        py = y + math.sin(angle)*radius*.71
        cylinder(name + ' | plaza marker', (px,py,PLATFORM_Z+.155), .19, .035, accent, vertices=32, collection=COL['04_LANDSCAPE'])
    # Structural cores read as supports for the suspended pods.
    for dx,dy in [(-.55,-.45),(.55,-.45),(-.55,.45),(.55,.45)]:
        cylinder(name + ' | tapered support', (x+dx*radius*.45,y+dy*radius*.45,PLATFORM_Z-3.7), .22, 6.2, MAT['steel'], vertices=8, bevel=.07, collection=col)
    # Front-facing nameplate.
    plaque_y = y - radius*.72
    cube(name + ' | wayfinding plaque', (x,plaque_y,PLATFORM_Z+.7), (min(7.2,radius*1.28),.20,1.22), MAT['deep'], .16, COL['04_LANDSCAPE'])
    cube(name + ' | plaque accent', (x-min(7.2,radius*1.28)/2+.09,plaque_y-.115,PLATFORM_Z+.7), (.12,.045,.76), accent, .035, COL['04_LANDSCAPE'])
    text_object(label, name + ' | title', (x,plaque_y-.14,PLATFORM_Z+.72), .47, MAT['ice'], COL['04_LANDSCAPE'])
    return (x,y,PLATFORM_Z+.18)

# ---------- Walkable skybridges ----------
def make_bridge(name, points, width=2.3, deck_material=None):
    col = COL['03_SKYBRIDGES']
    pts = [Vector(p) for p in points]
    normals = []
    for i in range(len(pts)):
        tangent = (pts[1]-pts[0]).normalized() if i == 0 else (pts[-1]-pts[-2]).normalized() if i == len(pts)-1 else (pts[i+1]-pts[i-1]).normalized()
        normals.append(Vector((-tangent.y, tangent.x, 0)).normalized())
    verts=[]
    for p,n in zip(pts,normals):
        verts.extend([tuple(p+n*width/2),tuple(p-n*width/2),tuple(p+n*width/2-Vector((0,0,.28))),tuple(p-n*width/2-Vector((0,0,.28)))])
    faces=[]
    for i in range(len(pts)-1):
        a=i*4; b=(i+1)*4
        faces += [(a,b,b+1,a+1),(a+2,a+3,b+3,b+2),(a,a+2,b+2,b),(a+1,b+1,b+3,a+3)]
    faces += [(0,1,3,2),((len(pts)-1)*4,(len(pts)-1)*4+2,(len(pts)-1)*4+3,(len(pts)-1)*4+1)]
    mesh=bpy.data.meshes.new(name+' deck mesh'); mesh.from_pydata(verts,[],faces); mesh.update()
    obj=bpy.data.objects.new(name+' | arched composite deck',mesh); col.objects.link(obj); obj.data.materials.append(deck_material or MAT['road'])
    bevel=obj.modifiers.new('Deck edge radius','BEVEL'); bevel.width=.08; bevel.segments=3
    obj.modifiers.new('Deck weighted normals','WEIGHTED_NORMAL')
    for side in (-1,1):
        railpts=[tuple(p+n*(side*(width/2-.08))+Vector((0,0,.65))) for p,n in zip(pts,normals)]
        curve(name+' | illuminated handrail',railpts,MAT['cyan'],.055,col)
        edgepts=[tuple(p+n*(side*(width/2-.27))+Vector((0,0,.02))) for p,n in zip(pts,normals)]
        curve(name+' | deck edge line',edgepts,MAT['roadline'],.035,col)
        # Low transparent balustrade posts and warm wayfinding points.
        for i in range(1,len(pts)-1):
            loc=pts[i]+n*side*(width/2-.08)
            cylinder(name+' | rail post',tuple(loc+Vector((0,0,.30))),.045,.60,MAT['steel'],vertices=8,collection=col)
    # Raised crossbars divide the bridge deck into a deliberate rhythm.
    for i,p in enumerate(pts[1:-1],1):
        if i % 2 == 1:
            n=normals[i]
            curve(name+' | crossing inlay',[tuple(p+n*(-width*.34)+Vector((0,0,.03))),tuple(p+n*(width*.34)+Vector((0,0,.03)))],MAT['blue'],.028,col)
    # A thin central light path gives the routes a readable direction.
    centerline=[tuple(p+Vector((0,0,.035))) for p in pts]
    curve(name+' | center guidance',centerline,MAT['warm'],.025,col)
    # Subtle hanging supports beneath the highest bridge span.
    mid=pts[len(pts)//2]
    cylinder(name+' | floating support mast',(mid.x,mid.y,(PLATFORM_Z+mid.z)/2),.11,max(.5,mid.z-PLATFORM_Z),MAT['steel'],vertices=8,collection=col)
    cylinder(name+' | mast light',(mid.x,mid.y,mid.z-.32),.19,.08,MAT['cyan'],vertices=24,collection=col)
    return obj

# ---------- Modular station architecture ----------
def make_retail_pavilion(cx,cy,z):
    c=COL['02_SIMON_STATIONS']
    cube('COMPRAS | raised plinth',(cx,cy,z+.35),(9.8,7.0,.65),MAT['navy'],.22,c)
    cube('COMPRAS | glass retail volume',(cx,cy,z+2.25),(7.6,5.2,3.3),MAT['glass'],.12,c)
    for x in (-3.65,3.65):
        for y in (-2.45,2.45):
            cube('COMPRAS | titanium frame',(cx+x,cy+y,z+2.2),(.16,.16,3.15),MAT['steel'],.035,c)
    for x in (-2.5,-.85,.85,2.5):
        cube('COMPRAS | luminous mullion',(cx+x,cy-2.64,z+2.2),(.065,.08,3.0),MAT['cyan'],.02,c)
    cube('COMPRAS | cantilever canopy',(cx,cy,z+4.05),(10.6,7.8,.48),MAT['deep'],.17,c)
    cube('COMPRAS | canopy light ribbon',(cx,cy-3.94,z+4.0),(9.8,.07,.12),MAT['cyan'],.03,c)
    cube('COMPRAS | entrance portal',(cx,cy-2.68,z+1.28),(2.25,.25,2.38),MAT['ice'],.10,c)
    cube('COMPRAS | door glass',(cx,cy-2.83,z+1.27),(1.56,.08,2.02),MAT['blue'],.05,c)
    for side in (-1,1):
        cube('COMPRAS | showcase display',(cx+side*2.55,cy-2.82,z+1.12),(1.38,.18,1.45),MAT['glass_lit'],.06,c)
    text_object('SIMON MARKET','COMPRAS | sign',(cx,cy-4.02,z+4.55),.50,MAT['ice'],c)
    # Roof planters soften the commercial silhouette.
    for dx in (-3.4,3.4):
        cube('COMPRAS | roof planter',(cx+dx,cy+2.85,z+4.36),(2.2,.55,.3),MAT['green'],.12,COL['04_LANDSCAPE'])
        for j in range(4):
            cylinder('COMPRAS | planter foliage',(cx+dx+(j-1.5)*.42,cy+2.85,z+4.78),.27,.64,MAT['grass'],vertices=7,collection=COL['04_LANDSCAPE'])

def make_inventory_hall(cx,cy,z):
    c=COL['02_SIMON_STATIONS']
    cube('INVENTARIO | logistics podium',(cx,cy,z+.35),(10.2,8.2,.65),MAT['navy'],.22,c)
    cube('INVENTARIO | warehouse body',(cx,cy,z+2.05),(8.8,6.6,2.8),MAT['ice'],.16,c)
    cube('INVENTARIO | dark roof',(cx,cy,z+3.62),(9.7,7.5,.42),MAT['deep'],.13,c)
    cube('INVENTARIO | roof cyan edge',(cx,cy-3.82,z+3.59),(9.2,.08,.10),MAT['cyan'],.03,c)
    for x in (-3.15,-1.05,1.05,3.15):
        cube('INVENTARIO | loading door',(cx+x,cy-3.36,z+1.25),(1.42,.10,1.85),MAT['glass'],.06,c)
        cube('INVENTARIO | loading frame',(cx+x,cy-3.44,z+1.27),(1.53,.08,2.0),MAT['blue'],.035,c)
        cube('INVENTARIO | dock marker',(cx+x,cy-3.50,z+.28),(.55,.08,.18),MAT['warm'],.025,c)
    for x in (-3.3,-1.1,1.1,3.3):
        cube('INVENTARIO | clerestory window',(cx+x,cy-3.39,z+2.72),(.75,.08,.36),MAT['glass_lit'],.04,c)
    # Rooftop solar array.
    for row in range(2):
        for col in range(4):
            panel=cube('INVENTARIO | solar module',(cx-2.7+col*1.55,cy+.55+row*1.45,z+3.90),(1.32,1.16,.10),MAT['blue'],.04,c)
            panel.rotation_euler[0]=math.radians(12)
            for j in (-.42,0,.42):
                line=cube('INVENTARIO | solar cell line',(cx-2.7+col*1.55+j,cy+.55+row*1.45,z+3.96),(.025,1.05,.015),MAT['cyan'],.006,c)
    text_object('INVENTARIO','INVENTARIO | sign',(cx,cy-4.18,z+4.2),.46,MAT['ice'],c)

# ---------- Decorative landscape instances ----------
def scatter_spheres(name, points, radius, mat, collection):
    for i,p in enumerate(points):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=radius,location=p)
        obj=bpy.context.object; obj.name=f'{name} {i+1:02d}'; put(obj,collection,mat)

def create_campus_stars():
    pts=[]
    for _ in range(58):
        x=random.uniform(-34,34); y=random.uniform(-25,34); z=random.uniform(19,43)
        if abs(x)<29: pts.append((x,y,z))
    scatter_spheres('Distant sky spark',pts,.035,MAT['star'],COL['07_ATMOSPHERE'])

def add_road_markings(cx,cy,radius):
    for ang in (-150,-125,-55,-30,30,55,125,150):
        a=math.radians(ang)
        p1=(cx+math.cos(a)*radius*.59,cy+math.sin(a)*radius*.59,PLATFORM_Z+.16)
        p2=(cx+math.cos(a)*radius*.74,cy+math.sin(a)*radius*.74,PLATFORM_Z+.16)
        curve('Plaza | radial guidance', [p1,p2],MAT['warm'],.022,COL['04_LANDSCAPE'])

def add_tree_instances(filename, base_name, target_height, placements):
    root, objects, info=import_asset(filename,base_name,placements[0],target_height,'height',COL['04_LANDSCAPE'])
    for i,destination in enumerate(placements[1:],1):
        delta=Vector(destination)-root.location
        duplicate_group(root,objects,delta,f'{base_name} | instance {i+1}')

# ---------- Assemble linear scenic world ----------
# The imported forest path becomes the visual spine of the journey.
PLATFORM_Z = 9.4
MAT['rock'] = material('Floating terrain | blue slate rock', '7C9CB1', .08, .88)
MAT['moss'] = material('Floating terrain | moss green', '70A47C', .04, .92)

# Irregular faceted underside turns the station plazas into floating landforms.
def floating_cliff(name, center, radius, top_z, seed):
    rng = random.Random(seed)
    cx, cy = center
    segments = 12
    rings = [(radius*.94, top_z-0.55), (radius*.75, top_z-3.1), (radius*.38, top_z-6.7)]
    verts=[]
    for ring_index,(r,z) in enumerate(rings):
        for i in range(segments):
            a=2*math.pi*i/segments
            jitter=rng.uniform(.82,1.16)
            verts.append((cx+math.cos(a)*r*jitter, cy+math.sin(a)*r*jitter, z+rng.uniform(-.35,.35)))
    faces=[]
    for ring in range(len(rings)-1):
        for i in range(segments):
            a=ring*segments+i; b=ring*segments+(i+1)%segments
            c=(ring+1)*segments+(i+1)%segments; d=(ring+1)*segments+i
            faces.extend([(a,d,b),(b,d,c)])
    tip=len(verts); verts.append((cx+rng.uniform(-1.5,1.5),cy+rng.uniform(-1.5,1.5),top_z-10.5))
    offset=(len(rings)-1)*segments
    for i in range(segments): faces.append((offset+i,tip,offset+(i+1)%segments))
    mesh=bpy.data.meshes.new(name+' | faceted floating rock mesh'); mesh.from_pydata(verts,[],faces); mesh.update()
    obj=bpy.data.objects.new(name+' | floating cliff',mesh); COL['04_LANDSCAPE'].objects.link(obj)
    obj.data.materials.append(MAT['rock'])
    obj.data.materials.append(MAT['moss'])
    for face in mesh.polygons: face.material_index=1 if rng.random()<.16 else 0
    return obj

# Reviewed green-path scan has disconnected fragments; the route is rebuilt as a continuous spline.

# Module plazas branch from the long trail in journey order.
stations = [
    ('KOH / ARRIVAL SKYPORT',(0,-31),6.2,MAT['warm'],'KOH SKYPORT',21),
    ('01 / VENTAS',(-13,-15),8.7,MAT['cyan'],'01  VENTAS',22),
    ('SIMON / EXPERIENCE HUB',(13,0),9.2,MAT['blue'],'SIMON SUITE',23),
    ('02 / COMPRAS',(-13,15),8.4,MAT['warm'],'02  COMPRAS',24),
    ('03 / INVENTARIO',(13,30),8.8,MAT['cyan'],'03  INVENTARIO',25),
]
for name,center,radius,accent,label,seed in stations:
    station_platform(name,center,radius,accent,label)
    floating_cliff(name,center,radius,PLATFORM_Z,seed)

# Distinct SIMON buildings are preserved and positioned along the journey.
city_root,city_objs,city_info=import_asset('city_building_downtown_02.glb','VENTAS | Downtown landmark',(-13,-15,PLATFORM_Z+2.43),13.2,'max',COL['02_SIMON_STATIONS'])
science_root,science_objs,science_info=import_asset('science_centre_of_colorina.glb','SIMON | Science Centre landmark',(13,0,PLATFORM_Z+3.04),14.2,'max',COL['02_SIMON_STATIONS'])
make_retail_pavilion(-13,15,PLATFORM_Z+.20)
make_inventory_hall(13,30,PLATFORM_Z+.20)

# Continuous S-curve route passes the arrival dock and all module links in sequence.
MAT['stonepath'] = material('Main route | warm cut stone', 'B6CBD5', .08, .52)
route_keys=[Vector((x,y,PLATFORM_Z+.18)) for x,y in [(0,-39),(0,-33),(-1,-27),(1,-21),(2,-15),(1,-9),(-1,-3),(0,3),(1,9),(0,15),(-1,21),(1,27),(0,34)]]
route_points=[]
for i in range(len(route_keys)-1):
    p0=route_keys[max(0,i-1)]; p1=route_keys[i]; p2=route_keys[i+1]; p3=route_keys[min(len(route_keys)-1,i+2)]
    for j in range(4):
        t=j/4; t2=t*t; t3=t2*t
        q=.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3)
        route_points.append(tuple(q))
route_points.append(tuple(route_keys[-1]))
make_bridge('SIMON | continuous S-curve sky trail',route_points,4.4,MAT['stonepath'])

# Imported stylized timber bridges create clear side connections to modules.
def imported_bridge(name, location, angle, size=13.2):
    root,objects,info=import_asset('stylized_bridge.glb',name,location,size,'max',COL['03_SKYBRIDGES'])
    root.rotation_euler[2]=math.radians(angle)
    return root
imported_bridge('BRIDGE | sky trail to Ventas',(-6.5,-15,PLATFORM_Z+1.05),0,14.0)
imported_bridge('BRIDGE | sky trail to SIMON',(6.5,0,PLATFORM_Z+1.05),0,14.0)
imported_bridge('BRIDGE | sky trail to Compras',(-6.5,15,PLATFORM_Z+1.05),0,14.0)
imported_bridge('BRIDGE | sky trail to Inventario',(6.5,30,PLATFORM_Z+1.05),0,14.0)

# Stone stair asset frames the arrival dock as the beginning of the walk.
# Existing tree and avatar assets establish scale, while the path model supplies its own forest.
add_tree_instances('magic_tree.glb','Landscape | Magic Tree',4.1,[(-18,-18,PLATFORM_Z+.20),(18,-3,PLATFORM_Z+.20),(-18,18,PLATFORM_Z+.20),(18,33,PLATFORM_Z+.20)])
character_root,character_objs,character_info=import_asset('chibi_bald_business_man_walk.glb','Avatar | chibi business visitor',(0,-38,PLATFORM_Z+1.5),2.15,'height',COL['05_CHARACTER'])
character_root.rotation_euler[2]=0

# The supplied cloud skybox surrounds the complete model; the cloud-ring stays as a distant landmark.
sky_root,sky_objects,sky_info=import_asset('free_-_skybox_in_the_cloud.glb','Atmosphere | cloud skybox',(0,0,0),1000,'max',COL['07_ATMOSPHERE'])
sky_root.name='Atmosphere | cloud skybox (packed model)'
sky_root.hide_select=True
# Cloud ring omitted to keep the sky bright and daytime.

# No night-sky stars in this daylight route composition.

# ---------- Presentation elements ----------
# Floating title plaque is part of the render camera composition.

# ---------- Lighting, camera, render ----------
world=bpy.data.worlds.new('KOH | cloud path atmosphere') if not bpy.data.worlds else bpy.data.worlds[0]
scene.world=world
world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=color('162943')
world.node_tree.nodes['Background'].inputs['Strength'].default_value=.55

def area_light(name, location, target, power, size, tint):
    data=bpy.data.lights.new(name,'AREA'); data.energy=power; data.shape='DISK'; data.size=size; data.color=color(tint)[:3]
    obj=bpy.data.objects.new(name,data); COL['06_LIGHTS_AND_CAMERA'].objects.link(obj); obj.location=location; track(obj,target); return obj
area_light('Key | cool daylight',(-24,-24,43),(0,0,8),5200,18,'C8E4FF')
area_light('Fill | cyan architecture',(25,-4,30),(0,0,10),3900,16,'78CFFF')
area_light('Rim | warm horizon',(0,27,39),(0,3,10),5700,17,'FFD6A1')
area_light('Front | softbox',(0,-32,28),(0,0,9),2500,20,'D3E8FF')
area_light('Underfill | sky bounce',(0,0,-17),(0,0,5),11500,36,'9CCEFF')
sun_data=bpy.data.lights.new('Sun | soft key','SUN'); sun_data.energy=1.6; sun_data.angle=math.radians(18)
sun=bpy.data.objects.new('Sun | soft key',sun_data); COL['06_LIGHTS_AND_CAMERA'].objects.link(sun); sun.rotation_euler=(math.radians(28),math.radians(-22),math.radians(-28))

camera_data=bpy.data.cameras.new('KOH Sky District | hero camera')
camera=bpy.data.objects.new('KOH Sky District | hero camera',camera_data)
COL['06_LIGHTS_AND_CAMERA'].objects.link(camera)
camera.location=(52,-82,58)
track(camera,(0,0,10.5))
camera_data.lens=50
camera_data.dof.use_dof=True
focus=bpy.data.objects.new('Camera focus | SIMON core',None); COL['06_LIGHTS_AND_CAMERA'].objects.link(focus); focus.location=(0,1,10)
camera_data.dof.focus_object=focus; camera_data.dof.aperture_fstop=8
scene.camera=camera

scene.render.engine='BLENDER_EEVEE'
scene.eevee.taa_render_samples=32
scene.render.resolution_x=1400
scene.render.resolution_y=933
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.film_transparent=False
scene.render.filepath=str(OUT_RENDER)
scene.render.resolution_percentage=100
scene.render.image_settings.compression=18
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=0.6
scene.render.filepath=str(OUT_RENDER)
scene.render.use_file_extension=True
scene.camera.data.lens=50
scene.render.resolution_percentage=85
scene.render.resolution_x=1400
scene.render.resolution_y=933
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.image_settings.compression=18
scene.render.film_transparent=False
scene.render.resolution_percentage=100
scene.render.engine='BLENDER_EEVEE'
scene.eevee.taa_render_samples=32

# Hide internal guide helpers from viewport clutter, leave visible scene organized.
scene.render.filepath=str(OUT_RENDER)
scene['Project'] = 'KOH Public Website | SIMON Long Path Journey prototype'
scene['Purpose'] = 'Initial Blender world prototype with a continuous S-curve route connecting all SIMON module stations.'
scene['Scale note'] = 'Imported GLB assets normalized to scene scale; generated architecture uses meters.'
scene['Export note'] = 'Packed textures; a companion GLB is exported for inspection and web integration.'
scene['Audio note'] = 'No audio asset is included in this visual prototype.'

# Save a comfortable camera view when opening the blend.
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
            area.spaces.active.overlay.show_floor=False
            area.spaces.active.overlay.show_axis_x=False
            area.spaces.active.overlay.show_axis_y=False

# Deselect helpers; keep the camera as the active composition.
bpy.ops.object.select_all(action='DESELECT')
camera.select_set(True)
bpy.context.view_layer.objects.active=camera
bpy.context.view_layer.update()

# Pack embedded glTF images and save a portable native project.
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(OUT_BLEND))
print('SAVED_BLEND', OUT_BLEND)

# Produce a presentation render and a companion GLB export.
bpy.ops.render.render(write_still=True)
print('SAVED_RENDER', OUT_RENDER)
try:
    bpy.ops.export_scene.gltf(filepath=str(OUT_GLB), export_format='GLB', export_animations=False, export_cameras=True, export_lights=True, export_apply=True)
    print('SAVED_GLB', OUT_GLB)
except Exception as exc:
    print('GLB_EXPORT_FAILED', repr(exc))
