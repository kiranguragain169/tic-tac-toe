const board = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusDisplay = document.getElementById('status');
const restartBtn = document.getElementById('restartBtn');
const landingPage = document.getElementById('landingPage');
const gameContainer = document.getElementById('gameContainer');
const singlePlayerBtn = document.getElementById('singlePlayerBtn');
const multiPlayerBtn = document.getElementById('multiPlayerBtn');
const homeBtn = document.getElementById('homeBtn');

let currentPlayer = 'X';
let gameState = ["", "", "", "", "", "", "", "", ""];
let gameActive = true;
let gameMode = 'PvP';

const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// --------------------------
// NAVIGATION
// --------------------------
const startGame = (mode) => {
    gameMode = mode;
    landingPage.classList.add('hidden');
    gameContainer.classList.remove('hidden');
    handleRestartGame();

    // Trigger Board Drawing Animation
    const grid = document.querySelector('.board-grid');
    grid.classList.remove('draw-grid');
    void grid.offsetWidth; // Trigger reflow
    grid.classList.add('draw-grid');
};

const goHome = () => {
    landingPage.classList.remove('hidden');
    gameContainer.classList.add('hidden');
    handleRestartGame();
};

singlePlayerBtn.addEventListener('click', () => startGame('PvC'));
multiPlayerBtn.addEventListener('click', () => startGame('PvP'));
homeBtn.addEventListener('click', goHome);

// --------------------------
// GAME LOGIC
// --------------------------
const handleCellPlayed = (clickedCell, index) => {
    gameState[index] = currentPlayer;
    clickedCell.classList.add(currentPlayer.toLowerCase());
};

const handlePlayerChange = () => {
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    statusDisplay.innerText = `Player ${currentPlayer}'s Turn`;

    if (gameMode === 'PvC' && currentPlayer === 'O') {
        setTimeout(makeComputerMove, 600); // Slightly longer delay for "thinking" feel
    }
};

const handleResultValidation = () => {
    let roundWon = false;
    let winLine = [];

    for (let cond of winningConditions) {
        const [a, b, c] = cond;
        if (gameState[a] && gameState[a] === gameState[b] && gameState[b] === gameState[c]) {
            roundWon = true;
            winLine = cond;
            break;
        }
    }

    if (roundWon) {
        statusDisplay.innerText = `Player ${currentPlayer} Wins!`;
        gameActive = false;

        // Win Effects
        board.classList.add('shake');
        winLine.forEach(i => {
            cells[i].classList.add('pop');
            cells[i].classList.add('win'); // Keep win class for logic if needed
        });

        // Draw Strike Line
        drawStrikeLine(winLine);

        // Confetti
        createParticles(20);

        // Lose Effects for Loser (All other cells slump)
        cells.forEach((cell, i) => {
            if (!winLine.includes(i) && cell.classList.contains(currentPlayer === 'X' ? 'o' : 'x')) {
                cell.classList.add('slump');
            }
        });

        return;
    }

    if (!gameState.includes("")) {
        statusDisplay.innerText = "Draw!";
        gameActive = false;
        board.classList.add('shake');
        cells.forEach(cell => cell.classList.add('pop')); // Pulse all on draw
        return;
    }

    handlePlayerChange();
};

const drawStrikeLine = (winLine) => {
    // Simple logic to draw a line over the winning cells
    // For now, we can just use the CSS 'win' class or add a specific line element
    // Since we are using SVG grid, we could add an SVG line, but CSS ::after on board might be easier
    // or just relying on the 'pop' effect which is quite strong.
    // Let's stick to the 'pop' and 'shake' for now as they are very "sketchy".
};

const createParticles = (count) => {
    const container = document.getElementById('particles');
    const rect = board.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.classList.add('particle');
        if (Math.random() > 0.5) p.classList.add('star');

        const size = Math.random() * 10 + 5;
        p.style.width = `${size}px`;
        p.style.height = `${size}px`;

        const x = centerX;
        const y = centerY;
        p.style.left = `${x}px`;
        p.style.top = `${y}px`;

        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 150 + 50;
        const tx = Math.cos(angle) * velocity;
        const ty = Math.sin(angle) * velocity;
        const rot = Math.random() * 360;

        p.animate([
            { transform: `translate(0, 0) rotate(0deg)`, opacity: 1 },
            { transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg)`, opacity: 0 }
        ], {
            duration: 1000 + Math.random() * 500,
            easing: 'cubic-bezier(0, .9, .57, 1)',
        }).onfinish = () => p.remove();

        container.appendChild(p);
    }
};

const handleCellClick = (event) => {
    const cell = event.target;
    const index = parseInt(cell.getAttribute('data-index'));

    if (gameState[index] !== "" || !gameActive) return;
    if (gameMode === 'PvC' && currentPlayer === 'O') return;

    handleCellPlayed(cell, index);
    handleResultValidation();
};

const handleRestartGame = () => {
    gameActive = true;
    currentPlayer = 'X';
    gameState = ["", "", "", "", "", "", "", "", ""];

    statusDisplay.innerText = "Player X's Turn";
    board.classList.remove('shake');

    // Remove effects
    cells.forEach(cell => {
        cell.classList.remove('x', 'o', 'win', 'pop', 'slump');
    });

    // Re-trigger board draw
    const grid = document.querySelector('.board-grid');
    if (grid) {
        grid.classList.remove('draw-grid');
        void grid.offsetWidth;
        grid.classList.add('draw-grid');
    }
};

// --------------------------
// AI LOGIC
// --------------------------
const makeComputerMove = () => {
    if (!gameActive) return;

    let move = findBestMove('O');  // Try to win

    if (move === -1) move = findBestMove('X'); // Block

    if (move === -1 && gameState[4] === "") move = 4; // Center

    if (move === -1) {
        const available = gameState.map((v, i) => v === "" ? i : null).filter(v => v !== null);
        move = available[Math.floor(Math.random() * available.length)];
    }

    const cell = document.querySelector(`.cell[data-index="${move}"]`);
    handleCellPlayed(cell, move);
    handleResultValidation();
};

const findBestMove = (player) => {
    for (let [a, b, c] of winningConditions) {
        const line = [gameState[a], gameState[b], gameState[c]];
        if (line.filter(v => v === player).length === 2 && line.includes("")) {
            if (gameState[a] === "") return a;
            if (gameState[b] === "") return b;
            if (gameState[c] === "") return c;
        }
    }
    return -1;
};

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
restartBtn.addEventListener('click', handleRestartGame);
