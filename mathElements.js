// mathElements.js
import * as THREE from 'https://unpkg.com/three@0.161.0/build/three.module.js';
import { CSS2DObject } from 'https://unpkg.com/three@0.161.0/examples/jsm/renderers/CSS2DRenderer.js?module';

export function createMathElements() {
  const group = new THREE.Group();
  
  // Create floating math equations using CSS2D with green rectangles
const equations = [
    "E = mc²",
    "F = G(m₁m₂)/r²", 
    "E = hf",
    "Δt = G·M·(¹/R_EARTH - ¹/r)/c²",
    "Vₜ = v²/2c²",
    "mⱼ = m + 12a - 3",
    "a = (14 - m) ÷ 12",
    "yⱼ = y + 4800 - a",
    "H = -∑ pᵢ log pᵢ",
    "Jᵢ = d + ⌊(153mⱼ + 2)/5⌋ + 365yⱼ + ⌊yⱼ/4⌋ - ⌊yⱼ/100⌋ + ⌊yⱼ/400⌋ - 32045.5",
    "F = ma",
    "∂ℒ/∂q - d/dt(∂ℒ/∂q̇) = 0",
    "e^{iπ} + 1 = 0",
    "R_{μν} - ½Rg_{μν} = 8πGT_{μν}",
    "c = λf",
    "ds² = g_{μν}dx^{μ}dx^{ν}",
    "∫_{∂Ω} ω = ∫_{Ω} dω",
    "∇·B = 0",
    "∮_C E·dl = -d/dt ∮_S B·dA",
    "Ψ(t) = e^{-iHt/ħ} Ψ(0)",
    "S = k_B ln Ω",
    "ζ(s) = ∑_{n=1}^{∞} n^{-s}",
    "∇×E = -∂B/∂t",
    "∮_C B·dl = μ₀I + μ₀ε₀∂/∂t∮_S E·dA",
    "□²ψ = 0",
    "γ^μ ∂_μ ψ = 0"
];

  // Position equations in a spherical arrangement - BIGGER RADIUS FOR LONGER EXPLOSION
  equations.forEach((eq, i) => {
    const div = document.createElement('div');
    div.textContent = eq;
    div.style.color = '#00ff00'; // Green text
    div.style.fontSize = '22px'; // Slightly larger text
    div.style.fontFamily = 'monospace';
    div.style.fontWeight = 'bold';
    div.style.textShadow = '0 0 15px #00ff00, 0 0 30px #00aa00';
    div.style.background = '#004400'; // Dark green background
    div.style.padding = '14px 22px';
    div.style.borderRadius = '10px';
    div.style.border = '4px solid #00ff00'; // Thicker green border
    div.style.boxShadow = '0 0 40px rgba(0, 255, 0, 0.5)';
    div.style.opacity = '0.95';
    
    const label = new CSS2DObject(div);
    
    // MUCH LARGER explosion radius - equations fly far out
    const radius = 400 + Math.random() * 300; // 400-700 range for long explosion
    const phi = (i / equations.length) * Math.PI * 2;
    const theta = Math.acos(2 * Math.random() - 1);
    
    label.position.set(
      radius * Math.sin(theta) * Math.cos(phi),
      radius * Math.sin(theta) * Math.sin(phi),
      radius * Math.cos(theta)
    );
    
    // Store explosion data for faster build-up
    label.userData = {
      originalPos: label.position.clone(),
      speed: 0.8 + Math.random() * 1.2, // Faster movement
      offset: Math.random() * Math.PI * 2,
      pulseSpeed: 0.8 + Math.random() * 1.2, // Faster pulsing
      explosionDelay: Math.random() * 0.3, // Staggered explosion
      rotationSpeed: (Math.random() - 0.5) * 0.05
    };
    
    group.add(label);
  });

  // Create some 3D diagrams
  const diagramGroup = new THREE.Group();
  
  // 1. A helix/spiral (represents wave functions) - make it more prominent
  const helixPoints = [];
  for (let i = 0; i <= 300; i++) {
    const t = i * 0.15;
    helixPoints.push(new THREE.Vector3(
      Math.cos(t) * 50,
      t * 4 - 60,
      Math.sin(t) * 50
    ));
  }
  const helixGeometry = new THREE.BufferGeometry().setFromPoints(helixPoints);
  const helixLine = new THREE.Line(
    helixGeometry,
    new THREE.LineBasicMaterial({ color: 0x00ff00, linewidth: 3 })
  );
  helixLine.position.set(-80, 0, 100);
  diagramGroup.add(helixLine);

  // Add glowing spheres along helix
  for (let i = 0; i <= 40; i++) {
    const t = i * 1.2;
    const sphereGeo = new THREE.SphereGeometry(2, 16, 16);
    const sphereMat = new THREE.MeshStandardMaterial({ 
      color: 0x00ff00,
      emissive: 0x00aa00
    });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    sphere.position.set(
      Math.cos(t) * 50 - 80,
      t * 4 - 60,
      Math.sin(t) * 50 + 100
    );
    diagramGroup.add(sphere);
  }

  // 2. A torus knot (complex topology) - make it bigger
  const knotGeometry = new THREE.TorusKnotGeometry(30, 8, 200, 32);
  const knotMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x00aa00,
    emissive: 0x003300,
    wireframe: true,
    transparent: true,
    opacity: 0.9
  });
  const knot = new THREE.Mesh(knotGeometry, knotMaterial);
  knot.position.set(120, 60, 50);
  knot.scale.set(2, 2, 2);
  diagramGroup.add(knot);

  // 3. A grid plane (represents spacetime) - make it larger and more visible
  const gridHelper = new THREE.GridHelper(400, 60, 0x00ff00, 0x006600);
  gridHelper.position.set(0, -80, -150);
  gridHelper.rotation.x = Math.PI / 2;
  diagramGroup.add(gridHelper);

  // 4. Floating spheres with green glow - more of them, bigger
  for (let i = 0; i < 60; i++) {
    const sphereGeo = new THREE.SphereGeometry(2 + Math.random() * 3, 16, 16);
    const sphereMat = new THREE.MeshStandardMaterial({ 
      color: 0x00ff00,
      emissive: 0x004400
    });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    sphere.position.set(
      (Math.random() - 0.5) * 400,
      (Math.random() - 0.5) * 400,
      (Math.random() - 0.5) * 400
    );
    sphere.userData = {
      speed: 0.3 + Math.random() * 0.5,
      axis: new THREE.Vector3(Math.random(), Math.random(), Math.random()).normalize()
    };
    diagramGroup.add(sphere);
  }

  // 5. A double helix (DNA-like) - make it more prominent
  const dnaPoints1 = [];
  const dnaPoints2 = [];
  const connectionPoints = [];
  
  for (let i = 0; i <= 120; i++) {
    const t = i * 0.25;
    const x = Math.cos(t) * 30 + 150;
    const y = t * 3 - 80;
    const z = Math.sin(t) * 30 + 50;
    
    dnaPoints1.push(new THREE.Vector3(x, y, z));
    dnaPoints2.push(new THREE.Vector3(
      Math.cos(t + Math.PI) * 30 + 150,
      y,
      Math.sin(t + Math.PI) * 30 + 50
    ));
    
    // Add connections between strands
    if (i % 3 === 0) {
      connectionPoints.push([
        new THREE.Vector3(x, y, z),
        new THREE.Vector3(
          Math.cos(t + Math.PI) * 30 + 150,
          y,
          Math.sin(t + Math.PI) * 30 + 50
        )
      ]);
    }
  }
  
  const dnaGeometry1 = new THREE.BufferGeometry().setFromPoints(dnaPoints1);
  const dnaLine1 = new THREE.Line(
    dnaGeometry1,
    new THREE.LineBasicMaterial({ color: 0x00ff00, linewidth: 3 })
  );
  diagramGroup.add(dnaLine1);
  
  const dnaGeometry2 = new THREE.BufferGeometry().setFromPoints(dnaPoints2);
  const dnaLine2 = new THREE.Line(
    dnaGeometry2,
    new THREE.LineBasicMaterial({ color: 0x00aa00, linewidth: 3 })
  );
  diagramGroup.add(dnaLine2);
  
  // Add connection lines
  connectionPoints.forEach(points => {
    const connGeo = new THREE.BufferGeometry().setFromPoints(points);
    const connLine = new THREE.Line(
      connGeo,
      new THREE.LineBasicMaterial({ color: 0x008800 })
    );
    diagramGroup.add(connLine);
  });

  // 6. PIECEWISE TIMELINE - MASSIVELY ENHANCED FOR VISIBILITY
  const timelineGroup = new THREE.Group();
  
  // Make the entire timeline more visible - position it prominently
  timelineGroup.position.set(0, 40, -80);
  
  // Create the three segments with THICK, BRIGHT lines
  const segment1Points = [];
  const segment2Points = [];
  const segment3Points = [];
  
  // First segment: Arbitrary start point in a month (short) - BRIGHT ORANGE
  const startPoint = new THREE.Vector3(-150, 60, 0);
  const midPoint1 = new THREE.Vector3(-50, 80, 40);
  
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    segment1Points.push(new THREE.Vector3().lerpVectors(startPoint, midPoint1, t));
  }
  
  // Second segment: All months in between (LONG) - BRIGHT CYAN
  const midPoint2 = new THREE.Vector3(80, 40, -20);
  
  for (let i = 0; i <= 60; i++) { // More points for smoother line
    const t = i / 60;
    segment2Points.push(new THREE.Vector3().lerpVectors(midPoint1, midPoint2, t));
  }
  
  // Third segment: Last month to arbitrary end - BRIGHT PURPLE
  const endPoint = new THREE.Vector3(200, 20, 60);
  
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    segment3Points.push(new THREE.Vector3().lerpVectors(midPoint2, endPoint, t));
  }
  
  // Create lines for each segment with THICK, GLOWING colors
  const seg1Geo = new THREE.BufferGeometry().setFromPoints(segment1Points);
  const seg1Line = new THREE.Line(
    seg1Geo,
    new THREE.LineBasicMaterial({ color: 0xff6600, linewidth: 5 }) // Bright orange, thicker
  );
  timelineGroup.add(seg1Line);
  
  const seg2Geo = new THREE.BufferGeometry().setFromPoints(segment2Points);
  const seg2Line = new THREE.Line(
    seg2Geo,
    new THREE.LineBasicMaterial({ color: 0x00ffff, linewidth: 8 }) // Bright cyan, very thick
  );
  timelineGroup.add(seg2Line);
  
  const seg3Geo = new THREE.BufferGeometry().setFromPoints(segment3Points);
  const seg3Line = new THREE.Line(
    seg3Geo,
    new THREE.LineBasicMaterial({ color: 0xaa44ff, linewidth: 5 }) // Bright purple, thicker
  );
  timelineGroup.add(seg3Line);
  
  // Add GLOWING spheres at junction points - MUCH BIGGER
  const junctionSphere1 = new THREE.Mesh(
    new THREE.SphereGeometry(8, 32, 32),
    new THREE.MeshStandardMaterial({ 
      color: 0xffaa00, 
      emissive: 0xff4400,
      emissiveIntensity: 2
    })
  );
  junctionSphere1.position.copy(midPoint1);
  timelineGroup.add(junctionSphere1);
  
  // Add glow effect around junction
  const glow1 = new THREE.Mesh(
    new THREE.SphereGeometry(12, 16, 16),
    new THREE.MeshBasicMaterial({ 
      color: 0xff6600, 
      transparent: true, 
      opacity: 0.3 
    })
  );
  glow1.position.copy(midPoint1);
  timelineGroup.add(glow1);
  
  const junctionSphere2 = new THREE.Mesh(
    new THREE.SphereGeometry(8, 32, 32),
    new THREE.MeshStandardMaterial({ 
      color: 0x00ffff, 
      emissive: 0x0088aa,
      emissiveIntensity: 2
    })
  );
  junctionSphere2.position.copy(midPoint2);
  timelineGroup.add(junctionSphere2);
  
  const glow2 = new THREE.Mesh(
    new THREE.SphereGeometry(12, 16, 16),
    new THREE.MeshBasicMaterial({ 
      color: 0x00ffff, 
      transparent: true, 
      opacity: 0.3 
    })
  );
  glow2.position.copy(midPoint2);
  timelineGroup.add(glow2);
  
  // Add BIG start and end markers
  const startMarker = new THREE.Mesh(
    new THREE.SphereGeometry(6, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xff5500, emissive: 0xff2200, emissiveIntensity: 2 })
  );
  startMarker.position.copy(startPoint);
  timelineGroup.add(startMarker);
  
  const endMarker = new THREE.Mesh(
    new THREE.SphereGeometry(6, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xff00aa, emissive: 0xaa0055, emissiveIntensity: 2 })
  );
  endMarker.position.copy(endPoint);
  timelineGroup.add(endMarker);
  
  // Add LARGE "PIECEWISE" label with background
  const piecewiseDiv = document.createElement('div');
  piecewiseDiv.textContent = "⚡ PIECEWISE TIMELINE ⚡";
  piecewiseDiv.style.color = '#ffffff';
  piecewiseDiv.style.fontSize = '36px';
  piecewiseDiv.style.fontFamily = 'Arial Black, sans-serif';
  piecewiseDiv.style.fontWeight = 'bold';
  piecewiseDiv.style.textShadow = '0 0 20px #ffaa00, 0 0 40px #ff6600';
  piecewiseDiv.style.background = 'linear-gradient(45deg, #ff6600, #ffaa00)';
  piecewiseDiv.style.padding = '16px 32px';
  piecewiseDiv.style.borderRadius = '20px';
  piecewiseDiv.style.border = '4px solid #ffffff';
  piecewiseDiv.style.boxShadow = '0 0 60px rgba(255, 102, 0, 0.8)';
  
  const piecewiseLabel = new CSS2DObject(piecewiseDiv);
  piecewiseLabel.position.set(-100, 140, 50);
  timelineGroup.add(piecewiseLabel);
  
  // Add LARGE time labels for each segment
  const timeLabels = [
    { 
      text: "SEGMENT 1: t₀ + Δ₁", 
      pos: new THREE.Vector3(-120, 30, 30), 
      color: '#ff6600',
      desc: "(First month - arbitrary start)"
    },
    { 
      text: "SEGMENT 2: t₁ + Δ₂", 
      pos: new THREE.Vector3(20, -20, 10), 
      color: '#00ffff',
      desc: "(All months in between - LONG)"
    },
    { 
      text: "SEGMENT 3: t₂ + Δ₃", 
      pos: new THREE.Vector3(140, -30, 70), 
      color: '#aa44ff',
      desc: "(Last month - arbitrary end)"
    }
  ];
  
  timeLabels.forEach(label => {
    // Main label
    const div = document.createElement('div');
    div.textContent = label.text;
    div.style.color = '#ffffff';
    div.style.fontSize = '28px';
    div.style.fontFamily = 'monospace';
    div.style.fontWeight = 'bold';
    div.style.textShadow = `0 0 15px ${label.color}`;
    div.style.background = '#222222';
    div.style.padding = '12px 24px';
    div.style.borderRadius = '12px';
    div.style.border = `4px solid ${label.color}`;
    div.style.boxShadow = `0 0 30px ${label.color}`;
    
    const labelObj = new CSS2DObject(div);
    labelObj.position.copy(label.pos);
    timelineGroup.add(labelObj);
    
    // Description label
    const descDiv = document.createElement('div');
    descDiv.textContent = label.desc;
    descDiv.style.color = label.color;
    descDiv.style.fontSize = '18px';
    descDiv.style.fontFamily = 'Arial, sans-serif';
    descDiv.style.fontStyle = 'italic';
    descDiv.style.background = '#111111';
    descDiv.style.padding = '6px 12px';
    descDiv.style.borderRadius = '6px';
    descDiv.style.border = `2px solid ${label.color}`;
    
    const descObj = new CSS2DObject(descDiv);
    descObj.position.copy(label.pos.clone().add(new THREE.Vector3(0, -40, 0)));
    timelineGroup.add(descObj);
  });
  
  // Add floating time indicators along segments
  const timeIndicators = [
    { pos: new THREE.Vector3(-120, 70, 20), text: "t₀" },
    { pos: new THREE.Vector3(-80, 75, 30), text: "Δ₁" },
    { pos: new THREE.Vector3(-20, 65, 25), text: "t₁" },
    { pos: new THREE.Vector3(30, 45, 5), text: "Δ₂ (LONG)" },
    { pos: new THREE.Vector3(100, 30, -5), text: "t₂" },
    { pos: new THREE.Vector3(160, 25, 40), text: "Δ₃" },
  ];
  
  timeIndicators.forEach(indicator => {
    const div = document.createElement('div');
    div.textContent = indicator.text;
    div.style.color = '#88ff88';
    div.style.fontSize = '20px';
    div.style.fontFamily = 'monospace';
    div.style.fontWeight = 'bold';
    div.style.textShadow = '0 0 10px #00ff00';
    div.style.background = '#113311';
    div.style.padding = '4px 8px';
    div.style.borderRadius = '4px';
    div.style.border = '2px solid #00ff00';
    
    const obj = new CSS2DObject(div);
    obj.position.copy(indicator.pos);
    timelineGroup.add(obj);
  });
  
  diagramGroup.add(timelineGroup);

  // 7. NEW LEGENDARY ITEM: Quantum Wave Function Visualization
  const waveGroup = new THREE.Group();
  waveGroup.position.set(-150, -50, 120);
  
  const wavePoints = [];
  for (let i = 0; i <= 200; i++) {
    const x = i * 0.8 - 80;
    const y = 40 * Math.sin(x * 0.2) * Math.exp(-Math.abs(x) * 0.02);
    const z = 30 * Math.cos(x * 0.3) + 20 * Math.sin(x * 0.1);
    wavePoints.push(new THREE.Vector3(x, y, z));
  }
  
  const waveGeo = new THREE.BufferGeometry().setFromPoints(wavePoints);
  const waveLine = new THREE.Line(
    waveGeo,
    new THREE.LineBasicMaterial({ color: 0x44aaff, linewidth: 4 })
  );
  waveGroup.add(waveLine);
  
  // Add probability cloud
  for (let i = 0; i < 100; i++) {
    const sphereGeo = new THREE.SphereGeometry(1 + Math.random() * 2, 8, 8);
    const sphereMat = new THREE.MeshStandardMaterial({ 
      color: 0x44aaff,
      emissive: 0x113366,
      transparent: true,
      opacity: 0.2 + Math.random() * 0.3
    });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    sphere.position.set(
      (Math.random() - 0.5) * 120,
      (Math.random() - 0.5) * 80,
      (Math.random() - 0.5) * 80
    );
    waveGroup.add(sphere);
  }
  
  diagramGroup.add(waveGroup);

  // 8. NEW LEGENDARY ITEM: Fractal Tree (represents recursive structures)
  const treeGroup = new THREE.Group();
  treeGroup.position.set(120, -70, -100);
  
  function addBranch(start, direction, length, thickness, angle, level) {
    if (level > 6) return;
    
    const end = start.clone().add(direction.clone().multiplyScalar(length));
    
    const points = [start, end];
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({ 
      color: new THREE.Color().setHSL(0.3 + level * 0.08, 1, 0.6),
      linewidth: Math.max(1, 5 - level)
    });
    const branch = new THREE.Line(geo, material);
    treeGroup.add(branch);
    
    // Add leaves at ends
    if (level > 3) {
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(thickness * 2.5, 6, 6),
        new THREE.MeshStandardMaterial({ color: 0x88ff88, emissive: 0x224422 })
      );
      leaf.position.copy(end);
      treeGroup.add(leaf);
    }
    
    // Create multiple child branches
    const numBranches = level < 2 ? 3 : 2;
    for (let i = 0; i < numBranches; i++) {
      const angleOffset = (i - (numBranches-1)/2) * angle;
      const dir1 = direction.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), angleOffset);
      const dir2 = dir1.clone().applyAxisAngle(new THREE.Vector3(1, 0, 0), angle * 0.5);
      
      addBranch(end, dir2, length * 0.65, thickness * 0.65, angle * 0.8, level + 1);
    }
  }
  
  addBranch(
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 1, 0),
    25, 3, 0.7, 0
  );
  
  diagramGroup.add(treeGroup);

  // Add some floating particles for extra effect
  const particleGroup = new THREE.Group();
  for (let i = 0; i < 200; i++) {
    const particleGeo = new THREE.SphereGeometry(0.5, 4, 4);
    const particleMat = new THREE.MeshBasicMaterial({ color: 0x88ff88 });
    const particle = new THREE.Mesh(particleGeo, particleMat);
    particle.position.set(
      (Math.random() - 0.5) * 600,
      (Math.random() - 0.5) * 600,
      (Math.random() - 0.5) * 600
    );
    particleGroup.add(particle);
  }
  diagramGroup.add(particleGroup);

  group.add(diagramGroup);
  
  return group;
}

export function createMissionOverScreen() {
  const group = new THREE.Group();
  
  // Create a dark gray background plane
  const geometry = new THREE.PlaneGeometry(200, 100);
  const material = new THREE.MeshBasicMaterial({ color: 0x222222 });
  const background = new THREE.Mesh(geometry, material);
  background.position.set(0, 0, -50);
  group.add(background);
  
  // Create the "MISSION OVER" box
  const div = document.createElement('div');
  div.textContent = "MISSION OVER";
  div.style.color = '#cccccc';
  div.style.fontSize = '72px';
  div.style.fontFamily = 'Arial, sans-serif';
  div.style.fontWeight = 'bold';
  div.style.textAlign = 'center';
  div.style.padding = '40px 80px';
  div.style.backgroundColor = '#333333';
  div.style.border = '4px solid #666666';
  div.style.borderRadius = '20px';
  div.style.boxShadow = '0 0 50px rgba(255,255,255,0.1)';
  
  const label = new CSS2DObject(div);
  label.position.set(0, 0, 0);
  group.add(label);
  
  return group;
}