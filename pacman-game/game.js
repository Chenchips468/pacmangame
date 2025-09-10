// Game canvas and context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game elements
const tileSize = 16;
const rows = 31;
const cols = 28;

// Game state
let score = 0;
let lives = 3;
let gameOver = false;
let gameWon = false;

// Pacman properties
const pacman = {
    x: 14 * tileSize + tileSize/2,
    y: 23 * tileSize + tileSize/2,
    radius: tileSize / 2,
    speed: tileSize,  // Move one full tile at a time
    direction: 'right',
    nextDirection: 'right',
    angle: 0.2,
    mouthOpen: true,
    mouthAngle: 0.2,
    mouthSpeed: 0.06,
    moving: false,  // Flag to control movement timing
    moveTimer: 0,   // Timer for movement delay
    moveDelay: 15   // Frames to wait between moves
};

// Ghost properties
const ghosts = [
    { x: 14 * tileSize + tileSize/2, y: 11 * tileSize + tileSize/2, color: 'red', direction: 'up', speed: tileSize, isReleased: true, isExiting: false, isHidden: false, moveTimer: 0, moveDelay: 20 },
    { x: 12 * tileSize + tileSize/2, y: 14 * tileSize + tileSize/2, color: 'pink', direction: 'left', speed: tileSize, isReleased: false, isExiting: false, isHidden: false, moveTimer: 0, moveDelay: 20 },
    { x: 14 * tileSize + tileSize/2, y: 14 * tileSize + tileSize/2, color: 'cyan', direction: 'up', speed: tileSize, isReleased: false, isExiting: false, isHidden: false, moveTimer: 0, moveDelay: 20 },
    { x: 16 * tileSize + tileSize/2, y: 14 * tileSize + tileSize/2, color: 'orange', direction: 'right', speed: tileSize, isReleased: false, isExiting: false, isHidden: false, moveTimer: 0, moveDelay: 20 }
];

// Timer for releasing ghosts
let ghostReleaseTimer = 0;
const ghostReleaseInterval = 120; // Release a new ghost every 120 frames

// Initialize food dots
let dots = [];
const initDots = () => {
    dots = [];
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            // Skip walls and ghost house
            if (maze[row][col] === 1 || 
                (row >= 10 && row <= 16 && col >= 11 && col <= 16)) {
                continue;
            }
            dots.push({ x: col * tileSize + tileSize / 2, y: row * tileSize + tileSize / 2, eaten: false, radius: 2 });
        }
    }
};

// Maze layout (1 = wall, 0 = path)
const maze = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 1],
    [1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1],
    [1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
];

// Check collision with walls
function checkWallCollision(x, y) {
    const col = Math.floor(x / tileSize);
    const row = Math.floor(y / tileSize);
    
    // Check if out of bounds
    if (row < 0 || row >= rows || col < 0 || col >= cols) {
        return true;
    }
    
    // Check if hitting a wall
    return maze[row][col] === 1;
}

// Check if an entity can move in the given direction
function canMove(direction, x, y, isGhost = false) {
    const padding = 2; // Padding to prevent getting stuck in walls
    
    // If it's a released ghost, prevent entering ghost house area
    if (isGhost) {
        let nextX = x;
        let nextY = y;
        
        // Calculate next position based on direction
        switch (direction) {
            case 'up':
                nextY = y - padding;
                break;
            case 'down':
                nextY = y + tileSize + padding - 1;
                break;
            case 'left':
                nextX = x - padding;
                break;
            case 'right':
                nextX = x + tileSize + padding - 1;
                break;
        }
        
        // Check both current and next positions for ghost house area
        const nextRow = Math.floor(nextY / tileSize);
        const nextCol = Math.floor(nextX / tileSize);
        const currentRow = Math.floor(y / tileSize);
        const currentCol = Math.floor(x / tileSize);
        
        const isNextInGhostHouse = (nextRow >= 13 && nextRow <= 15) && (nextCol >= 11 && nextCol <= 16);
        const isCurrentInGhostHouse = (currentRow >= 13 && currentRow <= 15) && (currentCol >= 11 && currentCol <= 16);
        
        // Only block movement if trying to enter ghost house from outside
        if (isNextInGhostHouse && !isCurrentInGhostHouse) {
            return false;
        }
    }
    
    switch (direction) {
        case 'up':
            return !checkWallCollision(x, y - padding) &&
                   !checkWallCollision(x + tileSize - 1, y - padding);
        case 'down':
            return !checkWallCollision(x, y + tileSize + padding - 1) &&
                   !checkWallCollision(x + tileSize - 1, y + tileSize + padding - 1);
        case 'left':
            return !checkWallCollision(x - padding, y) &&
                   !checkWallCollision(x - padding, y + tileSize - 1);
        case 'right':
            return !checkWallCollision(x + tileSize + padding - 1, y) &&
                   !checkWallCollision(x + tileSize + padding - 1, y + tileSize - 1);
        default:
            return false;
    }
}

