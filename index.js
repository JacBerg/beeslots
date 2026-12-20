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

const particles = new Particles();

function onFrame(time) {
    lastTime ??= time;
    const deltaTime = (time - lastTime) / 1000;
    lastTime = time;
    time /= 1000;

    particles.update(deltaTime, height);

    context.save();

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.scale(window.devicePixelRatio, window.devicePixelRatio);

    context.fillStyle = "black";
    context.font = "40px Arial";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(
        "Bee Slots!!!!",
        width / 2 + 100 * Math.sin(time * 2),
        height / 2 + 100 * Math.cos(time * 4),
    );

    context.drawImage(
        joyfulBeeImage,
        width / 2 + 100 * Math.cos(time * 2),
        height / 2 + 100 * Math.sin(time * 4),
    );

    particles.draw(context);

    context.restore();
    requestAnimationFrame(onFrame);
}

function onResize() {
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;
}

window.addEventListener("resize", () => onResize);
window.addEventListener("click", () => {
    particles.spawn(joyfulBeeImage, width);
});

onResize();
requestAnimationFrame(onFrame);
