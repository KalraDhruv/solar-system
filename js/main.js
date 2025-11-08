// Hierarchy :
//  Scene: Global container for all objects.
//  Sun: Center of the system.
//  Planets: Positioned relative to the origin. 
//  Rings: Child of their respective planet meshes.

import * as THREE from "https://cdn.skypack.dev/three@0.129.0";
import { OrbitControls } from "https://cdn.skypack.dev/three@0.129.0/examples/jsm/controls/OrbitControls.js";

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

let scene, camera, renderer, controls, skybox;

// Planet meshes
let star_sun,
    planet_earth,
    planet_mercury,
    planet_venus,
    planet_mars,
    planet_jupiter,
    planet_saturn,
    planet_uranus,
    planet_neptune;

// Hypothetical Orbit radii taken as circular not ellipse
const mercury_orbit_radius = 50;
const venus_orbit_radius = 60;
const earth_orbit_radius = 70;
const mars_orbit_radius = 80;
const jupiter_orbit_radius = 100;
const saturn_orbit_radius = 120;
const uranus_orbit_radius = 140;
const neptune_orbit_radius = 160;

// Revolution speeds
const mercury_revolution_speed = 2;
const venus_revolution_speed = 1.5;
const earth_revolution_speed = 1;
const mars_revolution_speed = 0.8;
const jupiter_revolution_speed = 0.7;
const saturn_revolution_speed = 0.6;
const uranus_revolution_speed = 0.5;
const neptune_revolution_speed = 0.4;


// Returns array of materials for 6-sided skybox
function createMatrixArray() {
    const skyboxImagepaths = [
        "../img/skybox/space_ft.png", // front
        "../img/skybox/space_bk.png", // back
        "../img/skybox/space_up.png", // up 
        "../img/skybox/space_dn.png", // down
        "../img/skybox/space_rt.png", // right 
        "../img/skybox/space_lf.png", // left
    ];

    return skyboxImagepaths.map((image) => {
        const texture = new THREE.TextureLoader().load(image);
        return new THREE.MeshBasicMaterial({ map: texture, side: THREE.BackSide });
    });
}

// Adds skybox cube to scene
function setSkyBox() {
    const materialArray = createMatrixArray();
    const skyboxGeo = new THREE.BoxGeometry(1000, 1000, 1000);
    skybox = new THREE.Mesh(skyboxGeo, materialArray);
    scene.add(skybox); // Hierarchy: Skybox is part of Scene 
}

// Creates orbit rings for planets
function createRing(outerRadius) {
    const innerRadius = outerRadius - 0.1;
    const geometry = new THREE.RingGeometry(innerRadius, outerRadius, 200);
    const material = new THREE.MeshBasicMaterial({
        color: "grey",
        side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(geometry, material);
    ring.rotation.x = Math.PI / 2;
    scene.add(ring); // Hierarchy: Orbit Ring is part of Scene 
}

// Loads sphere planet with texture as passed from the images
function loadPlanetTexture(
    texture,
    radius,
    widthSegments,
    heightSegments,
    meshType
) {
    const geometry = new THREE.SphereGeometry(
        radius,
        widthSegments,
        heightSegments
    );
    const planetTexture = new THREE.TextureLoader().load(texture);
    const material = meshType === "basic"
      ? new THREE.MeshBasicMaterial({ map: planetTexture })
      : new THREE.MeshStandardMaterial({ map: planetTexture });

    return new THREE.Mesh(geometry, material);
}

function addPlanetRing(planet, innerRadius, outerRadius) {
    const geometry = new THREE.RingGeometry(innerRadius, outerRadius, 200);
    const material = new THREE.MeshBasicMaterial({
        color: "grey",
        side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(geometry, material);
    ring.rotation.x = Math.PI / 2;
    planet.add(ring); // Hierarchy: Ring is a part of Planet 
}

function addStars(count) {
    const starGeometry = new THREE.BufferGeometry();
    const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.5 });
    const starPositions = [];

    for (let i = 0; i < count; i++) {
        starPositions.push(
            (Math.random() - 0.5) * 2000,
            (Math.random() - 0.5) * 2000,
            (Math.random() - 0.5) * 2000
        );
    }

    starGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(starPositions, 3)
    );
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars); // Hierarchy: Scene <-- Background Stars
}


// Initial angles for planets to avoid them all starting in a straight line
const planetInitialAngles = {
    mercury: 0,
    venus: Math.PI / 4,
    earth: Math.PI / 2,
    mars: (3 * Math.PI) / 4,
    jupiter: Math.PI,
    saturn: (5 * Math.PI) / 4,
    uranus: (3 * Math.PI) / 2,
    neptune: (7 * Math.PI) / 4,
};

// --- Initialization ---

