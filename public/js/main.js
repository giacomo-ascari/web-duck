// quack quack

let duck, duckTexture;

function getViewportSize() {
    const vw = Math.min(document.documentElement.clientWidth || 0, window.innerWidth || 0) -20;
    const vh = Math.min(document.documentElement.clientHeight || 0, window.innerHeight || 0) -20;
    return {width: vw, height: vh};
}

function windowResized() {
    let r = getViewportSize();
    resizeCanvas(r.width, r.height);
}

function preload() {
    duck = loadModel('assets/duck_factor_100.0.obj');
    duckTexture = loadImage('assets/texture284.png');
}

function setup() {
    let r = getViewportSize();
    createCanvas(r.width, r.height, WEBGL);
    angleMode(DEGREES);
    noStroke();
    frameRate(30);

    setInterval(() => {
        // read mediaPipe output
        if (window.mediapipeResults) {
            processResults(window.mediapipeResults);
        }
    }, 20);

    document.getElementById("calibrateButton").addEventListener("click", calibrate);
}
  
function draw() {

    background(0);
    orbitControl();
    ambientLight(50, 40, 20);
    pointLight(255, 255, 255, 0, -100, 400);

    push();

    texture(duckTexture);
    translate(0, 0, -100);
    rotateZ(-180);

    if (window.pitch !== undefined) {
        rotateX(window.pitch);
        if (window.basePitch !== undefined) {
            rotateX(-window.basePitch);
        }
    }
    if (window.yaw !== undefined) {
        rotateY(window.yaw +90);
        if (window.baseYaw !== undefined) {
            rotateY(-window.baseYaw - 90);
        }
    }
    if (window.roll !== undefined) {
        rotateZ(-window.roll);
        if (window.baseRoll !== undefined) {
            rotateZ(window.baseRoll);
        }
    }

    scale(400);
    model(duck);

    pop();
}