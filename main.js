// ----------------------------------BASE FOR FIRST SCENE------------------------------------------------
import * as THREE from 'https://unpkg.com/three@0.161.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.161.0/examples/jsm/controls/OrbitControls.js?module';
import { CSS2DRenderer } from 'https://unpkg.com/three@0.161.0/examples/jsm/renderers/CSS2DRenderer.js?module';
import { createStars } from './stars.js';
import { createEarth } from './earth.js';
import { createOrbitLine } from './orbit.js';
import { addOrbitIndicators } from './orbitIndicators.js';
import { addSceneTextCard } from './tropicaltext.js';
import { createSatellite, updateSatelliteAndClocks, removeSatellite, hideSatelliteElements, showSatelliteElements } from './satellite.js';
import { addSatelliteDifferenceCard } from './ustext.js';
import { addTimeZoneDifferenceCard } from './timezonetext.js';
import { createMathElements, createMissionOverScreen } from './mathElements.js';

// Constants
const a = 8.2 * 30;
const b = 8 * 30;
const c = -10;

// Variables
let initialEarthPos;
let initialSunPos;
let initialCameraPos;
let initialEarthScale;
let initialSunScale;
let initialStarOpacity;
let initialOrbitOpacity;
let satellite;
let zoomedIn = false;
let mathElements;
let missionOverScreen;
let finalZoomStarted = false;
let blackOverlay = null;
let blackOverlayMaterial = null;

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(808080);

// Camera
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 10000);
camera.position.set(0, 100, 20);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.physicallyCorrectLights = true;
document.body.appendChild(renderer.domElement);

// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 100;
controls.maxDistance = 1000;

// Lighting
const ambientLight = new THREE.AmbientLight(0xfff8e7, 0.3);
scene.add(ambientLight);

const sunLight = new THREE.PointLight(0xffffff, 70000, 0, 2);
sunLight.position.set(0, 0, 0);
scene.add(sunLight);

// Textures
const loader = new THREE.TextureLoader();

// Sun
const sunTexture = loader.load('https://upload.wikimedia.org/wikipedia/commons/a/a4/Solarsystemscope_texture_8k_sun.jpg');
const sun = new THREE.Mesh(
    new THREE.SphereGeometry(40, 64, 64),
    new THREE.MeshStandardMaterial({
        map: sunTexture,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: sunTexture,
        emissiveIntensity: 2
    })
);
scene.add(sun);
sunLight.position.copy(sun.position);

// Stars
const starsMesh = createStars();
scene.add(starsMesh);

// Elliptical Orbit
const orbitTiltX = 0.2;
const orbitTiltZ = -0.1;
const orbitLine = createOrbitLine(a, b, c, orbitTiltX, orbitTiltZ);
scene.add(orbitLine);

// Earth
const earthOrbit = new THREE.Object3D();
scene.add(earthOrbit);

let earth = createEarth(loader);
earthOrbit.add(earth);

// CSS2DRenderer
const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0px';
labelRenderer.domElement.style.pointerEvents = 'none';
document.body.appendChild(labelRenderer.domElement);

// Clock
const clock = new THREE.Clock();

// UI
const updateIndicators = addOrbitIndicators(scene, earth, sun, clock, renderer, camera, a, b, c, 0);
const sceneTextUpdate = addSceneTextCard(scene, camera, clock, orbitLine);

// Satellite card
const satelliteCard = addSatelliteDifferenceCard(earth, camera, clock);
const satelliteCardUpdate = satelliteCard.update;
const hideSatelliteCard = satelliteCard.hideCard;
const showSatelliteCard = satelliteCard.showCard;
const removeSatelliteCard = satelliteCard.removeCard;

// New Earth texture
const newEarthTexture = loader.load('https://upload.wikimedia.org/wikipedia/commons/8/88/World_Time_Zones_Map.png');

// Black overlay functions
function createBlackOverlay() {
    const geometry = new THREE.PlaneGeometry(2, 2);
    blackOverlayMaterial = new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide
    });
    blackOverlay = new THREE.Mesh(geometry, blackOverlayMaterial);
    blackOverlay.renderOrder = 999;
    camera.add(blackOverlay);
}

function updateBlackOverlayOpacity(opacity) {
    if (blackOverlayMaterial) {
        blackOverlayMaterial.opacity = Math.max(0, Math.min(1, opacity));
    }
}

function removeBlackOverlay() {
    if (blackOverlay && camera) {
        camera.remove(blackOverlay);
        if (blackOverlayMaterial) {
            blackOverlayMaterial.dispose();
        }
        blackOverlay = null;
        blackOverlayMaterial = null;
    }
}

