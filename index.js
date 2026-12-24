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

const machine = new Machine();
const particles = new Particles();

function onFrame(time) {
    lastTime ??= time;
    const deltaTime = (time - lastTime) / 1000;
    lastTime = time;
    time /= 1000;

    machine.update(deltaTime, particles, width);
    particles.update(deltaTime, height);

    context.save();

    context.fillStyle = "goldenrod";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.scale(window.devicePixelRatio, window.devicePixelRatio);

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
    } else if (rand <= 70) {
        symbolTier = Tier.Medium;
    } else if (rand <= 90) {
        symbolTier = Tier.High;
    } else {
        symbolTier = Tier.Top;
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

function findClusterFrom(clusterGrid, x, y) {
    let index = x + y * gridWidth;
    let currentTier = clusterGrid[index].tier;

    const dirs = [
        { x: -1, y: 0 },
        { x: 1, y: 0 },
        { x: 0, y: -1 },
        { x: 0, y: 1 },
    ];

    for (const dir of dirs) {
        const neighborX = x + dir.x;
        const neighborY = y + dir.y;

        if (
            neighborX >= 0 &&
            neighborX < gridWidth &&
            neighborY >= 0 &&
            neighborY < gridHeight
        ) {
            let newIndex = neighborX + neighborY * gridWidth;

            if (
                currentTier === clusterGrid[newIndex].tier &&
                !clusterGrid[newIndex].group
            ) {
                const group = clusterGrid[index].group;
                clusterGrid[newIndex].group = group;
                group.combo += 1;
                group.tiles.push({ x: neighborX, y: neighborY });

                findClusterFrom(clusterGrid, neighborX, neighborY);
            }
        }
    }
}

function findClusters(grid) {
    const clusterGrid = [];
    const totalGroups = [];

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

            if (clusterGrid[index].group) {
                continue;
            }

            let currentTier = clusterGrid[index].tier;
            let newGroup = { combo: 1, tier: currentTier, tiles: [{ x, y }] };
            clusterGrid[index].group = newGroup;
            totalGroups.push(newGroup);

            findClusterFrom(clusterGrid, x, y);
        }
    }
    return totalGroups;
}

let threshold = 5;
function evalGroups(totalGroups, bet, highlightedTiles) {
    let totalPayout = 0;
    for (let group of totalGroups) {
        let multiplier = 0;

        if (group.combo >= threshold) {
            let tierFactor = [0.05, 1, 4, 9][group.tier - 1];
            multiplier = multiplier =
                tierFactor * group.combo - tierFactor * (threshold - 1);
            highlightedTiles.push(...group.tiles);
        }

        let payout = multiplier * bet;
        totalPayout += payout;
    }
    return Math.ceil(totalPayout);
}

function onResize() {
    width = canvas.offsetWidth;
    height = canvas.offsetHeight;

    canvas.width = width * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;
}

new ResizeObserver(() => onResize);

function spinOrRush() {
    if (!machine.isSpinDone()) {
        machine.isRushing = true;
    } else {
        machine.highlightedTiles = [];

        const currentBet = machine.currentBet();
        const spinResult = spin();
        const clusters = findClusters(spinResult);
        const payout = evalGroups(
            clusters,
            currentBet,
            machine.highlightedTiles,
        );

        machine.nextResult(spinResult, currentBet, payout);
    }
}

canvas.addEventListener("click", () => {
    if (machine.money <= 0 && this.isSpinDone()) {
        machine = new Machine();
        return;
    }

    spinOrRush();
});

document.getElementById("buttonBet50").addEventListener("click", () => {
    machine.bet = 50;
});

document.getElementById("buttonBet100").addEventListener("click", () => {
    machine.bet = 100;
});

document.getElementById("buttonBet250").addEventListener("click", () => {
    machine.bet = 250;
});

document.getElementById("buttonBet1000").addEventListener("click", () => {
    machine.bet = 1000;
});

document.getElementById("buttonSpin").addEventListener("click", () => {
    spinOrRush();
});

onResize();
requestAnimationFrame(onFrame);