// Initializes scene, camera, planets, and controls
function init() {
    scene = new THREE.Scene(); // Root of the hierarchy
    camera = new THREE.PerspectiveCamera(
        85,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    setSkyBox();

    // Load planets (meshes added directly to the Scene for orbit calculation)
    star_sun = loadPlanetTexture("../img/sun_hd.jpg", 20, 100, 100, "basic");
    planet_earth = loadPlanetTexture("../img/earth_hd.jpg",4,100,100);
    planet_mercury = loadPlanetTexture("../img/mercury_hd.jpg",2,100,100);
    planet_venus = loadPlanetTexture("../img/venus_hd.jpg",3,100,100);
    planet_mars = loadPlanetTexture("../img/mars_hd.jpg",3.5,100,100);
    planet_jupiter = loadPlanetTexture("../img/jupiter_hd.jpg",10,100,100);
    planet_saturn = loadPlanetTexture("../img/saturn_hd.jpg",8,100,100);
    planet_uranus = loadPlanetTexture("../img/uranus_hd.jpg",6,100,100);
    planet_neptune = loadPlanetTexture("../img/neptune_hd.jpg",5,100,100);

    // Rings are children of their respective planets, demonstrating hierarchy
    addPlanetRing(planet_saturn, 9, 12); // Hierarchy: Ring is part of planet_saturn 
    addPlanetRing(planet_jupiter, 14, 14.2); // Hierarchy: Ring is part of planet_jupiter 

    // Add planets to scene (All planets lie on the same level of hierarchy with respect to each other)
    scene.add(
        star_sun,
        planet_earth,
        planet_mercury,
        planet_venus,
        planet_mars,
        planet_jupiter,
        planet_saturn,
        planet_uranus,
        planet_neptune
    );

    const sunLight = new THREE.PointLight(0xffffff, 1, 0);
    sunLight.position.copy(star_sun.position);
    scene.add(sunLight); // Hierarchy: Light is a child of Scene 

    // Orbit rings
    [
        mercury_orbit_radius,
        venus_orbit_radius,
        earth_orbit_radius,
        mars_orbit_radius,
        jupiter_orbit_radius,
        saturn_orbit_radius,
        uranus_orbit_radius,
        neptune_orbit_radius,
    ].forEach(createRing);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    renderer.domElement.style.cssText = "display: block; position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;";

    controls = new OrbitControls(camera, renderer.domElement);
    controls.minDistance = 12;
    controls.maxDistance = 1000;

    camera.position.z = 100;
    planet_earth.position.x = star_sun.position.x + earth_orbit_radius;
}


// Positions planets in circular orbits
function planetRevolver(time, speed, planet, orbitRadius, initialAngle = 0) {
    const angle = time * 0.001 * speed + initialAngle;
    // Orbit is calculated from the Sun's location 
    planet.position.x = star_sun.position.x + orbitRadius * Math.cos(angle);
    planet.position.z = star_sun.position.z + orbitRadius * Math.sin(angle);
}

function animate(time) {
    requestAnimationFrame(animate);

    const effectiveTime = time;

    // Planet's Axis Rotation
    const rotationSpeed = 0.005;
    [
        star_sun,
        planet_earth,
        planet_mercury,
        planet_venus,
        planet_mars,
        planet_jupiter,
        planet_saturn,
        planet_uranus,
        planet_neptune,
    ].forEach((planet) => {
        planet.rotation.y += rotationSpeed;
    });


    // Revolution Animation 
    planetRevolver(
        effectiveTime,
        mercury_revolution_speed,
        planet_mercury,
        mercury_orbit_radius,
        planetInitialAngles.mercury
    );
    planetRevolver(
        effectiveTime,
        venus_revolution_speed,
        planet_venus,
        venus_orbit_radius,
        planetInitialAngles.venus
    );
    planetRevolver(
        effectiveTime,
        earth_revolution_speed,
        planet_earth,
        earth_orbit_radius,
        planetInitialAngles.earth
    );
    planetRevolver(
        effectiveTime,
        mars_revolution_speed,
        planet_mars,
        mars_orbit_radius,
        planetInitialAngles.mars
    );
    planetRevolver(
        effectiveTime,
        jupiter_revolution_speed,
        planet_jupiter,
        jupiter_orbit_radius,
        planetInitialAngles.jupiter
    );
    planetRevolver(
        effectiveTime,
        saturn_revolution_speed,
        planet_saturn,
        saturn_orbit_radius,
        planetInitialAngles.saturn
    );
    planetRevolver(
        effectiveTime,
        uranus_revolution_speed,
        planet_uranus,
        uranus_orbit_radius,
        planetInitialAngles.uranus
    );
    planetRevolver(
        effectiveTime,
        neptune_revolution_speed,
        planet_neptune,
        neptune_orbit_radius,
        planetInitialAngles.neptune
    );

    controls.update();
    renderer.render(scene, camera);
}

// resizing
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener("resize", onWindowResize);

init();
addStars(2000);
animate(0);