// Format date function
function formatDate(dateArray) {
    if (!dateArray || dateArray.length < 7) return 'Not specified';
    const [y, m, d, h, mi, s, ss] = dateArray;
    let unit = 'ms';
    if (dateArray[7] === 1000) unit = 'ms';
    else if (dateArray[7] === 1000000) unit = 'μs';
    else if (dateArray[7] === 1000000000) unit = 'ns';

    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')} ${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}:${String(s).padStart(2, '0')}.${ss}${unit}`;
}

function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    const theta = elapsed * 0.2;

    // Earth rotation & orbit
    if (elapsed <= 50) {
        earth.rotation.y += 0.01;

        let x = a * Math.cos(theta) - c;
        let z = b * Math.sin(theta);
        let y = 0.5 * Math.sin(theta);

        let y1 = y * Math.cos(orbitTiltX) - z * Math.sin(orbitTiltX);
        let z1 = y * Math.sin(orbitTiltX) + z * Math.cos(orbitTiltX);

        let x1 = x * Math.cos(orbitTiltZ) - y1 * Math.sin(orbitTiltZ);
        let y2 = x * Math.sin(orbitTiltZ) + y1 * Math.cos(orbitTiltZ);

        earth.position.set(x1, y2, z1);
    }

    // Phase 1: 0–20s
    if (elapsed <= 20) {
        controls.enabled = true;
        controls.enableRotate = true;
        controls.enableZoom = true;
        controls.enablePan = false;
        controls.minDistance = 100;
        controls.maxDistance = 1000;
        controls.update();

        if (satellite) hideSatelliteElements();
        hideSatelliteCard();
    }

    // Phase 2: 20–40s
    if (elapsed > 20 && elapsed <= 40) {
        if (!satellite) {
            satellite = createSatellite(earth);
            showSatelliteElements();
        } else {
            showSatelliteElements();
        }

        updateSatelliteAndClocks(elapsed);

        controls.enabled = true;
        controls.enableRotate = true;
        controls.enableZoom = true;
        controls.enablePan = true;
        controls.minDistance = 20;
        controls.maxDistance = 100;

        const desiredDistance = 100;
        const camDir = camera.position.clone().sub(earth.position).normalize();
        const targetPos = earth.position.clone().add(camDir.multiplyScalar(desiredDistance));
        camera.position.lerp(targetPos, 0.05);

        controls.target.copy(earth.position);
        controls.update();

        showSatelliteCard();
    }

    // Phase 3: 40–50s
    if (elapsed > 40 && elapsed <= 50) {
        if (!zoomedIn) {
            zoomedIn = true;

            if (satellite) {
                removeSatellite();
                satellite = null;
            }

            removeSatelliteCard();

            earthOrbit.remove(earth);
            earth.geometry.dispose();
            earth.material.dispose();

            earth = new THREE.Mesh(
                new THREE.SphereGeometry(10, 64, 64),
                new THREE.MeshStandardMaterial({ map: newEarthTexture, roughness: 1 })
            );

            const axisLength = 20;
            const axisGeometry = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(0, -axisLength, 0),
                new THREE.Vector3(0, axisLength, 0)
            ]);
            const axisMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 });
            const axisLine = new THREE.Line(axisGeometry, axisMaterial);
            earth.add(axisLine);

            earth.rotation.z = 0.41;

            window.timezonecard = addTimeZoneDifferenceCard(earth, camera, clock);
            window.timezonecard.showCard();

            earthOrbit.add(earth);

            controls.enabled = false;
        }

        if (window.timezonecard) window.timezonecard.update();

        const fixedOffset = new THREE.Vector3(30, 15, 30);
        const desiredPosition = earth.position.clone().add(fixedOffset);
        camera.position.lerp(desiredPosition, 0.1);
        controls.target.copy(earth.position);
        controls.update();
    }
