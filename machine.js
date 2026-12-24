const BoardWidth = 7;
const BoardHeight = 7;

export const Tier = {
    Low: 1,
    Medium: 2,
    High: 3,
    Top: 4,
};

const TierColors = {
    [Tier.Low]: "lightgray",
    [Tier.Medium]: "lightblue",
    [Tier.High]: "lightyellow",
    [Tier.Top]: "yellow",
};

function ImageFromSrc(src) {
    const image = new Image();
    image.src = src;
    return image;
}

const TierImages = {
    [Tier.Low]: ImageFromSrc("assets/LumpOfCoal.png"),
    [Tier.Medium]: ImageFromSrc("assets/ChristmasTree.png"),
    [Tier.High]: ImageFromSrc("assets/Beeckson.png"),
    [Tier.Top]: ImageFromSrc("assets/JoyfulBee.png"),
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
    money = 300;
    visualMoney = 0;
    bet = 50;

    nextPayout = 0;
    previousBet = 0;
    highlightedTiles = [];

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

    nextResult(spinResult, bet, payout) {
        this.money -= bet;
        this.previousBet = bet;
        this.nextPayout = payout;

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

    update(deltaTime, particles, width) {
        this.visualMoney =
            (this.money - this.visualMoney) * deltaTime * VisualMoneySpeed +
            this.visualMoney;

        if (this.isSpinDone()) {
            return;
        }

        const previousProgress = this.progress;
        this.progress += deltaTime * (this.isRushing ? RushSpeed : 1);

        const isAlmostDone = previousProgress < 1 && this.progress >= 1;

        if (isAlmostDone) {
            this.money += this.nextPayout;

            if (this.nextPayout > this.previousBet) {
                particles.spawn(TierImages[Tier.Top], width);
            }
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

    currentBet() {
        return Math.min(this.bet, this.money);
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

                const visualX = x + tileX * tileWidth;
                const visualY = y + (tileY - columnY) * tileHeight;

                context.fillStyle = color;
                context.fillRect(visualX, visualY, tileWidth, tileHeight);

                const image = TierImages[tier];

                context.drawImage(
                    image,
                    visualX,
                    visualY,
                    tileWidth,
                    tileHeight,
                );
            }
        }

        if (this.isSpinDone()) {
            context.strokeStyle = "DarkMagenta";
            context.lineWidth = 5;

            for (const tile of this.highlightedTiles) {
                context.strokeRect(
                    x + tile.x * tileWidth,
                    y + tile.y * tileHeight,
                    tileWidth,
                    tileHeight,
                );
            }
        }

        Machine.drawOutlinedText(
            context,
            `$${Math.ceil(this.visualMoney)}`,
            TextPadding,
            TextPadding,
            40,
        );
        Machine.drawOutlinedText(
            context,
            `Bet: ${this.currentBet()}`,
            TextPadding,
            40 + TextPadding,
            40,
        );

        if (this.money <= 0 && this.isSpinDone()) {
            Machine.drawOutlinedText(
                context,
                `You lose!`,
                width / 2,
                height / 2,
                40,
            );
        }
    }

    static drawOutlinedText(context, text, x, y, size, isCentered = false) {
        context.strokeStyle = "white";
        context.lineWidth = 4;

        context.fillStyle = "black";
        context.font = `${size}px sans-serif`;

        if (isCentered) {
            context.textAlign = "center";
            context.textBaseline = "middle";
        } else {
            context.textAlign = "left";
            context.textBaseline = "top";
        }

        context.strokeText(text, x, y);
        context.fillText(text, x, y);
    }
}
