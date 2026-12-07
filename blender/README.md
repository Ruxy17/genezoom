# Cenas 3D (Blender)

Scripts que geram os modelos 3D e as imagens do percurso "Do ADN à proteína".
Correm sem interface com o Blender como módulo Python (`pip install bpy`, Blender 5.3, Python 3.13):

    GZ_OUT=assets/3d GZ_SAMPLES=64 python blender/helix.py

Cada script renderiza um PNG (Cycles) e exporta um `.glb` (Draco) para three.js.

Depois de exportar, comprimir para a web com gltfpack (meshopt + quantização):

    npx gltfpack@0.21.0 -i cell.glb -o assets/3d/cell.glb -c