if (elapsed > 50 && elapsed <= 70) {
    if (window.timezonecard) {
            window.timezonecard.removeCard();
            window.timezonecard = null;
        }

        if (!finalZoomStarted) {
            finalZoomStarted = true;

            initialEarthPos = earth.position.clone();
            initialSunPos = sun.position.clone();
            initialCameraPos = camera.position.clone();
            initialEarthScale = earth.scale.clone();
            initialSunScale = sun.scale.clone();

            sun.scale.set(2, 2, 2);

            initialStarOpacity = starsMesh.material.opacity;
            initialOrbitOpacity = orbitLine.material ? orbitLine.material.opacity : 1;

            createBlackOverlay();
        }

        const progress = Math.min(1, (elapsed - 50) / 20);

        if (progress < 0.5) {
            const subProgress = progress / 0.5;
            const eased = 1 - Math.pow(1 - subProgress, 2);

            const startDistance = 100;
            const endDistance = 5000;
            const distance = startDistance + (endDistance - startDistance) * eased;

            const angle = Math.PI / 3;
            const height = distance * Math.sin(angle) * 0.5;
            const horizontal = distance * Math.cos(angle);

            camera.position.x = horizontal * Math.cos(progress * Math.PI);
            camera.position.y = height;
            camera.position.z = horizontal * Math.sin(progress * Math.PI);

            const earthShrinkFactor = Math.max(0.05, 1 - eased * 1.2);
            earth.scale.setScalar(earthShrinkFactor);

            const sunShrinkFactor = Math.max(0.15, 2 - eased * 1.8);
            sun.scale.setScalar(sunShrinkFactor);

            const fadeOut = 1 - eased;
            if (orbitLine.material) {
                orbitLine.material.opacity = fadeOut;
                orbitLine.material.transparent = true;
            }
            starsMesh.material.opacity = fadeOut;
            starsMesh.material.transparent = true;

            controls.target.lerpVectors(earth.position.clone(), new THREE.Vector3(0, 0, 0), eased);}
    
    // Between 0.5 and 0.6 - your existing math elements setup
    else if (progress < 0.6) {
        if (!mathElements) {
            earth.visible = false;
            sun.visible = false;
            orbitLine.visible = false;
            starsMesh.visible = false;

            scene.background = new THREE.Color(0x000000);

            mathElements = createMathElements();
            mathElements.visible = false;
            mathElements.scale.set(0.01, 0.01, 0.01);
            scene.add(mathElements);
        }

        // Keep the same drift animation you had
        const pauseProgress = (progress - 0.5) / 0.1;
        const driftRadius = 100 * Math.sin(pauseProgress * Math.PI);
        camera.position.x = driftRadius * Math.cos(pauseProgress * Math.PI * 2);
        camera.position.y = 400 + driftRadius * Math.sin(pauseProgress * Math.PI * 2) * 0.3;
        camera.position.z = 1200;

        controls.target.set(0, 0, 0);
        controls.update();
    } else {
            if (mathElements && !mathElements.visible) {
                mathElements.visible = true;
                mathElements.scale.set(0.1, 0.1, 0.1);
                mathElements.children.forEach((child) => {
                    if (child.isCSS2DObject) {
                        child.position.set(0, 0, 0);
                    }
                });
            }

            const subProgress = (progress - 0.6) / 0.4;

            const explosionScale = subProgress < 0.7
                ? 0.1 + subProgress * 2.5
                : 1.8 - (subProgress - 0.7) * 2;

            mathElements.scale.set(explosionScale, explosionScale, explosionScale);

            mathElements.children.forEach((child, index) => {
                if (child.isCSS2DObject) {
                    const angle = (index / mathElements.children.length) * Math.PI * 2;
                    const heightAngle = Math.acos(2 * (index / mathElements.children.length) - 1);

                    const targetRadius = 300 + Math.sin(progress * 10) * 50;
                    const currentRadius = targetRadius * Math.min(1, subProgress * 1.5);

                    const targetX = currentRadius * Math.sin(heightAngle) * Math.cos(angle);
                    const targetY = currentRadius * Math.sin(heightAngle) * Math.sin(angle) * 0.8;
                    const targetZ = currentRadius * Math.cos(heightAngle);

                    child.position.x += (targetX - child.position.x) * 0.1;
                    child.position.y += (targetY - child.position.y) * 0.1;
                    child.position.z += (targetZ - child.position.z) * 0.1;

                    child.rotation.x += 0.02;
                    child.rotation.y += 0.03;
                    child.rotation.z += 0.01;
                }
            });

            mathElements.rotation.y += 0.01;
            mathElements.rotation.x += 0.005;

            const startPos = new THREE.Vector3(0, 400, 1200);
            const midPos = new THREE.Vector3(200, 200, 600);
            const endPos = new THREE.Vector3(0, 100, 350);

            if (subProgress < 0.4) {
                const t = subProgress / 0.4;
                camera.position.lerpVectors(startPos, midPos, Math.sin(t * Math.PI / 2));
            } else if (subProgress < 0.8) {
                const t = (subProgress - 0.4) / 0.4;
                camera.position.lerpVectors(midPos, endPos, Math.sin(t * Math.PI / 2));
            } else {
                const t = (subProgress - 0.8) / 0.2;
                camera.position.lerpVectors(endPos, new THREE.Vector3(0, 80, 300), t);
            }

            const pulseIntensity = 0.05 + 0.1 * Math.sin(progress * 20) + subProgress * 0.1;
            scene.background.setRGB(pulseIntensity * 0.5, pulseIntensity * 0.3, pulseIntensity);
        }

        controls.update();
    }

    // Phase 5: After 70s - Display Time Difference
    if (elapsed > 70) {
    removeBlackOverlay();

    if (!missionOverScreen) {
    // Get the time difference data from localStorage
    const timeDiff = localStorage.getItem('timeDifference');
    const date1Str = localStorage.getItem('date1');
    const date2Str = localStorage.getItem('date2');

    let date1 = [2024, 1, 1, 0, 0, 0, 0, 1000];
    let date2 = [2024, 12, 31, 23, 59, 59, 0, 1000];

    try {
        if (date1Str) date1 = JSON.parse(date1Str);
        if (date2Str) date2 = JSON.parse(date2Str);
    } catch (e) {
        console.error('Error parsing dates:', e);
    }

    // Clean up everything
    if (mathElements) {
        scene.remove(mathElements);
        mathElements = null;
    }

    // Hide all celestial bodies
    if (earth) earth.visible = false;
    if (orbitLine) orbitLine.visible = false;
    if (sun) sun.visible = false;
    if (starsMesh) starsMesh.visible = false;

    // Remove ALL CSS2DObjects still in scene
    scene.children
        .filter(obj => obj.isCSS2DObject)
        .forEach(obj => {
            if (obj.element) obj.element.remove();
            scene.remove(obj);
        });

    // Also clear the renderer DOM layer completely
    labelRenderer.domElement.innerHTML = '';

    // Set plain black background
    scene.background = new THREE.Color(0x000000);

    // Format the decimal number into a readable time difference
    function formatTimeDifference(decimalYears) {
        if (!decimalYears || decimalYears === '365 days 23 hours 59 minutes (mock result - timediffz module not found)') {
            return decimalYears || '365 days';
        }
        
        const years = Math.floor(decimalYears);
        const remainingYears = decimalYears - years;
        
        const daysInYear = 365.2425; // Average days per year accounting for leap years
        const totalDays = remainingYears * daysInYear;
        const days = Math.floor(totalDays);
        
        const remainingDays = totalDays - days;
        const totalHours = remainingDays * 24;
        const hours = Math.floor(totalHours);
        
        const remainingHours = totalHours - hours;
        const totalMinutes = remainingHours * 60;
        const minutes = Math.floor(totalMinutes);
        
        const remainingMinutes = totalMinutes - minutes;
        const totalSeconds = remainingMinutes * 60;
        const seconds = Math.floor(totalSeconds);
        
        let result = [];
        if (years > 0) result.push(`${years} year${years > 1 ? 's' : ''}`);
        if (days > 0) result.push(`${days} day${days > 1 ? 's' : ''}`);
        if (hours > 0) result.push(`${hours} hour${hours > 1 ? 's' : ''}`);
        if (minutes > 0) result.push(`${minutes} minute${minutes > 1 ? 's' : ''}`);
        if (seconds > 0) result.push(`${seconds} second${seconds > 1 ? 's' : ''}`);
        
        return result.join(' ') || '0 seconds';
    }

    // Display the time difference
    const diffDiv = document.createElement('div');
    diffDiv.style.position = 'fixed';
    diffDiv.style.top = '50%';
    diffDiv.style.left = '50%';
    diffDiv.style.transform = 'translate(-50%, -50%)';
    diffDiv.style.color = '#00ff88';
    diffDiv.style.fontSize = '48px';
    diffDiv.style.fontFamily = 'Arial, sans-serif';
    diffDiv.style.textAlign = 'center';
    diffDiv.style.zIndex = '2000';
    diffDiv.style.textShadow = '0 0 20px #00ff88';
    diffDiv.style.backgroundColor = 'rgba(0,0,0,0.8)';
    diffDiv.style.padding = '40px';
    diffDiv.style.borderRadius = '20px';
    diffDiv.style.border = '2px solid #00ff88';

    // Format dates for display
    function formatDisplayDate(dateArray) {
        if (!dateArray || dateArray.length < 7) return 'Invalid date';
        const [y, m, d, h, mi, s] = dateArray;
        return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')} ${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    const formattedDiff = formatTimeDifference(timeDiff);
    
    diffDiv.innerHTML = `
        <div style="font-size: 24px; margin-bottom: 20px; color: #888;">TIME DIFFERENCE</div>
        <div style="font-size: 72px; margin: 20px; color: #00ff88; line-height: 1.2;">${formattedDiff}</div>
        <div style="font-size: 18px; margin-top: 40px; color: #aaa;">
            <div>${formatDisplayDate(date1)}</div>
            <div style="margin: 10px 0;">↓</div>
            <div>${formatDisplayDate(date2)}</div>
        </div>
    `;
    document.body.appendChild(diffDiv);

    missionOverScreen = true;
}
}
    // Update UI elements
    if (elapsed <= 50) {
        updateIndicators();
        sceneTextUpdate();
    }

    if (elapsed <= 40) {
        satelliteCardUpdate();
    }

    // Render
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
}

animate();

// Resize handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    labelRenderer.setSize(window.innerWidth, window.innerHeight);
});