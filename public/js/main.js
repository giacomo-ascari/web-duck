// quack quack

function getViewportSize() {
    const vw = Math.min(document.documentElement.clientWidth || 0, window.innerWidth || 0) -20;
    const vh = Math.min(document.documentElement.clientHeight || 0, window.innerHeight || 0) -20;
    return {width: vw, height: vh};
}

function windowResized() {
    let r = getViewportSize();
    resizeCanvas(r.width, r.height);
}

// calibrate click handler
function calibrate() {
    console.log("calibrating...");
    if (window.pitch !== undefined) {
        window.basePitch = window.pitch;
    }
    if (window.yaw !== undefined) {
        window.baseYaw = window.yaw;
    }
    if (window.roll !== undefined) {
        window.baseRoll = window.roll;
    }
}

// mirror toggle click handler
function mirrorToggle() {
    let video = document.getElementById("webcam");
    let canvas = document.getElementById("webcamCanvas");
    let button = document.getElementById("mirrorButton");
    if (video.style.display !== "none") {
        video.style.display = "none";
        canvas.style.display = "none";
        button.innerText = "Show mirror";
    } else {
        video.style.display = "block";
        canvas.style.display = "block";
        button.innerText = "Hide mirror";
    }
}

// preload assets, called by p5.js
let duck, duckTexture, quacks = [];
let font;
function preload() {
    duck = loadModel('assets/duck_factor_100.0.obj');
    duckTexture = loadImage('assets/texture284.png');
    font = loadFont("assets/Monaco.ttf");
}

// setup called by p5.js
function setup() {
    let r = getViewportSize();
    createCanvas(r.width, r.height, WEBGL);
    angleMode(DEGREES);
    colorMode(HSL);
    textFont(font);
    textAlign(CENTER, CENTER);
    noStroke();
    frameRate(30);
    setInterval(() => {
        // read mediaPipe output
        if (window.mediapipeResults) {
            processResults(window.mediapipeResults);
        }
    }, 20 /*ms*/);
    document.getElementById("calibrateButton").addEventListener("click", calibrate);
    document.getElementById("mirrorButton").addEventListener("click", mirrorToggle);
}

let idlePitchAccel = (Math.random() - 0.5) * 5, idlePitch = 0;
let idleYawAccel = (Math.random() - 0.5) * 5, idleYaw = 0;
let idleRollAccel = (Math.random() - 0.5) * 5, idleRoll = 0;

// draw called by p5.js
function draw() {
    // background and lights
    background(0);
    // orbitControl();
    ambientLight(50, 40, 20);
    pointLight(255, 255, 255, 0, -100, 400);

    // draw duck
    push();

    texture(duckTexture);
    rotateZ(-180);

    if (!window.webcamRunning) {
        rotateX(idlePitch += idlePitchAccel)
        rotateY(idleYaw += idleYawAccel)
        rotateZ(idleRoll += idleRollAccel)
    }

    // apply head rotations only if available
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

    // position duck a little
    translate(0, 0, -100);

    // big duck
    scale(450);
    model(duck);

    pop();

    // write the quacks
    for (let i = 0; i < quacks.length; i++) {
        push();
        rotateZ(quacks[i].tilt)
        translate(0,0,200);
        textSize(quacks[i].size)
        fill(quacks[i].color.h, quacks[i].color.s, quacks[i].color.l)
        text(quacks[i].text, quacks[i].x, quacks[i].y)
        pop();
        quacks[i].ttl -= 1;
        if (quacks[i].ttl <= 0) {
            quacks.splice(i, 1);
            i--;
        }
    }
}