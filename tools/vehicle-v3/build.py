import bpy,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from body import master
dest=Path(sys.argv[-1]).resolve()
dest.mkdir(exist_ok=True)
options=sys.argv[sys.argv.index('--')+1:-1]
for method in options or ['loft','cage','shell']:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    o=master('shell' if method in ('car','alloy') else method)
    if method in ('car','alloy'):
        import panels
        panels.materials(method=='alloy')
        panels.separate(o)

        import fixtures
        fixtures.fittings(o)
        import trim
        trim.accessories(o)
        panels.wheels(method=='alloy')
        import interior
        interior.cabin(o)
        interior.structure(o)
    mat=bpy.data.materials.new('enamel')
    mat.diffuse_color=(.49,.52,.54,1)
    o.data.materials.append(mat)
    for part in bpy.context.scene.objects:
        part.select_set(not part.hide_render)
    bpy.context.view_layer.objects.active=o
    bpy.context.view_layer.update()
    print(method, o.dimensions[:])
    bpy.ops.wm.save_as_mainfile(filepath=str(dest/(method+'.blend')))
    bpy.ops.export_scene.gltf(filepath=str(dest/(method+'.glb')),use_selection=True,export_apply=True,export_extras=True)
