import * as THREE from 'https://unpkg.com/three@0.161.0/build/three.module.js';

export function createStars(){
  const canvas = document.createElement('canvas');
  canvas.width = 10000;
  canvas.height = 10000;
  const context = canvas.getContext('2d');

  context.fillStyle = 'black';
  context.fillRect(0, 0, canvas.width, canvas.height);

  const starCount = 1000;
  for(let i=0; i<starCount; i++){
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const size = Math.random() * 20 + 1;
    context.fillStyle = 'white';
    context.fillRect(x, y, size, size);
  }

  const starTexture = new THREE.CanvasTexture(canvas);
  const starsMaterial = new THREE.MeshBasicMaterial({ map: starTexture, side: THREE.BackSide });
  const starsGeometry = new THREE.SphereGeometry(500, 64, 64);
  return new THREE.Mesh(starsGeometry, starsMaterial);
}