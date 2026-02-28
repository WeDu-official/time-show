import * as THREE from 'https://unpkg.com/three@0.161.0/build/three.module.js';
import { CSS2DObject } from 'https://unpkg.com/three@0.161.0/examples/jsm/renderers/CSS2DRenderer.js?module';

export let satellite = null;
export let satelliteOrbitGroup = null;
export let earthClockLabel = null;
export let satelliteClockLabel = null;

let satelliteTime = 0;

// --- Remove Satellite ---
export function removeSatellite() {
  if (satellite) {
    if (satellite.parent) satellite.parent.remove(satellite);
    satellite = null;
  }
  if (satelliteOrbitGroup) {
    if (satelliteOrbitGroup.parent) satelliteOrbitGroup.parent.remove(satelliteOrbitGroup);
    satelliteOrbitGroup = null;
  }
  if (earthClockLabel) {
    if (earthClockLabel.parent) earthClockLabel.parent.remove(earthClockLabel);
    earthClockLabel = null;
  }
  if (satelliteClockLabel) {
    if (satelliteClockLabel.parent) satelliteClockLabel.parent.remove(satelliteClockLabel);
    satelliteClockLabel = null;
  }
  satelliteTime = 0;
}

// --- Hide Satellite Elements ---
export function hideSatelliteElements() {
  if (satellite) satellite.visible = false;
  if (earthClockLabel) earthClockLabel.visible = false;
  if (satelliteClockLabel) satelliteClockLabel.visible = false;
}

// --- Show Satellite Elements ---
export function showSatelliteElements() {
  if (satellite) satellite.visible = true;
  if (earthClockLabel) earthClockLabel.visible = true;
  if (satelliteClockLabel) satelliteClockLabel.visible = true;
}

// --- Create Satellite ---
export function createSatellite(earth) {
  // Remove previous satellite if it exists
  removeSatellite();

  satelliteOrbitGroup = new THREE.Object3D();
  earth.add(satelliteOrbitGroup);

  const satelliteGeo = new THREE.SphereGeometry(0.5, 16, 16);
  const satelliteMat = new THREE.MeshStandardMaterial({ color: 0xff0000 });
  satellite = new THREE.Mesh(satelliteGeo, satelliteMat);
  satellite.position.set(30, 0, 0);
  satelliteOrbitGroup.add(satellite);

  earthClockLabel = createClockLabel("Earth");
  earth.add(earthClockLabel);

  satelliteClockLabel = createClockLabel("Satellite");
  satelliteClockLabel.position.set(0, 3, 0);
  satellite.add(satelliteClockLabel);

  satelliteTime = 0;

  return satellite;
}

// --- Clock label helper ---
function createClockLabel(name) {
  const div = document.createElement('div');
  div.className = 'label';
  div.style.color = 'white';
  div.style.fontSize = '14px';
  div.style.fontWeight = 'bold';
  div.style.textAlign = 'center';
  div.style.backgroundColor = 'rgba(0,0,0,0.5)';
  div.style.borderRadius = '5px';
  div.style.padding = '2px 4px';
  div.textContent = name + ": 0s";
  return new CSS2DObject(div);
}

// --- Update Satellite Orbit & Clocks ---
export function updateSatelliteAndClocks(elapsed) {
  if (!satellite || !satelliteOrbitGroup) return;

  // Only update position and time if satellite is visible
  if (satellite.visible) {
    // Orbit motion around Earth
    const speed = 0.5;
    const theta = (elapsed - 20) * speed;

    const radius = 30;
    satellite.position.set(
      radius * Math.cos(theta),
      0.5 * Math.sin(theta * 0.5),
      radius * Math.sin(theta)
    );

    // Update Earth clock
    const earthTime = Math.floor(elapsed - 20);
    if (earthClockLabel) earthClockLabel.element.textContent = "Earth: " + earthTime + "s";

    // Calculate satellite time directly from elapsed time
    satelliteTime = (elapsed - 20) * 0.8;
    if (satelliteClockLabel) satelliteClockLabel.element.textContent = "Satellite: " + Math.floor(satelliteTime) + "s";
  }
}