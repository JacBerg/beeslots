import { Machine } from "./machine.js";
import { Particles } from "./particles.js";

console.log("Bee slots!!!");

/**
 * @type HTMLCanvasElement
 */

const canvas = document.getElementById("slotsCanvas");

/**
 * @type CanvasRenderingContext2D
 */
const context = canvas.getContext("2d");

let lastTime = null;
let width = 0;
let height = 0;
let joyfulBeeImage = new Image();
joyfulBeeImage.src = "assets/JoyfulBee.png";

const machine = new Machine();
const particles = new Particles();

function onFrame(time) {
    lastTime ??= time;
    const deltaTime = (time - lastTime) / 1000;
    lastTime = time;
    time /= 1000;

    machine.update(deltaTime, particles, joyfulBeeImage, width);
    particles.update(deltaTime, height);

    context.save();

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.scale(window.devicePixelRatio, window.devicePixelRatio);

    // context.fillStyle = "black";
    // context.font = "40px Arial";
    // context.textAlign = "center";
    // context.textBaseline = "middle";
    // context.fillText(
    //     "Bee Slots!!!!",
    //     width / 2 + 100 * Math.sin(time * 2),
    //     height / 2 + 100 * Math.cos(time * 4),
    // );

    // context.drawImage(
    //     joyfulBeeImage,
    //     width / 2 + 100 * Math.cos(time * 2),
    //     height / 2 + 100 * Math.sin(time * 4),
    // );

    machine.draw(context, 0, 0, width, height);
    particles.draw(context);

    context.restore();
    requestAnimationFrame(onFrame);
}

const Tier = {
    Low: 1, 
    Medium: 2, 
    High: 3, 
    Top: 4,
};

function rollCell() {
    let rand = Math.floor(Math.random() * 100) + 1;
    let symbolTier;

    if (rand <= 50) {
        symbolTier = Tier.Low;
    }
    if (rand > 50 && rand <= 85) {
        symbolTier  = Tier.Medium;
    }
    if (rand > 85 && rand <= 95) {
        symbolTier  = Tier.High;
    }
    if (rand > 95 && rand <= 100) {
        symbolTier  = Tier.Top;
    }

    return symbolTier;
}

function spin() {
    let spinResult = [];

    for (let i = 0; i < 49; i++) {
        spinResult.push(rollCell());
    }

    return spinResult;
}

const gridHeight = 7;
const gridWidth = 7;

class Cell { 
    constructor(x, y, group, tier) {
        this.x = x;
        this.y = y;
        this.group = group;
        this.tier = tier;
    }
}

function findClusters(grid) {
    clusterGrid = []
    totalGroups = []

    for (let y = 0; y < gridHeight; y++) {
        for (let x = 0; x < gridWidth; x++) {
            let index = x + y * gridWidth;
            let tier = grid[index];
            clusterGrid.push(new Cell(x, y, null, tier));
        }
    }

    for (let y = 0; y < gridHeight; y++) {
        for (let x = 0; x < gridWidth; x++) {
            let index = x + y * gridWidth;
            let currentTier = clusterGrid[index].tier;

            dirs = [{ x: -1, y: 0}, {x: 1, y: 0}, {x: 0, y: -1}, {x: 0, y: 1}]

            for (const dir of dirs) { 
                neighborX = x + dir.x
                neighborY = y + dir.y

                if (neighborX >= 0 && neighborX < gridWidth && 
                    neighborY >= 0 && neighborY < gridHeight) {

                let newIndex = neighborX + neighborY * gridWidth;
                
                if (currentTier === clusterGrid[newIndex].tier && clusterGrid[newIndex].group) {
                        clusterGrid[index].group = clusterGrid[newIndex].group;
                        clusterGrid[index].group.combo += 1;
                        break;
                    }
                }
            }
            
            if (!clusterGrid[index].group)
            {
                let newGroup = { combo: 1, tier: currentTier };
                clusterGrid[index].group = newGroup;
                totalGroups.push(newGroup);
            }
        }
    }
    return totalGroups;
}

let threshold = 5
function evalGroups(totalGroups, bet) {
    let totalPayout = 0
    for (let group of totalGroups) {
        if (group.combo >= threshold) {
            switch (group.tier) {
                case 1: // Low
                    multiplier = (0.1 * group.combo) - (0.1 * (threshold - 1));
                    break;
                case 2: // Med
                    multiplier = (1   * group.combo) - (1 * (threshold - 1));
                    break;
                case 3: // High
                    multiplier = (4   * group.combo) - (4 * (threshold - 1));
                    break;
                case 4: // Top
                    multiplier = (9   * group.combo) - (9 * (threshold - 1));
                    break;
            }
        }
        let payout = multiplier * bet;
        totalPayout += payout
    }
    return totalPayout
}

function onResize() {
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;
}

window.addEventListener("resize", () => onResize);
window.addEventListener("click", () => {
    if (!machine.isSpinDone()) {
        machine.isRushing = true;
    } else {
        machine.nextResult(spin());
    }
});

onResize();
requestAnimationFrame(onFrame);
