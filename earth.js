// earth.js
import * as THREE from 'https://unpkg.com/three@0.161.0/build/three.module.js';
export function createEarth(loader, initialTextureURL = 'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg') {
  const earthTexture = loader.load(initialTextureURL);
  
  const earthMaterial = new THREE.MeshStandardMaterial({
    map: earthTexture,
    roughness: 1
  });

  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(10, 64, 64),
    earthMaterial  // Assign material directly to the mesh
  );

const axisLength = 20; const axisGeometry = new THREE.BufferGeometry().setFromPoints([ new THREE.Vector3(0, -axisLength, 0), new THREE.Vector3(0, axisLength, 0) ]); const axisMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 }); const axisLine = new THREE.Line(axisGeometry, axisMaterial); earth.add(axisLine);
  
  earth.rotation.z = 0.41;

  // You can still store it in userData if needed, but the direct assignment is what matters
  earth.userData.material = earthMaterial;

  return earth;
}