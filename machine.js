const BoardWidth = 7;
const BoardHeight = 7;

export const Tier = {
    Low: 1,
    Medium: 2,
    High: 3,
    Top: 4,
};

const TierColors = {
    [Tier.Low]: "gray",
    [Tier.Medium]: "blue",
    [Tier.High]: "yellow",
    [Tier.Top]: "red",
};

export function rollCell() {
    let rand = Math.floor(Math.random() * 100) + 1;
    let symbolTier;

    if (rand <= 50) {
        symbolTier = Tier.Low;
    }
    if (rand > 50 && rand <= 85) {
        symbolTier = Tier.Medium;
    }
    if (rand > 85 && rand <= 95) {
        symbolTier = Tier.High;
    }
    if (rand > 95 && rand <= 100) {
        symbolTier = Tier.Top;
    }

    return symbolTier;
}

function easeInOutQuad(x) {
    return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

const FillerHeight = 30;
const ColumnBias = 0.05;
const MaxProgress = 1 + ColumnBias * BoardWidth;
const RushSpeed = 3;
const TextPadding = 16;
const VisualMoneySpeed = 2;

export class Machine {
    progress = MaxProgress;
    isRushing = false;
    money = 0;
    visualMoney = 0;

    constructor() {
        this.board = new Array(BoardWidth * BoardHeight);

        for (let y = 0; y < BoardHeight; y++) {
            for (let x = 0; x < BoardWidth; x++) {
                this.board[x + y * BoardWidth] = rollCell();
            }
        }
    }

    isSpinDone() {
        return this.progress >= MaxProgress;
    }

    nextResult(spinResult) {
        if (!this.isSpinDone()) {
            this.endSpin();
        }

        this.progress = 0;

        for (let i = 0; i < FillerHeight * BoardWidth; i++) {
            this.board.push(rollCell());
        }

        this.board.push(...spinResult);
    }

    currentRowCount() {
        return this.board.length / BoardWidth;
    }

    update(deltaTime, particles, image, width) {
        this.visualMoney = (this.money - this.visualMoney)
            * deltaTime * VisualMoneySpeed + this.visualMoney;

        if (this.isSpinDone()) {
            return;
        }

        const previousProgress = this.progress;
        this.progress += deltaTime * (this.isRushing ? RushSpeed : 1);

        const isAlmostDone = previousProgress < 1 && this.progress >= 1;

        if (isAlmostDone) {
            particles.spawn(image, width);
            this.money += 50;
        }

        if (this.isSpinDone()) {
            this.endSpin();
        }
    }

    getColumnY(x) {
        const progress = Math.min(
            Math.max(this.progress - x * ColumnBias, 0),
            1,
        );

        return easeInOutQuad(progress) * (this.currentRowCount() - BoardHeight);
    }

    endSpin() {
        this.progress = MaxProgress;
        this.isRushing = false;

        const rowCountToRemove = this.currentRowCount() - BoardHeight;
        this.board.splice(0, rowCountToRemove * BoardWidth);
    }

    draw(context, x, y, width, height) {
        const size = Math.min(width, height);
        x += (width - size) / 2;
        y += (height - size) / 2;

        const tileWidth = size / BoardWidth;
        const tileHeight = size / BoardHeight;

        for (let tileX = 0; tileX < BoardWidth; tileX++) {
            const columnY = this.getColumnY(tileX);
            const minBoardY = Math.max(Math.floor(columnY), 0);
            const maxBoardY = Math.min(
                Math.ceil(columnY + BoardHeight),
                this.currentRowCount(),
            );

            for (let tileY = minBoardY; tileY < maxBoardY; tileY++) {
                const tier = this.board[tileX + tileY * BoardWidth];
                const color = TierColors[tier];

                context.fillStyle = color;
                context.fillRect(
                    x + tileX * tileWidth,
                    y + (tileY - columnY) * tileHeight,
                    tileWidth,
                    tileHeight,
                );
            }
        }

        function drawOutlinedText(text, size) {
            context.strokeStyle = "white";
            context.lineWidth = 4;

            context.fillStyle = "black";
            context.font = `${size}px sans-serif`;
            context.textAlign = "left";
            context.textBaseline = "top";

            context.strokeText(
                text,
                TextPadding,
                TextPadding,
            );

            context.fillText(
                text,
                TextPadding,
                TextPadding,
            );
        }

        drawOutlinedText(`$${Math.ceil(this.visualMoney)}`, 40);
    }
}
