// Game State
const gameState = {
  players: [],
  currentPlayerIndex: 0,
  totalChances: 5,
  isSpinning: false,
  gameStarted: false,
  theme: 'dark'
};

// Trumpet sound URL (fanfare)
const TRUMPET_SOUND_URL = 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3';

// Card Categories based on score ranges
const cardCategories = [
  { min: 0, max: 0, name: "Joker", emoji: "🃏", color: "#6e6e73" },
  { min: 10, max: 20, name: "Two", emoji: "2️⃣", color: "#ff9f0a" },
  { min: 30, max: 30, name: "Three", emoji: "3️⃣", color: "#30d158" },
  { min: 40, max: 40, name: "Four", emoji: "4️⃣", color: "#64d2ff" },
  { min: 50, max: 50, name: "Five", emoji: "5️⃣", color: "#bf5af2" },
  { min: 60, max: 60, name: "Six", emoji: "6️⃣", color: "#ff375f" },
  { min: 70, max: 70, name: "Seven", emoji: "7️⃣", color: "#ffd60a" },
  { min: 80, max: 80, name: "Jack", emoji: "🎴", color: "#2997ff" },
  { min: 90, max: 90, name: "Queen", emoji: "👸", color: "#ff375f" },
  { min: 100, max: 100, name: "King", emoji: "🤴", color: "#ffd60a" }
];

// Special Ace category for bonus
const aceCategory = { name: "Ace", emoji: "🅰️", color: "#30d158" };

// Wheel segments configuration (14 segments for better distribution)
const wheelSegments = [
  { value: 100, label: "100", color: "#ffd60a", category: "King 🤴" },
  { value: 10, label: "10", color: "#ff9f0a", category: "Two 2️⃣" },
  { value: 50, label: "50", color: "#bf5af2", category: "Five 5️⃣" },
  { value: 0, label: "0", color: "#1d1d1f", category: "Joker 🃏" },
  { value: 80, label: "80", color: "#2997ff", category: "Jack 🎴" },
  { value: 30, label: "30", color: "#30d158", category: "Three 3️⃣" },
  { value: 150, label: "ACE", color: "#ff2d55", category: "Ace 🅰️", isAce: true },
  { value: 70, label: "70", color: "#ffd60a", category: "Seven 7️⃣" },
  { value: 20, label: "20", color: "#ff9f0a", category: "Two 2️⃣" },
  { value: 90, label: "90", color: "#ff375f", category: "Queen 👸" },
  { value: 40, label: "40", color: "#64d2ff", category: "Four 4️⃣" },
  { value: 60, label: "60", color: "#ff375f", category: "Six 6️⃣" },
  { value: 0, label: "0", color: "#1d1d1f", category: "Joker 🃏" },
  { value: 150, label: "ACE", color: "#ff2d55", category: "Ace 🅰️", isAce: true }
];

// Player emojis
const playerEmojis = ["🎮", "🎯", "🎲"];

// DOM Elements
let canvas, ctx;
let currentRotation = 0;

// Initialize the game
document.addEventListener('DOMContentLoaded', () => {
  initializeTheme();
  initializeSetup();
  initializeWheel();
  loadTrumpetSound();
});

// Theme Management
function initializeTheme() {
  // Check for saved theme preference
  const savedTheme = localStorage.getItem('wheelGameTheme') || 'dark';
  setTheme(savedTheme);
  
  // Theme toggle button
  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
}

function toggleTheme() {
  const newTheme = gameState.theme === 'dark' ? 'light' : 'dark';
  setTheme(newTheme);
}

function setTheme(theme) {
  gameState.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('wheelGameTheme', theme);
}

// Load trumpet sound
function loadTrumpetSound() {
  const audio = document.getElementById('trumpet-sound');
  audio.src = TRUMPET_SOUND_URL;
}

function playTrumpetSound() {
  const audio = document.getElementById('trumpet-sound');
  audio.currentTime = 0;
  audio.volume = 0.5;
  audio.play().catch(e => console.log('Audio play failed:', e));
}

function initializeSetup() {
  // Player count buttons
  document.querySelectorAll('.count-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.count-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      updatePlayerInputs(parseInt(btn.dataset.count));
    });
  });

  // Chances buttons
  document.querySelectorAll('.chance-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.chance-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      gameState.totalChances = parseInt(btn.dataset.chances);
    });
  });

  // Start game button
  document.getElementById('start-game-btn').addEventListener('click', startGame);

  // Spin button
  document.getElementById('spin-btn').addEventListener('click', spinWheel);

  // Play again button
  document.getElementById('play-again-btn').addEventListener('click', resetGame);
}