// Move Pacman
function movePacman() {
    // Only move after delay
    if (pacman.moveTimer > 0) {
        pacman.moveTimer--;
        return;
    }

    // Get current grid position
    const col = Math.floor(pacman.x / tileSize);
    const row = Math.floor(pacman.y / tileSize);
    
    // Try to change direction if requested
    if (pacman.nextDirection !== pacman.direction) {
        let nextRow = row;
        let nextCol = col;
        
        switch (pacman.nextDirection) {
            case 'up': nextRow--; break;
            case 'down': nextRow++; break;
            case 'left': nextCol--; break;
            case 'right': nextCol++; break;
        }
        
        if (!maze[nextRow][nextCol]) {
            pacman.direction = pacman.nextDirection;
        }
    }
    
    // Move in current direction if possible
    let nextRow = row;
    let nextCol = col;
    
    switch (pacman.direction) {
        case 'up': nextRow--; break;
        case 'down': nextRow++; break;
        case 'left': nextCol--; break;
        case 'right': nextCol++; break;
    }
    
    if (!maze[nextRow][nextCol]) {
        // Move to next tile center
        pacman.x = nextCol * tileSize + tileSize/2;
        pacman.y = nextRow * tileSize + tileSize/2;
        
        // Handle wrap-around
        if (pacman.x < -tileSize/2) pacman.x = canvas.width + tileSize/2;
        if (pacman.x > canvas.width + tileSize/2) pacman.x = -tileSize/2;
        
        // Reset move timer
        pacman.moveTimer = pacman.moveDelay;
    }
    
    // Animate mouth
    if (pacman.mouthOpen) {
        pacman.mouthAngle += pacman.mouthSpeed;
        if (pacman.mouthAngle > 0.4) {
            pacman.mouthOpen = false;
        }
    } else {
        pacman.mouthAngle -= pacman.mouthSpeed;
        if (pacman.mouthAngle < 0.05) {
            pacman.mouthOpen = true;
        }
    }
}

// Get next grid position in a direction
function getNextGridPosition(x, y, direction) {
    const col = Math.floor(x / tileSize);
    const row = Math.floor(y / tileSize);
    
    switch (direction) {
        case 'up':
            return { x: col * tileSize + tileSize/2, y: (row - 1) * tileSize + tileSize/2 };
        case 'down':
            return { x: col * tileSize + tileSize/2, y: (row + 1) * tileSize + tileSize/2 };
        case 'left':
            return { x: (col - 1) * tileSize + tileSize/2, y: row * tileSize + tileSize/2 };
        case 'right':
            return { x: (col + 1) * tileSize + tileSize/2, y: row * tileSize + tileSize/2 };
    }
}

// Get available directions at a position
function getAvailableDirections(x, y) {
    const col = Math.floor(x / tileSize);
    const row = Math.floor(y / tileSize);
    
    const directions = [];
    
    // Check each direction
    if (!maze[row - 1][col]) directions.push('up');
    if (!maze[row + 1][col]) directions.push('down');
    if (!maze[row][col - 1]) directions.push('left');
    if (!maze[row][col + 1]) directions.push('right');
    
    return directions;
}

// Handle ghost movement when exiting the ghost house
function handleGhostHouseExit(ghost) {
    const exitX = 14 * tileSize;
    const exitY = 11 * tileSize;
    
    // Move to center X position
    if (Math.abs(ghost.x - exitX) > ghost.speed) {
        if (ghost.x < exitX) {
            ghost.x += ghost.speed;
        } else {
            ghost.x -= ghost.speed;
        }
        return;
    }
    
    // Once centered, move up to exit
    if (ghost.y > exitY) {
        ghost.x = exitX; // Ensure perfect horizontal alignment
        ghost.y -= ghost.speed;
    } else {
        // Stop at exit position
        ghost.x = exitX;
        ghost.y = exitY;
        ghost.isReleased = true;
        ghost.direction = 'left'; // Initial direction
    }
}

