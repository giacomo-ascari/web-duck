let audioCtx;
let buffer;

async function playQuack() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (!buffer) {
        const response = await fetch('assets/quack_sound.wav');
        const arrayBuffer = await response.arrayBuffer();
        buffer = await audioCtx.decodeAudioData(arrayBuffer);
    }

    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(audioCtx.destination);
    source.start(0);
}

function makeRandomQuack() {
    const text = ["quack", "Quack", "QUACK", "quack!", "QUACK!!1!!", "quACK", "Quack quack", "honk", "quack"]
    return {
        ttl: 16 /*frames*/,
        text: text[Math.floor(Math.random() * text.length)],
        color: {h: Math.floor(Math.random() * 360), s: 85, l: 70},
        tilt: Math.floor((Math.random() - 0.5) * 2 * 30),
        size: Math.floor(Math.random() * 15 + 10),
        x: Math.floor((Math.random() - 0.5) * 2 * 150),
        y: -Math.floor(Math.random() * 200)
    }
}

function mousePressed() {
    let r = getViewportSize();
    let dx = r.width / 2 - mouseX;
    let dy = r.height / 2 - mouseY;
    let dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 200) {
        quacks.push(makeRandomQuack())
        playQuack();
    }
}