function updatePlayerInputs(count) {
  const container = document.getElementById('player-inputs');
  container.innerHTML = '';

  for (let i = 0; i < count; i++) {
    const wrapper = document.createElement('div');
    wrapper.className = 'input-wrapper';
    wrapper.innerHTML = `
      <span class="player-emoji">${playerEmojis[i]}</span>
      <input type="text" class="player-name-input" placeholder="Player ${i + 1} Name" maxlength="15">
    `;
    container.appendChild(wrapper);
  }
}

function initializeWheel() {
  canvas = document.getElementById('wheel-canvas');
  ctx = canvas.getContext('2d');
  drawWheel(0);
}

function drawWheel(rotation) {
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = Math.min(centerX, centerY) - 10;
  const segmentAngle = (2 * Math.PI) / wheelSegments.length;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  wheelSegments.forEach((segment, index) => {
    const startAngle = index * segmentAngle + rotation;
    const endAngle = startAngle + segmentAngle;

    // Draw segment
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.closePath();

    // Fill with gradient
    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    gradient.addColorStop(0, lightenColor(segment.color, 20));
    gradient.addColorStop(1, segment.color);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw text
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(startAngle + segmentAngle / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 4;
    ctx.fillText(segment.label, radius - 20, 6);
    ctx.restore();
  });

  // Draw outer ring
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 4;
  ctx.stroke();
}

function lightenColor(color, percent) {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = (num >> 8 & 0x00FF) + amt;
  const B = (num & 0x0000FF) + amt;
  return '#' + (0x1000000 + 
    (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 + 
    (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 + 
    (B < 255 ? B < 1 ? 0 : B : 255)
  ).toString(16).slice(1);
}

function startGame() {
  const inputs = document.querySelectorAll('.player-name-input');
  const players = [];

  inputs.forEach((input, index) => {
    const name = input.value.trim() || `Player ${index + 1}`;
    players.push({
      name: name,
      score: 0,
      chancesLeft: gameState.totalChances,
      emoji: playerEmojis[index]
    });
  });

  gameState.players = players;
  // Randomly select first player
  gameState.currentPlayerIndex = Math.floor(Math.random() * players.length);
  gameState.gameStarted = true;

  // Switch to game screen
  document.getElementById('setup-screen').classList.remove('active');
  document.getElementById('game-screen').classList.add('active');

  updateScoreboard();
  updateCurrentPlayer();
}

function updateScoreboard() {
  const container = document.getElementById('scoreboard-players');
  container.innerHTML = '';

  // Sort players by score for ranking
  const sortedPlayers = [...gameState.players].sort((a, b) => b.score - a.score);

  gameState.players.forEach((player, index) => {
    const rank = sortedPlayers.findIndex(p => p.name === player.name) + 1;
    const isActive = index === gameState.currentPlayerIndex;
    const isFirst = rank === 1 && player.score > 0;

    const card = document.createElement('div');
    card.className = `score-card ${isActive ? 'active' : ''} ${isFirst ? 'first-place' : ''}`;
    card.innerHTML = `
      <span class="rank">#${rank}</span>
      <div class="player-name">${player.emoji} ${player.name}</div>
      <div class="player-score">${player.score}</div>
      <div class="player-chances">${player.chancesLeft} chances left</div>
    `;
    container.appendChild(card);
  });
}

function updateCurrentPlayer() {
  const player = gameState.players[gameState.currentPlayerIndex];
  document.getElementById('current-player-name').textContent = `${player.emoji} ${player.name}`;
  document.getElementById('chances-left').textContent = `${player.chancesLeft} chances left`;
}

function spinWheel() {
  if (gameState.isSpinning) return;

  const player = gameState.players[gameState.currentPlayerIndex];
  if (player.chancesLeft <= 0) return;

  gameState.isSpinning = true;
  document.getElementById('spin-btn').disabled = true;
  document.getElementById('wheel-result').textContent = '...';

  // Random number of spins (5-8 full rotations plus random angle)
  const spins = 5 + Math.random() * 3;
  const randomAngle = Math.random() * 360;
  const totalRotation = spins * 360 + randomAngle;

  // Animate wheel
  let start = null;
  const duration = 4000 + Math.random() * 1000;
  const startRotation = currentRotation;

  function animate(timestamp) {
    if (!start) start = timestamp;
    const elapsed = timestamp - start;
    const progress = Math.min(elapsed / duration, 1);
    
    // Easing function for realistic deceleration
    const easeOut = 1 - Math.pow(1 - progress, 4);
    const rotation = startRotation + totalRotation * easeOut;
    
    currentRotation = rotation;
    drawWheel((rotation * Math.PI) / 180);

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      // Spin complete - calculate result based on final position
      const result = getResultFromRotation(currentRotation);
      showResult(result);
    }
  }

  requestAnimationFrame(animate);
}

// Calculate which segment the pointer is pointing to based on rotation
function getResultFromRotation(rotation) {
  const numSegments = wheelSegments.length;
  const segmentAngle = 360 / numSegments;
  
  // Normalize rotation to 0-360 range
  let normalizedRotation = rotation % 360;
  if (normalizedRotation < 0) normalizedRotation += 360;
  
  // The pointer is at the top (270 degrees in canvas coordinates, or -90 from standard)
  // Canvas draws from 0 degrees (3 o'clock position) going clockwise
  // Pointer at top means we need to offset by 90 degrees
  // Also, wheel rotates clockwise, so we subtract the rotation
  const pointerAngle = (360 - normalizedRotation + 270) % 360;
  
  // Find which segment the pointer is in
  const segmentIndex = Math.floor(pointerAngle / segmentAngle) % numSegments;
  
  // Return both value and whether it's an Ace
  return {
    value: wheelSegments[segmentIndex].value,
    isAce: wheelSegments[segmentIndex].isAce || false
  };
}

function getCategory(value, isAce = false) {
  if (isAce || value === 150) {
    return { name: "Ace - BONUS!", emoji: "🅰️" };
  }
  if (value === 0) {
    return { name: "Joker", emoji: "🃏" };
  }
  
  const category = cardCategories.find(c => value >= c.min && value <= c.max);
  return category || { name: "Card", emoji: "🎴" };
}

function showResult(result) {
  const value = typeof result === 'object' ? result.value : result;
  const isAce = typeof result === 'object' ? result.isAce : false;
  const player = gameState.players[gameState.currentPlayerIndex];
  const category = getCategory(value, isAce);

  // Update player score and chances
  player.score += value;
  player.chancesLeft--;

  // Show result display
  const resultDisplay = document.getElementById('result-display');
  const resultEmoji = document.getElementById('result-emoji');
  const resultValue = document.getElementById('result-value');
  const resultCategory = document.getElementById('result-category');
  const resultPoints = document.getElementById('result-points');

  if (value === 0) {
    resultEmoji.textContent = '😢';
    resultValue.textContent = '0';
    resultCategory.textContent = 'Joker - Oh no!';
    resultPoints.textContent = 'No points this time!';
    resultPoints.classList.add('zero');
    resultPoints.classList.remove('ace');
    
    // Show sad animation
    showSadAnimation();
  } else if (isAce) {
    resultEmoji.textContent = '🅰️';
    resultValue.textContent = 'ACE!';
    resultCategory.textContent = '🎊 BONUS CARD! 🎊';
    resultPoints.textContent = `+${value} BONUS points!`;
    resultPoints.classList.remove('zero');
    resultPoints.classList.add('ace');
    
    // Show extra confetti for Ace!
    createConfetti();
    setTimeout(() => createConfetti(), 300);
  } else {
    resultEmoji.textContent = category.emoji;
    resultValue.textContent = value;
    resultCategory.textContent = category.name;
    resultPoints.textContent = `+${value} points!`;
    resultPoints.classList.remove('zero');
    resultPoints.classList.remove('ace');
    
    // Show confetti
    createConfetti();
  }

  resultDisplay.classList.remove('hidden');
  document.getElementById('wheel-result').textContent = value;

  // Update scoreboard
  updateScoreboard();

  // Auto-hide result after delay
  setTimeout(() => {
    resultDisplay.classList.add('hidden');
    gameState.isSpinning = false;
    document.getElementById('spin-btn').disabled = false;

    // Check for next turn or game over
    moveToNextTurn();
  }, value === 0 ? 2500 : 2000);
}

function createConfetti() {
  const container = document.getElementById('confetti-container');
  container.innerHTML = '';

  const colors = ['#ff375f', '#ffd60a', '#30d158', '#2997ff', '#bf5af2', '#ff9f0a'];
  const shapes = ['square', 'circle'];

  for (let i = 0; i < 100; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    
    const color = colors[Math.floor(Math.random() * colors.length)];
    const shape = shapes[Math.floor(Math.random() * shapes.length)];
    const left = Math.random() * 100;
    const delay = Math.random() * 0.5;
    const duration = 2 + Math.random() * 2;
    const size = 5 + Math.random() * 10;

    confetti.style.cssText = `
      left: ${left}%;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border-radius: ${shape === 'circle' ? '50%' : '0'};
      animation-delay: ${delay}s;
      animation-duration: ${duration}s;
    `;

    container.appendChild(confetti);
  }

  // Clean up after animation
  setTimeout(() => {
    container.innerHTML = '';
  }, 4000);
}

function showSadAnimation() {
  const overlay = document.createElement('div');
  overlay.className = 'sad-overlay';
  overlay.innerHTML = '<div class="sad-emoji">😢</div>';
  document.body.appendChild(overlay);

  setTimeout(() => {
    overlay.remove();
  }, 2000);
}

function moveToNextTurn() {
  // Check if game is over
  const allPlayersFinished = gameState.players.every(p => p.chancesLeft <= 0);
  
  if (allPlayersFinished) {
    endGame();
    return;
  }

  // Get all players who still have chances left
  const activePlayers = gameState.players
    .map((player, index) => ({ player, index }))
    .filter(item => item.player.chancesLeft > 0);
  
  // Randomly select next player from active players
  const randomSelection = activePlayers[Math.floor(Math.random() * activePlayers.length)];
  gameState.currentPlayerIndex = randomSelection.index;

  updateCurrentPlayer();
  updateScoreboard();
}

function endGame() {
  // Sort players by score
  const sortedPlayers = [...gameState.players].sort((a, b) => b.score - a.score);
  const winner = sortedPlayers[0];

  // Switch to game over screen
  document.getElementById('game-screen').classList.remove('active');
  document.getElementById('gameover-screen').classList.add('active');

  // Show winner
  document.getElementById('winner-name').textContent = `${winner.emoji} ${winner.name}`;
  document.getElementById('winner-score').textContent = `${winner.score} points`;

  // Show final standings
  const standingsContainer = document.getElementById('final-standings');
  standingsContainer.innerHTML = '';

  const rankEmojis = ['🥇', '🥈', '🥉'];

  sortedPlayers.forEach((player, index) => {
    const row = document.createElement('div');
    row.className = 'standing-row';
    row.innerHTML = `
      <span class="standing-rank">${rankEmojis[index] || index + 1}</span>
      <span class="standing-name">${player.emoji} ${player.name}</span>
      <span class="standing-score">${player.score}</span>
    `;
    standingsContainer.appendChild(row);
  });

  // Play trumpet sound for winner celebration
  playTrumpetSound();
  
  // Create snowfall effect
  createSnowfall();
  
  // Also add confetti
  createConfetti();
}

// Create snowfall effect for winner celebration
function createSnowfall() {
  const container = document.getElementById('snowfall-container');
  container.innerHTML = '';
  
  const snowflakes = ['❄', '❅', '❆', '✻', '✼', '❉', '❋', '✺'];
  const numSnowflakes = 80;
  
  for (let i = 0; i < numSnowflakes; i++) {
    setTimeout(() => {
      const snowflake = document.createElement('div');
      snowflake.className = 'snowflake';
      snowflake.textContent = snowflakes[Math.floor(Math.random() * snowflakes.length)];
      
      const startX = Math.random() * 100;
      const size = 10 + Math.random() * 25;
      const duration = 3 + Math.random() * 4;
      const delay = Math.random() * 0.5;
      
      snowflake.style.cssText = `
        left: ${startX}%;
        font-size: ${size}px;
        animation-duration: ${duration}s;
        animation-delay: ${delay}s;
        opacity: ${0.5 + Math.random() * 0.5};
      `;
      
      container.appendChild(snowflake);
      
      // Remove snowflake after animation
      setTimeout(() => {
        snowflake.remove();
      }, (duration + delay) * 1000);
    }, i * 100); // Stagger the snowflakes
  }
  
  // Keep creating snowflakes for a while
  let snowInterval = setInterval(() => {
    const snowflake = document.createElement('div');
    snowflake.className = 'snowflake';
    snowflake.textContent = snowflakes[Math.floor(Math.random() * snowflakes.length)];
    
    const startX = Math.random() * 100;
    const size = 10 + Math.random() * 25;
    const duration = 3 + Math.random() * 4;
    
    snowflake.style.cssText = `
      left: ${startX}%;
      font-size: ${size}px;
      animation-duration: ${duration}s;
      opacity: ${0.5 + Math.random() * 0.5};
    `;
    
    container.appendChild(snowflake);
    
    setTimeout(() => {
      snowflake.remove();
    }, duration * 1000);
  }, 200);
  
  // Stop after 10 seconds
  setTimeout(() => {
    clearInterval(snowInterval);
  }, 10000);
}

function resetGame() {
  // Reset game state
  gameState.players = [];
  gameState.currentPlayerIndex = 0;
  gameState.gameStarted = false;
  gameState.isSpinning = false;

  // Reset wheel
  currentRotation = 0;
  drawWheel(0);
  document.getElementById('wheel-result').textContent = 'SPIN!';

  // Clear snowfall
  document.getElementById('snowfall-container').innerHTML = '';

  // Switch back to setup screen
  document.getElementById('gameover-screen').classList.remove('active');
  document.getElementById('setup-screen').classList.add('active');

  // Reset inputs
  document.querySelectorAll('.player-name-input').forEach(input => {
    input.value = '';
  });
}