// Move a ghost
function moveGhost(ghost) {
    // Skip if ghost is hidden
    if (ghost.isHidden) {
        return;
    }

    // Only move after delay
    if (ghost.moveTimer > 0) {
        ghost.moveTimer--;
        return;
    }

    // Handle ghost house exit movement if not released
    if (!ghost.isReleased) {
        handleGhostHouseExit(ghost);
        return;
    }

    // Get current grid position
    const col = Math.floor(ghost.x / tileSize);
    const row = Math.floor(ghost.y / tileSize);
    
    // Check if ghost is in the passage (row 14)
    const isInPassage = row === 14 && (col === 0 || col === cols - 1);
    
    // Get available directions excluding reversal
    const availableDirections = [];
    const oppositeDir = getOppositeDirection(ghost.direction);
    
    // If in passage, continue in same direction for wrap-around
    if (isInPassage) {
        availableDirections.push(ghost.direction);
    } else {
        // Check each direction except opposite
        ['up', 'down', 'left', 'right'].forEach(dir => {
            if (dir !== oppositeDir) {
                let nextRow = row;
                let nextCol = col;
                
                switch (dir) {
                    case 'up': nextRow--; break;
                    case 'down': nextRow++; break;
                    case 'left': nextCol--; break;
                    case 'right': nextCol++; break;
                }
                
                // Handle passage wrap-around
                if (nextCol < 0) nextCol = cols - 1;
                if (nextCol >= cols) nextCol = 0;
                
                if (!maze[nextRow][nextCol]) {
                    availableDirections.push(dir);
                }
            }
        });
        
        // Only mark as hidden if not in passage and truly no directions available
        if (availableDirections.length === 0) {
            ghost.isHidden = true;
            return;
        }
    }
    
    // Choose random direction from available options
    ghost.direction = availableDirections[Math.floor(Math.random() * availableDirections.length)];
    
    // Move to next tile in chosen direction
    let nextRow = row;
    let nextCol = col;
    
    switch (ghost.direction) {
        case 'up': nextRow--; break;
        case 'down': nextRow++; break;
        case 'left': nextCol--; break;
        case 'right': nextCol++; break;
    }
    
    // Move to next tile center
    ghost.x = nextCol * tileSize + tileSize/2;
    ghost.y = nextRow * tileSize + tileSize/2;
    
    // Improved wrap-around handling
    // Handle portal wrap-around
    if (row === 14) {  // Only handle wrap-around in the passage row
        if (ghost.x <= -tileSize/2) {
            ghost.y = 14 * tileSize + tileSize/2;  // Ensure correct y-position before wrap
            ghost.x = canvas.width - tileSize/2;   // Adjust to match right side entry point
        }
        if (ghost.x >= canvas.width + tileSize/2) {
            ghost.y = 14 * tileSize + tileSize/2;  // Ensure correct y-position before wrap
            ghost.x = -tileSize/2;
        }
    }
    
    // Reset move timer
    ghost.moveTimer = ghost.moveDelay;
}

// Helper function to get opposite direction
function getOppositeDirection(direction) {
    const opposites = {
        'up': 'down',
        'down': 'up',
        'left': 'right',
        'right': 'left'
    };
    return opposites[direction];
}

// Check if Pacman collided with a ghost
function checkGhostCollision() {
    for (const ghost of ghosts) {
        const dx = pacman.x + pacman.radius - (ghost.x + pacman.radius);
        const dy = pacman.y + pacman.radius - (ghost.y + pacman.radius);
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < pacman.radius * 2) {
            return true;
        }
    }
    return false;
}

// Check if Pacman ate a dot
function checkDotCollision() {
    for (let i = 0; i < dots.length; i++) {
        if (!dots[i].eaten) {
            const dx = Math.abs(pacman.x - dots[i].x);
            const dy = Math.abs(pacman.y - dots[i].y);
            
            // Use a more forgiving box collision for better gameplay feel
            if (dx < pacman.radius && dy < pacman.radius) {
                dots[i].eaten = true;
                score += 10;
                document.getElementById('score').textContent = score;
                
                // Check if all dots are eaten
                if (dots.filter(dot => !dot.eaten).length === 0) {
                    gameWon = true;
                }
                
                return;
            }
        }
    }
}

// Draw the maze with grid
function drawMaze() {
    // Draw grid
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 0.5;
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            ctx.strokeRect(col * tileSize, row * tileSize, tileSize, tileSize);
            if (maze[row][col] === 1) {
                ctx.fillStyle = '#1919A6'; // Blue walls
                ctx.fillRect(col * tileSize, row * tileSize, tileSize, tileSize);
            }
        }
    }
}

