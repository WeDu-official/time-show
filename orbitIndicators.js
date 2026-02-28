import * as THREE from 'https://unpkg.com/three@0.161.0/build/three.module.js';
import { CSS2DObject } from 'https://unpkg.com/three@0.161.0/examples/jsm/renderers/CSS2DRenderer.js?module';

export function addOrbitIndicators(scene, earth, sun, clock, renderer, camera, a, b, c) {
  // --- Create line between Earth and Sun ---
  const lineMaterial = new THREE.LineBasicMaterial({ color: 0xffff00 });
  const lineGeometry = new THREE.BufferGeometry().setFromPoints([
    sun.position,
    earth.position
  ]);
  const orbitLine = new THREE.Line(lineGeometry, lineMaterial);
  orbitLine.visible = false; // initially hidden
  scene.add(orbitLine);

  // --- Earth velocity arrow ---
  const arrowHelper = new THREE.ArrowHelper(
    new THREE.Vector3(1, 0, 0), // direction placeholder
    new THREE.Vector3(0, 0, 0), // position placeholder
    6,                          // length
    0xff0000
  );
  arrowHelper.visible = false;
  scene.add(arrowHelper);

  // Label 1
const label1 = new CSS2DObject(document.createElement('div'));
label1.element.style.color = 'white';
label1.element.style.fontSize = '14px';
label1.element.style.fontWeight = 'bold';
label1.element.style.fontFamily = `'Arial', sans-serif`; // <- add your font here
label1.element.innerText = 'Earth speed: 30 km/s';
label1.visible = false;
arrowHelper.add(label1);
label1.position.set(0, 0.5, 0);

// Label 2
const label2 = new CSS2DObject(document.createElement('div'));
label2.element.style.color = 'yellow';
label2.element.style.fontSize = '14px';
label2.element.style.fontWeight = 'bold';
label2.element.style.fontFamily = `'Arial', sans-serif`; // <- add your font here
label2.element.innerText = 'Distance: 150 million kilometers';
label2.visible = false;
scene.add(label2);
  const orbitTiltX = 0.2;
  const orbitTiltZ = -0.1;

  // --- helper functions ---
  function getOrbitPosition(theta) {
    let x = a * Math.cos(theta) - c;
    let z = b * Math.sin(theta);
    let y = 0.5 * Math.sin(theta);

    let y1 = y * Math.cos(orbitTiltX) - z * Math.sin(orbitTiltX);
    let z1 = y * Math.sin(orbitTiltX) + z * Math.cos(orbitTiltX);

    let x1 = x * Math.cos(orbitTiltZ) - y1 * Math.sin(orbitTiltZ);
    let y2 = x * Math.sin(orbitTiltZ) + y1 * Math.cos(orbitTiltZ);

    return new THREE.Vector3(x1, y2, z1);
  }

  function getOrbitTangent(theta) {
    let dx = -a * Math.sin(theta);
    let dz = b * Math.cos(theta);
    let dy = 0.5 * Math.cos(theta);

    let dy1 = dy * Math.cos(orbitTiltX) - dz * Math.sin(orbitTiltX);
    let dz1 = dy * Math.sin(orbitTiltX) + dz * Math.cos(orbitTiltX);

    let dx1 = dx * Math.cos(orbitTiltZ) - dy1 * Math.sin(orbitTiltZ);
    let dy2 = dx * Math.sin(orbitTiltZ) + dy1 * Math.cos(orbitTiltZ);

    return new THREE.Vector3(dx1, dy2, dz1).normalize();
  }

  // --- update function ---
  function update() {
    const elapsed = clock.getElapsedTime();
    const theta = elapsed * 0.2;

    // update Earth-to-Sun line
    lineGeometry.setFromPoints([sun.position, earth.position]);

    // update arrow along orbit, independent of Earth rotation
    const arrowPos = getOrbitPosition(theta);
    const arrowDir = getOrbitTangent(theta);

    arrowHelper.position.copy(arrowPos);
    arrowHelper.setDirection(arrowDir);

    // label positions
    label2.position.copy(arrowPos.clone().add(sun.position).multiplyScalar(0.5));
      orbitLine.visible = false;
      arrowHelper.visible = false;
      label1.visible = false;
      label2.visible = false;
    // show after delays
    if (elapsed > 7 && elapsed < 20) {
      orbitLine.visible = true;
      arrowHelper.visible = true;
      label1.visible = true;
      label2.visible = true;
    }
  }

  return update;
}