import * as THREE from 'https://unpkg.com/three@0.161.0/build/three.module.js';

export function createOrbitLine(a,b,c, orbitTiltX=0, orbitTiltZ=0, segments=256){
    const orbitPoints = [];

    for (let i = 0; i <= segments; i++){
        const theta = (i / segments) * Math.PI * 2;

        // Same math as in animate()
        let x = a * Math.cos(theta) - c;
        let z = b * Math.sin(theta);
        let y = 0.5 * Math.sin(theta);

        let y1 = y * Math.cos(orbitTiltX) - z * Math.sin(orbitTiltX);
        let z1 = y * Math.sin(orbitTiltX) + z * Math.cos(orbitTiltX);

        let x1 = x * Math.cos(orbitTiltZ) - y1 * Math.sin(orbitTiltZ);
        let y2 = x * Math.sin(orbitTiltZ) + y1 * Math.cos(orbitTiltZ);

        orbitPoints.push(x1, y2, z1);
    }

    const orbitGeometry = new THREE.BufferGeometry();
    orbitGeometry.setAttribute('position', new THREE.Float32BufferAttribute(orbitPoints, 3));
    const orbitMaterial = new THREE.LineBasicMaterial({ color: 0x4444ff, transparent:true, opacity:0.6 });
    const orbitLine = new THREE.Line(orbitGeometry, orbitMaterial);

    return orbitLine;
}