// Draw the dots
function drawDots() {
    ctx.fillStyle = '#FFFF00'; // Yellow dots
    for (const dot of dots) {
        if (!dot.eaten) {
            ctx.beginPath();
            ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// Draw Pacman
function drawPacman() {
    ctx.fillStyle = '#FFFF00'; // Yellow Pacman
    ctx.beginPath();
    
    let startAngle, endAngle;
    
    switch (pacman.direction) {
        case 'right':
            startAngle = pacman.mouthAngle;
            endAngle = 2 * Math.PI - pacman.mouthAngle;
            break;
        case 'left':
            startAngle = Math.PI + pacman.mouthAngle;
            endAngle = Math.PI - pacman.mouthAngle;
            break;
        case 'up':
            startAngle = 1.5 * Math.PI + pacman.mouthAngle;
            endAngle = 1.5 * Math.PI - pacman.mouthAngle;
            break;
        case 'down':
            startAngle = 0.5 * Math.PI + pacman.mouthAngle;
            endAngle = 0.5 * Math.PI - pacman.mouthAngle;
            break;
    }
    
    ctx.arc(pacman.x, pacman.y, pacman.radius, startAngle, endAngle);
    ctx.lineTo(pacman.x, pacman.y);
    ctx.fill();
}

// Draw a ghost
function drawGhost(ghost) {
    // Don't draw hidden ghosts
    if (ghost.isHidden) {
        return;
    }
    ctx.fillStyle = ghost.color;
    
    // Ghost body
    ctx.beginPath();
    ctx.arc(ghost.x, ghost.y - 2, pacman.radius, Math.PI, 0, false);
    ctx.lineTo(ghost.x + pacman.radius, ghost.y + pacman.radius);
    
    // Create the "wavy" bottom
    const steps = 3;
    const stepSize = tileSize / steps;
    
    for (let i = steps; i > 0; i--) {
        ctx.lineTo(ghost.x + pacman.radius - stepSize * (steps - i + 0.5), ghost.y + pacman.radius + (i % 2 === 0 ? -3 : 3));
    }
    
    ctx.lineTo(ghost.x - pacman.radius, ghost.y + pacman.radius);
    ctx.lineTo(ghost.x - pacman.radius, ghost.y);
    ctx.fill();
    
    // Ghost eyes
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(ghost.x - 3, ghost.y - 2, 3, 0, Math.PI * 2);
    ctx.arc(ghost.x + 3, ghost.y - 2, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Ghost pupils
    ctx.fillStyle = 'black';
    
    // Determine pupil position based on direction
    let pupilOffsetX = 0;
    let pupilOffsetY = 0;
    
    switch (ghost.direction) {
        case 'left':
            pupilOffsetX = -1;
            break;
        case 'right':
            pupilOffsetX = 1;
            break;
        case 'up':
            pupilOffsetY = -1;
            break;
        case 'down':
            pupilOffsetY = 1;
            break;
    }
    
    ctx.beginPath();
    ctx.arc(ghost.x - 3 + pupilOffsetX, ghost.y - 2 + pupilOffsetY, 1.5, 0, Math.PI * 2);
    ctx.arc(ghost.x + 3 + pupilOffsetX, ghost.y - 2 + pupilOffsetY, 1.5, 0, Math.PI * 2);
    ctx.fill();
}

// Draw game over screen
function drawGameOver() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#FFFF00';
    ctx.font = '36px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);
    
    ctx.font = '24px Arial';
    ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
    
    ctx.font = '18px Arial';
    ctx.fillText('Press SPACE to restart', canvas.width / 2, canvas.height / 2 + 60);
}

// Draw game won screen
function drawGameWon() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#FFFF00';
    ctx.font = '36px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('YOU WIN!', canvas.width / 2, canvas.height / 2 - 20);
    
    ctx.font = '24px Arial';
    ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
    
    ctx.font = '18px Arial';
    ctx.fillText('Press SPACE to restart', canvas.width / 2, canvas.height / 2 + 60);
}

// Reset the game
function resetGame() {
    score = 0;
    lives = 3;
    gameOver = false;
    gameWon = false;
    
    // Reset Pacman
    pacman.x = 14 * tileSize;
    pacman.y = 23 * tileSize;
    pacman.direction = 'right';
    pacman.nextDirection = 'right';
    
    // Reset ghosts
    ghosts[0].x = 14 * tileSize;
    ghosts[0].y = 11 * tileSize;
    ghosts[0].direction = 'up';
    ghosts[0].isReleased = true;
    ghosts[0].isExiting = false;
    ghosts[0].isHidden = false;
    
    ghosts[1].x = 12 * tileSize;
    ghosts[1].y = 14 * tileSize;
    ghosts[1].direction = 'left';
    ghosts[1].isReleased = false;
    ghosts[1].isExiting = false;
    ghosts[1].isHidden = false;
    
    ghosts[2].x = 14 * tileSize;
    ghosts[2].y = 14 * tileSize;
    ghosts[2].direction = 'up';
    ghosts[2].isReleased = false;
    ghosts[2].isExiting = false;
    ghosts[2].isHidden = false;
    
    ghosts[3].x = 16 * tileSize;
    ghosts[3].y = 14 * tileSize;
    ghosts[3].direction = 'right';
    ghosts[3].isReleased = false;
    ghosts[3].isExiting = false;
    ghosts[3].isHidden = false;
    
    // Reset ghost release timer
    ghostReleaseTimer = 0;
    
    // Reset dots
    initDots();
    
    // Update UI
    document.getElementById('score').textContent = score;
    document.getElementById('lives').textContent = lives;
}

// Game loop
function gameLoop() {
    // Clear the canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (!gameOver && !gameWon) {
        // Update positions
        movePacman();
        
        // Release ghosts over time
        if (ghostReleaseTimer % ghostReleaseInterval === 0) {
            const nextGhost = ghosts.find(g => !g.isReleased && !g.isExiting);
            if (nextGhost) {
                nextGhost.isExiting = true;
            }
        }
        ghostReleaseTimer++;
        
        // Move ghosts
        ghosts.forEach(moveGhost);
        
        // Check collisions
        checkDotCollision();
        
        if (checkGhostCollision()) {
            lives--;
            document.getElementById('lives').textContent = lives;
            
            if (lives <= 0) {
                gameOver = true;
            } else {
                // Reset positions
                pacman.x = 14 * tileSize;
                pacman.y = 23 * tileSize;
                pacman.direction = 'right';
                pacman.nextDirection = 'right';
                
                ghosts.forEach((ghost, index) => {
                    // Reset ghost positions and states
                    if (index === 0) {
                        // Red ghost starts outside
                        ghost.x = 14 * tileSize;
                        ghost.y = 11 * tileSize;
                        ghost.isReleased = true;
                    } else {
                        // Other ghosts start in ghost house
                        ghost.x = (12 + index * 2) * tileSize;
                        ghost.y = 14 * tileSize;
                        ghost.isReleased = false;
                    }
                    ghost.isExiting = false;
                });
                
                // Reset ghost release timer
                ghostReleaseTimer = 0;
            }
        }
        
        // Draw everything
        drawMaze();
        drawDots();
        drawPacman();
        ghosts.forEach(drawGhost);
    } else if (gameOver) {
        drawGameOver();
    } else if (gameWon) {
        drawGameWon();
    }
    
    // Continue the game loop
    requestAnimationFrame(gameLoop);
}

// Handle keyboard input
document.addEventListener('keydown', (event) => {
    // Prevent default scrolling behavior for arrow keys
    if (event.key.startsWith('Arrow')) {
        event.preventDefault();
    }
    if (gameOver || gameWon) {
        if (event.code === 'Space') {
            event.preventDefault();
            resetGame();
        }
        return;
    }
    
    switch (event.key) {
        case 'ArrowUp':
            pacman.nextDirection = 'up';
            break;
        case 'ArrowDown':
            pacman.nextDirection = 'down';
            break;
        case 'ArrowLeft':
            pacman.nextDirection = 'left';
            break;
        case 'ArrowRight':
            pacman.nextDirection = 'right';
            break;
    }
});

// Handle touch controls
// Prevent touch scrolling on buttons
const buttons = ['up-btn', 'down-btn', 'left-btn', 'right-btn'];
buttons.forEach(id => {
    const btn = document.getElementById(id);
    btn.addEventListener('touchstart', (e) => e.preventDefault());
    btn.addEventListener('touchmove', (e) => e.preventDefault());
    btn.addEventListener('touchend', (e) => e.preventDefault());
});

document.getElementById('up-btn').addEventListener('click', (e) => {
    e.preventDefault();
    pacman.nextDirection = 'up';
});
document.getElementById('down-btn').addEventListener('click', (e) => {
    e.preventDefault();
    pacman.nextDirection = 'down';
});
document.getElementById('left-btn').addEventListener('click', (e) => {
    e.preventDefault();
    pacman.nextDirection = 'left';
});
document.getElementById('right-btn').addEventListener('click', (e) => {
    e.preventDefault();
    pacman.nextDirection = 'right';
});

// Start the game
initDots();
gameLoop();
