import * as THREE from 'https://unpkg.com/three@0.161.0/build/three.module.js';
import { CSS2DObject } from 'https://unpkg.com/three@0.161.0/examples/jsm/renderers/CSS2DRenderer.js?module';

export function addSceneTextCard(scene,camera, clock, orbitLine) {
  // --- Create the card div ---
  const cardDiv = document.createElement('div');
  cardDiv.className = 'info-card';
  cardDiv.style.backgroundColor = 'rgba(50, 50, 50, 0.8)'; // semi-transparent gray
  cardDiv.style.color = 'white';
  cardDiv.style.fontSize = '16px';
  cardDiv.style.fontFamily = `'Arial', sans-serif`;
  cardDiv.style.fontWeight = 'bold';
  cardDiv.style.padding = '12px';
  cardDiv.style.borderRadius = '8px';
  cardDiv.style.maxWidth = '280px';
  cardDiv.style.lineHeight = '1.3';
  cardDiv.style.textAlign = 'left';
  cardDiv.innerHTML = `The tropical year:<br>
                       is the real physical amount of time<br>
                       that Earth takes to rotate around the Sun.`;

  // CSS2DObject
  const cardLabel = new CSS2DObject(cardDiv);

  // Position it at top-left-ish of the screen
  cardLabel.position.set(-500, 350, -250); // tweak to fit your camera/scene
  cardLabel.visible = false;            // initially hidden
  scene.add(cardLabel);

  // --- Update function ---
  function update() {
    const elapsed = clock.getElapsedTime();

    // Only show after orbit line is visible
        if (elapsed > 7) {
      cardLabel.visible = true;
    }
    if (elapsed > 20) {
      cardLabel.visible = false;
    }

    // Keep facing camera
    cardLabel.lookAt(camera.position);
  }

  return update;
}