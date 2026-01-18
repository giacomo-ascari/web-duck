let index = 0;

function processResults(mediapipeResults) {
    while (mediapipeResults.length > index) {
        //console.log(mediapipeResults[index]);
        process(mediapipeResults[index])
        index++;
    }
}

let selectRightSide = [109, 103, 63, 50, 127, 58, 208, 131];
let selectLeftSide = [338, 332, 293, 280, 356, 288, 428, 360];
let selectMid = [10, 151, 9, 8, 6, 5, 4, 1, 200, 199, 175];

class lpf {
    constructor(alpha) {
        this.alpha = alpha;
        this.s = 0;
        this.initialized = false;
    }

    filter(value) {
        let result;
        if (this.initialized) {
            result = this.alpha * value + (1 - this.alpha) * this.s;
        } else {
            result = value;
            this.initialized = true;
        }
        this.s = result;
        return result;
    }
}

let pitchLPF = new lpf(0.3);
let yawLPF = new lpf(0.3);
let rollLPF = new lpf(0.3);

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

function process(result) {

    if (result.faceLandmarks && result.faceLandmarks.length > 0) {

        let temp = [];
        for (let i = 0; i < selectRightSide.length; i++) {
            let rPoint = result.faceLandmarks[0][selectRightSide[i]];
            let lPoint = result.faceLandmarks[0][selectLeftSide[i]];
            let diff = vecSub(rPoint, lPoint);
            let mag = Math.sqrt(diff.x * diff.x + diff.y * diff.y + diff.z * diff.z);
            diff = vecDiv(diff, mag);
            temp.push(diff);
        }

        let avg = {x:0, y:0, z:0};
        for (let i = 0; i < temp.length; i++) {
            avg = vecAdd(avg, temp[i]);
        }
        avg = vecDiv(avg, temp.length);

        let roll = Math.asin(-avg.y) * (180 / Math.PI);
        let yaw = Math.atan2(avg.x, -avg.z) * (180 / Math.PI);

        window.roll = rollLPF.filter(roll);
        window.yaw = yawLPF.filter(yaw);

        temp = []
        for (let i = 1; i < selectMid.length; i++) {
            let fPoint = result.faceLandmarks[0][selectMid[i-1]];
            let sPoint = result.faceLandmarks[0][selectMid[i]];
            let diff = vecSub(fPoint, sPoint);
            let mag = Math.sqrt(diff.x * diff.x + diff.y * diff.y + diff.z * diff.z);
            diff = vecDiv(diff, mag);
            temp.push(diff);
        }

        avg = {x:0, y:0, z:0};
        for (let i = 0; i < temp.length; i++) {
            avg = vecAdd(avg, temp[i]);
        }
        avg = vecDiv(avg, temp.length);

        let pitch = Math.asin(-avg.z) * (180 / Math.PI);

        console.log(avg, pitch);

        window.pitch = pitchLPF.filter(pitch);
    }
}

function vecAdd(a, b) {
    return {x: a.x + b.x,
            y: a.y + b.y,
            z: a.z + b.z};
}

function vecSub(a, b) {
    return {x: a.x - b.x,
            y: a.y - b.y,
            z: a.z - b.z};
}

function vecDiv(v, s) {
    return {x: v.x / s,
            y: v.y / s,
            z: v.z / s};
}

