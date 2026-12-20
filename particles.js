const minBurstSize = 5;
const maxBurstSize = 20;

const minVelocityY = 500;
const maxVelocityY = 2000;

const minVelocityX = -200;
const maxVelocityX = 200;

const gravity = 100;

export class Particles {
    particles = [];

    spawn(image, width) {
        const burstSize = Math.floor(
            Math.random() * (maxBurstSize - minBurstSize) + minBurstSize,
        );

        for (let i = 0; i < burstSize; i++) {
            this.particles.push({
                image,
                x: Math.random() * width,
                y: -image.height / 2,
                velocityX:
                    Math.random() * (maxVelocityX - minVelocityX) +
                    minVelocityX,
                velocityY:
                    Math.random() * (maxVelocityY - minVelocityY) +
                    minVelocityY,
            });
        }
    }

    update(deltaTime, height) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];

            particle.velocityY += gravity * deltaTime;
            particle.x += particle.velocityX * deltaTime;
            particle.y += particle.velocityY * deltaTime;

            if (particle.y - particle.image.height / 2 > height) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw(context) {
        for (const particle of this.particles) {
            context.drawImage(
                particle.image,
                particle.x - particle.image.width / 2,
                particle.y - particle.image.height / 2,
            );
        }
    }
}
