// miniTextCard.js
import * as THREE from 'https://unpkg.com/three@0.161.0/build/three.module.js';
import { CSS2DObject } from 'https://unpkg.com/three@0.161.0/examples/jsm/renderers/CSS2DRenderer.js?module';

export function addSatelliteDifferenceCard(earth, camera, clock) {
  const cardDiv = document.createElement('div');
  cardDiv.className = 'satellite-card';
  cardDiv.style.backgroundColor = 'rgba(30, 30, 30, 0.8)';
  cardDiv.style.color = 'white';
  cardDiv.style.fontSize = '14px';
  cardDiv.style.fontFamily = `'Arial', sans-serif`;
  cardDiv.style.fontWeight = 'bold';
  cardDiv.style.padding = '8px';
  cardDiv.style.borderRadius = '6px';
  cardDiv.style.maxWidth = '220px';
  cardDiv.style.lineHeight = '1.2';
  cardDiv.style.textAlign = 'center';
  cardDiv.innerHTML = `Difference between Earth and Satellite time:<br>38 μs per day`;

  const cardLabel = new CSS2DObject(cardDiv);
  cardLabel.position.set(0, 25, 0);
  cardLabel.visible = false;
  earth.add(cardLabel);

  // Function to hide the card
  function hideCard() {
    cardLabel.visible = false;
  }

  // Function to show the card
  function showCard() {
    cardLabel.visible = true;
  }
  
  // Function to completely remove the card
  function removeCard() {
    if (cardLabel.parent) {
      cardLabel.parent.remove(cardLabel);
    }
  }

  function update() {
    const elapsed = clock.getElapsedTime();

    // Show card between 20-40s
    if (elapsed > 20 && elapsed <= 40) {
      cardLabel.visible = true;
      // Always face camera if visible
      cardLabel.lookAt(camera.position);
    } else {
      cardLabel.visible = false; // hide after 40s
    }
  }

  // Return both update function and control functions
  return {
    update,
    hideCard,
    showCard,
    removeCard
  };
}