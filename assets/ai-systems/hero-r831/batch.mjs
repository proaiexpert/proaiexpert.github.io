// Collapse unanimated, opaque local draw parts only. Native moving GLTF nodes,
// transparent submeshes, sensor and official image stay in their own hierarchy.
export function batchMechanism(THREE,gltf,mergeGeometries) {
 const model=gltf.scene;model.updateMatrixWorld(true);
 const moving=new Set(gltf.animations.flatMap(c=>c.tracks.map(t=>t.name.split('.')[0])));
 const targets=[],groups=new Map();model.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh||o.children.length||moving.has(o.name)||!o.geometry||o.material?.transparent||Array.isArray(o.material)||o.material?.name?.startsWith('13 |'))return;
  let pivot=o.parent;while(pivot!==model&&pivot.parent&&!moving.has(pivot.name))pivot=pivot.parent;
  const key=pivot.uuid+o.material.uuid+Object.keys(o.geometry.attributes).sort().join(',');if(!groups.has(key))groups.set(key,{pivot,meshes:[]});groups.get(key).meshes.push(o);
 });
 for(const {pivot,meshes} of groups.values()){
  if(meshes.length<2)continue;const inv=pivot.matrixWorld.clone().invert(),m=new THREE.Matrix4(),parts=[];
  for(const o of meshes){const part=o.geometry.clone();m.multiplyMatrices(inv,o.matrixWorld);part.applyMatrix4(m);
   if(m.determinant()<0&&part.index){const ix=part.index.array;for(let i=0;i<ix.length;i+=3){const a=ix[i];ix[i]=ix[i+2];ix[i+2]=a}}parts.push(part)}
  const merged=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());if(!merged)continue;
  const batch=new THREE.Mesh(merged,meshes[0].material);batch.name='A3 batch / '+meshes[0].material.name;batch.geometry.computeBoundingSphere();pivot.add(batch);
  for(const o of meshes)o.removeFromParent();
 }
}
