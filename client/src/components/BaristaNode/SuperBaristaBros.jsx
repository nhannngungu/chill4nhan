import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';

const Container = styled.div`
  width: 800px;
  height: 450px;
  background: #5c94fc; /* Classic Mario Sky Blue */
  position: relative;
  overflow: hidden;
  font-family: 'Courier New', monospace;
  user-select: none;
  border: 4px solid #333;
  box-shadow: 0 0 20px rgba(0,0,0,0.5);
`;

const Canvas = styled.canvas`
  width: 100%;
  height: 100%;
  display: block;
`;

const HUD = styled.div`
  position: absolute;
  top: 10px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-around;
  color: #fff;
  font-weight: bold;
  font-size: 18px;
  text-shadow: 2px 2px #000;
  pointer-events: none;
  z-index: 10;
`;

const Overlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.7);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 100;
  color: #fff;
`;

const Title = styled.h1`
  color: #ff4444;
  font-size: 48px;
  margin-bottom: 20px;
  text-shadow: 4px 4px #000;
`;

const Button = styled.button`
  background: #f1c40f;
  border: none;
  padding: 15px 40px;
  font-size: 20px;
  font-weight: bold;
  cursor: pointer;
  border-radius: 5px;
  box-shadow: 0 5px 0 #b7950b;
  &:hover { transform: translateY(-2px); box-shadow: 0 7px 0 #b7950b; }
  &:active { transform: translateY(2px); box-shadow: 0 3px 0 #b7950b; }
`;

// Game Constants
const TILE_SIZE = 32;
const GRAVITY = 0.45; // Reduced from 0.5 for better jump height
const FRICTION = 0.8;
const JUMP_FORCE = -11; // Increased from -10 for better jump height
const WALK_SPEED = 0.5;
const MAX_WALK_SPEED = 4;
const RUN_SPEED = 0.8;
const MAX_RUN_SPEED = 6;

const SuperBaristaBros = () => {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('START'); // START, PLAYING, GAMEOVER, WIN
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [lives, setLives] = useState(3);
  
  const stateRef = useRef({
    player: {
      x: 64,
      y: 300,
      vx: 0,
      vy: 0,
      width: 24,
      height: 30,
      isGrounded: false,
      isJumping: false,
      direction: 1, // 1 for right, -1 for left
      state: 'small', // small, big, fire
      invincible: 0,
      animFrame: 0,
      animTimer: 0
    },
    cameraX: 0,
    keys: {},
    tiles: [],
    enemies: [],
    items: [],
    particles: [],
    levelWidth: 0,
    frame: 0
  });

  const requestRef = useRef();

  // Level Definition
  const initLevel = () => {
    const level = [
      "                                                                                                    ",
      "      C           C                                       C                                         ",
      "                               C                                                                    ",
      "                                                                                                    ",
      "                                                                                                    ",
      "                                                                                                    ",
      "                                     B?B?B                                                          ",
      "          ???        B?B                                                                            ",
      "                                               B?B                                                  ",
      "                     ???                                     BBBBB                                  ",
      "                45          45                      45             45                           F   ",
      "                67          67                      67             67                           F   ",
      "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
      "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    ];

    stateRef.current.tiles = [];
    stateRef.current.clouds = [];
    stateRef.current.levelWidth = level[0].length * TILE_SIZE;
    
    level.forEach((row, y) => {
      row.split('').forEach((char, x) => {
        if (char === 'G') stateRef.current.tiles.push({ x: x * TILE_SIZE, y: y * TILE_SIZE, type: 'ground' });
        if (char === 'B') stateRef.current.tiles.push({ x: x * TILE_SIZE, y: y * TILE_SIZE, type: 'brick', bounce: 0 });
        if (char === '?') stateRef.current.tiles.push({ x: x * TILE_SIZE, y: y * TILE_SIZE, type: 'question', active: true, bounce: 0 });
        if (char === '4') stateRef.current.tiles.push({ x: x * TILE_SIZE, y: y * TILE_SIZE, type: 'pipe_tl' });
        if (char === '5') stateRef.current.tiles.push({ x: x * TILE_SIZE, y: y * TILE_SIZE, type: 'pipe_tr' });
        if (char === '6') stateRef.current.tiles.push({ x: x * TILE_SIZE, y: y * TILE_SIZE, type: 'pipe_l' });
        if (char === '7') stateRef.current.tiles.push({ x: x * TILE_SIZE, y: y * TILE_SIZE, type: 'pipe_r' });
        if (char === 'F') stateRef.current.tiles.push({ x: x * TILE_SIZE, y: y * TILE_SIZE, type: 'finish' });
        if (char === 'C') stateRef.current.clouds.push({ x: x * TILE_SIZE, y: y * TILE_SIZE, scale: 1 + Math.random() });
      });
    });

    // Add some Goombas
    stateRef.current.enemies = [
      { x: 400, y: 100, vx: -1, vy: 0, type: 'goomba', alive: true, width: 28, height: 28, animFrame: 0 },
      { x: 800, y: 100, vx: -1, vy: 0, type: 'goomba', alive: true, width: 28, height: 28, animFrame: 0 },
      { x: 1200, y: 100, vx: -1, vy: 0, type: 'goomba', alive: true, width: 28, height: 28, animFrame: 0 },
      { x: 1600, y: 100, vx: -1, vy: 0, type: 'goomba', alive: true, width: 28, height: 28, animFrame: 0 },
    ];
    
    stateRef.current.items = [];
    stateRef.current.projectiles = [];
    stateRef.current.particles = [];
  };

  const update = () => {
    if (gameState !== 'PLAYING') return;
    const state = stateRef.current;
    const p = state.player;

    state.frame++;

    // Player Physics
    const isRunning = state.keys['ShiftLeft'] || state.keys['ShiftRight'];
    const accel = isRunning ? RUN_SPEED : WALK_SPEED;
    const maxSpeed = isRunning ? MAX_RUN_SPEED : MAX_WALK_SPEED;

    if (state.keys['ArrowLeft'] || state.keys['KeyA']) {
      p.vx -= accel;
      p.direction = -1;
    } else if (state.keys['ArrowRight'] || state.keys['KeyD']) {
      p.vx += accel;
      p.direction = 1;
    } else {
      p.vx *= FRICTION;
      if (Math.abs(p.vx) < 0.1) p.vx = 0;
    }

    // Jumping (W / Space / Up)
    if ((state.keys['ArrowUp'] || state.keys['KeyW'] || state.keys['Space']) && p.isGrounded && !p.isJumping) {
      p.vy = JUMP_FORCE;
      p.isGrounded = false;
      p.isJumping = true;
    }

    // Shooting (F / Shift)
    if ((state.keys['KeyF'] || state.keys['KeyE']) && p.state === 'fire' && state.frame % 20 === 0) {
      state.projectiles.push({
        x: p.x + (p.direction === 1 ? p.width : -8),
        y: p.y + p.height / 2,
        vx: p.direction * 8,
        vy: 2,
        type: 'fireball'
      });
    }

    // Clamp speed
    if (p.vx > maxSpeed) p.vx = maxSpeed;
    if (p.vx < -maxSpeed) p.vx = -maxSpeed;

    p.vy += GRAVITY;
    p.x += p.vx;
    p.y += p.vy;

    // Boundary check
    if (p.x < 0) p.x = 0;
    if (p.y > 600) handleDeath();

    // Camera Follow
    const screenX = p.x - state.cameraX;
    if (screenX > 400) state.cameraX = p.x - 400;
    if (state.cameraX < 0) state.cameraX = 0;
    if (state.cameraX > state.levelWidth - 800) state.cameraX = state.levelWidth - 800;

    // Collision Detection
    p.isGrounded = false;
    state.tiles.forEach(tile => {
      // Simple AABB
      if (p.x < tile.x + TILE_SIZE && p.x + p.width > tile.x &&
          p.y < tile.y + TILE_SIZE && p.y + p.height > tile.y) {
        
        // Resolve Collision
        const overlapX = Math.min(p.x + p.width - tile.x, tile.x + TILE_SIZE - p.x);
        const overlapY = Math.min(p.y + p.height - tile.y, tile.y + TILE_SIZE - p.y);

        if (overlapX > overlapY) {
          if (p.vy > 0 && p.y < tile.y) { // Top collision
            p.y = tile.y - p.height;
            p.vy = 0;
            p.isGrounded = true;
            p.isJumping = false;
          } else if (p.vy < 0 && p.y > tile.y) { // Bottom collision
            p.y = tile.y + TILE_SIZE;
            p.vy = 0;
            handleTileHit(tile);
          }
        } else {
          if (p.vx > 0) p.x = tile.x - p.width;
          else if (p.vx < 0) p.x = tile.x + TILE_SIZE;
          p.vx = 0;
        }

        if (tile.type === 'finish') setGameState('WIN');
      }
    });

    // Projectiles Update
    state.projectiles.forEach((proj, idx) => {
      proj.x += proj.vx;
      proj.y += proj.vy;
      proj.vy += 0.5;

      state.tiles.forEach(tile => {
        if (proj.x < tile.x + TILE_SIZE && proj.x + 8 > tile.x &&
            proj.y < tile.y + TILE_SIZE && proj.y + 8 > tile.y) {
          if (proj.vy > 0) proj.vy = -6; // Bounce
          else state.projectiles.splice(idx, 1);
        }
      });

      state.enemies.forEach(e => {
        if (e.alive && proj.x < e.x + e.width && proj.x + 8 > e.x &&
            proj.y < e.y + e.height && proj.y + 8 > e.y) {
          e.alive = false;
          state.projectiles.splice(idx, 1);
          setScore(s => s + 200);
        }
      });

      if (proj.x < state.cameraX || proj.x > state.cameraX + 800) state.projectiles.splice(idx, 1);
    });

    // Enemies Update
    state.enemies.forEach(e => {
      if (!e.alive) return;
      
      e.vy = (e.vy || 0) + GRAVITY;
      e.x += e.vx;
      e.y += e.vy;
      
      // Enemy tile collision
      state.tiles.forEach(tile => {
        if (e.x < tile.x + TILE_SIZE && e.x + e.width > tile.x &&
            e.y < tile.y + TILE_SIZE && e.y + e.height > tile.y) {
          
          const overlapX = Math.min(e.x + e.width - tile.x, tile.x + TILE_SIZE - e.x);
          const overlapY = Math.min(e.y + e.height - tile.y, tile.y + TILE_SIZE - e.y);

          if (overlapX > overlapY) {
            if (e.vy > 0 && e.y < tile.y) { // Floor
              e.y = tile.y - e.height;
              e.vy = 0;
            } else if (e.vy < 0) { // Ceiling
              e.y = tile.y + TILE_SIZE;
              e.vy = 0;
            }
          } else { // Walls
            e.vx *= -1;
            e.x += e.vx;
          }
        }
      });

      // Player-Enemy Collision (remains the same)
      if (p.x < e.x + e.width && p.x + p.width > e.x &&
          p.y < e.y + e.height && p.y + p.height > e.y) {
        if (p.starMode) {
          e.alive = false;
          setScore(s => s + 200);
          createScoreParticle(e.x, e.y, 200);
        } else if (p.vy > 0 && p.y < e.y) { // Stomp
          e.alive = false;
          p.vy = -8;
          setScore(s => s + 100);
          createScoreParticle(e.x, e.y, 100);
        } else if (p.invincible <= 0) {
          handleHit();
        }
      }
    });

    // Items Update
    state.items.forEach((item, idx) => {
      item.vy += GRAVITY;
      item.x += item.vx;
      item.y += item.vy;

      state.tiles.forEach(tile => {
        if (item.x < tile.x + TILE_SIZE && item.x + 16 > tile.x &&
            item.y < tile.y + TILE_SIZE && item.y + 16 > tile.y) {
          const overlapX = Math.min(item.x + 16 - tile.x, tile.x + TILE_SIZE - item.x);
          const overlapY = Math.min(item.y + 16 - tile.y, tile.y + TILE_SIZE - item.y);
          if (overlapX > overlapY) {
            if (item.vy > 0) { item.y = tile.y - 16; item.vy = 0; }
          } else {
            item.vx *= -1;
          }
        }
      });

      if (p.x < item.x + 16 && p.x + p.width > item.x &&
          p.y < item.y + 16 && p.y + p.height > item.y) {
        state.items.splice(idx, 1);
        if (item.type === 'mushroom') {
          if (p.state === 'small') {
            p.state = 'big';
            p.height = 48;
            p.y -= 18;
          }
        } else if (item.type === 'flower') {
          p.state = 'fire';
          p.height = 48;
        } else if (item.type === 'star') {
          p.invincible = 600; // 10 seconds at 60fps
          p.starMode = true;
        }
        setScore(s => s + 1000);
      }
    });

    if (p.invincible > 0) {
      p.invincible--;
      if (p.invincible <= 0) p.starMode = false;
    }

    draw();
    requestRef.current = requestAnimationFrame(update);
  };

  const handleTileHit = (tile) => {
    tile.bounce = 10;
    if (tile.type === 'question' && tile.active) {
      tile.active = false;
      const rand = Math.random();
      if (rand < 0.15) {
        stateRef.current.items.push({ x: tile.x, y: tile.y - 16, vx: 2, vy: -2, type: 'mushroom' });
      } else if (rand < 0.3) {
        stateRef.current.items.push({ x: tile.x, y: tile.y - 16, vx: 0, vy: -2, type: 'flower' });
      } else if (rand < 0.4) {
        stateRef.current.items.push({ x: tile.x, y: tile.y - 16, vx: 2, vy: -2, type: 'star' });
      } else {
        setCoins(c => c + 1);
        setScore(s => s + 200);
        createCoinParticle(tile.x + 8, tile.y - 32);
      }
    } else if (tile.type === 'brick') {
      if (stateRef.current.player.state !== 'small') {
        stateRef.current.tiles = stateRef.current.tiles.filter(t => t !== tile);
        createBreakParticles(tile.x, tile.y);
      }
    }
  };

  const handleHit = () => {
    const p = stateRef.current.player;
    if (p.state !== 'small') {
      p.state = 'small';
      p.height = 30;
      p.invincible = 120;
    } else {
      handleDeath();
    }
  };

  const handleDeath = () => {
    setLives(l => l - 1);
    if (lives <= 1) {
      setGameState('GAMEOVER');
    } else {
      resetPlayer();
    }
  };

  const resetPlayer = () => {
    const p = stateRef.current.player;
    p.x = stateRef.current.cameraX + 64;
    p.y = 100;
    p.vx = 0;
    p.vy = 0;
    p.state = 'small';
    p.height = 30;
    p.invincible = 60;
  };

  const createBreakParticles = (x, y) => {
    for (let i = 0; i < 4; i++) {
      stateRef.current.particles.push({
        x: x + 16, y: y + 16,
        vx: (i % 2 === 0 ? -1 : 1) * 3,
        vy: (i < 2 ? -5 : -2),
        life: 60,
        type: 'brick_piece'
      });
    }
  };

  const createScoreParticle = (x, y, value) => {
    stateRef.current.particles.push({
      x, y, vy: -2, life: 40, type: 'text', value
    });
  };

  const createCoinParticle = (x, y) => {
    stateRef.current.particles.push({
      x, y, vy: -5, life: 30, type: 'coin_anim'
    });
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const state = stateRef.current;
    const p = state.player;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(-state.cameraX, 0);

    // Draw Clouds
    state.clouds.forEach(cloud => {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cloud.x, cloud.y, 20 * cloud.scale, 0, Math.PI * 2);
      ctx.arc(cloud.x + 20 * cloud.scale, cloud.y - 10 * cloud.scale, 15 * cloud.scale, 0, Math.PI * 2);
      ctx.arc(cloud.x + 40 * cloud.scale, cloud.y, 20 * cloud.scale, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw Tiles
    state.tiles.forEach(tile => {
      ctx.save();
      const bounceOffset = tile.bounce ? Math.sin(tile.bounce * 0.5) * 8 : 0;
      if (tile.bounce > 0) tile.bounce--;
      ctx.translate(tile.x, tile.y - bounceOffset);
      
      if (tile.type === 'ground') {
        ctx.fillStyle = '#944824';
        ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
        // Add detail to ground
        ctx.fillStyle = '#632e17';
        ctx.fillRect(0, 0, TILE_SIZE, 4);
        ctx.fillRect(0, 0, 4, TILE_SIZE);
      } else if (tile.type === 'brick') {
        ctx.fillStyle = '#b35d3d';
        ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = '#000';
        ctx.strokeRect(0, 0, TILE_SIZE, TILE_SIZE);
        // Brick pattern
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 14, TILE_SIZE, 2);
        ctx.fillRect(14, 0, 2, 14);
        ctx.fillRect(14, 16, 2, 16);
      } else if (tile.type === 'question') {
        ctx.fillStyle = tile.active ? '#f39c12' : '#7f8c8d';
        ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = '#000';
        ctx.strokeRect(0, 0, TILE_SIZE, TILE_SIZE);
        if (tile.active) {
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 24px Arial';
          ctx.textAlign = 'center';
          ctx.fillText('?', TILE_SIZE/2, TILE_SIZE - 8);
        }
        // Dots in corners
        ctx.fillStyle = '#000';
        ctx.fillRect(2, 2, 2, 2);
        ctx.fillRect(TILE_SIZE-4, 2, 2, 2);
        ctx.fillRect(2, TILE_SIZE-4, 2, 2);
        ctx.fillRect(TILE_SIZE-4, TILE_SIZE-4, 2, 2);
      } else if (tile.type.startsWith('pipe')) {
        ctx.fillStyle = '#2ecc71';
        ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = '#27ae60';
        ctx.lineWidth = 2;
        ctx.strokeRect(0, 0, TILE_SIZE, TILE_SIZE);
        // Highlight on pipe
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillRect(4, 0, 4, TILE_SIZE);
      } else if (tile.type === 'finish') {
        ctx.fillStyle = '#fff';
        ctx.fillRect(14, 0, 4, TILE_SIZE);
        ctx.fillStyle = '#f1c40f';
        ctx.beginPath(); ctx.arc(16, 0, 8, 0, Math.PI*2); ctx.fill();
      }
      ctx.restore();
    });

    // Draw Items
    state.items.forEach(item => {
      if (item.type === 'mushroom') {
        // Red cap with white spots
        ctx.fillStyle = '#e74c3c';
        ctx.beginPath();
        ctx.arc(item.x + 8, item.y + 8, 8, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(item.x + 8, item.y + 4, 2, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(item.x + 4, item.y + 6, 1.5, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(item.x + 12, item.y + 6, 1.5, 0, Math.PI*2); ctx.fill();
        // Body
        ctx.fillStyle = '#f3dcbb';
        ctx.fillRect(item.x + 4, item.y + 8, 8, 8);
        ctx.fillStyle = '#000';
        ctx.fillRect(item.x + 5, item.y + 10, 1, 2);
        ctx.fillRect(item.x + 10, item.y + 10, 1, 2);
      } else if (item.type === 'flower') {
        // Fire flower
        ctx.fillStyle = '#f1c40f'; // Yellow center
        ctx.beginPath(); ctx.arc(item.x + 8, item.y + 8, 6, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#e67e22'; ctx.lineWidth = 2; ctx.stroke();
        // Petals
        ctx.fillStyle = '#e74c3c';
        for(let i=0; i<8; i++) {
            const ang = (i / 8) * Math.PI * 2;
            ctx.beginPath(); ctx.arc(item.x + 8 + Math.cos(ang)*8, item.y + 8 + Math.sin(ang)*8, 3, 0, Math.PI*2); ctx.fill();
          }
        } else if (item.type === 'star') {
          // Star powerup
          ctx.fillStyle = '#f1c40f';
          ctx.beginPath();
          for(let i=0; i<5; i++) {
            const ang = (i / 5) * Math.PI * 2 - Math.PI/2;
            const x1 = item.x + 8 + Math.cos(ang) * 8;
            const y1 = item.y + 8 + Math.sin(ang) * 8;
            ctx.lineTo(x1, y1);
            const ang2 = ang + (Math.PI / 5);
            const x2 = item.x + 8 + Math.cos(ang2) * 4;
            const y2 = item.y + 8 + Math.sin(ang2) * 4;
            ctx.lineTo(x2, y2);
          }
          ctx.closePath();
          ctx.fill();
          // Eyes
          ctx.fillStyle = '#000';
          ctx.fillRect(item.x + 6, item.y + 6, 1, 2);
          ctx.fillRect(item.x + 9, item.y + 6, 1, 2);
        }
      });

    // Draw Projectiles
    state.projectiles.forEach(proj => {
      if (proj.type === 'fireball') {
        ctx.fillStyle = '#e67e22';
        ctx.beginPath(); ctx.arc(proj.x + 4, proj.y + 4, 4, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#f1c40f';
        ctx.beginPath(); ctx.arc(proj.x + 4, proj.y + 4, 2, 0, Math.PI*2); ctx.fill();
      }
    });

    // Draw Enemies
    state.enemies.forEach(e => {
      if (!e.alive) return;
      e.animFrame += 0.1;
      const walkOffset = Math.sin(e.animFrame) * 2;
      
      // Goomba shape
      ctx.fillStyle = '#8b4513'; // Brown head
      ctx.beginPath();
      ctx.moveTo(e.x, e.y + e.height);
      ctx.lineTo(e.x + e.width, e.y + e.height);
      ctx.lineTo(e.x + e.width - 4, e.y);
      ctx.lineTo(e.x + 4, e.y);
      ctx.fill();
      
      // Eyes
      ctx.fillStyle = '#fff';
      ctx.fillRect(e.x + 6, e.y + 6, 6, 8);
      ctx.fillRect(e.x + 16, e.y + 6, 6, 8);
      ctx.fillStyle = '#000';
      ctx.fillRect(e.x + 8, e.y + 8, 2, 4);
      ctx.fillRect(e.x + 18, e.y + 8, 2, 4);
      
      // Feet
      ctx.fillStyle = '#000';
      ctx.fillRect(e.x + walkOffset, e.y + e.height - 4, 8, 4);
      ctx.fillRect(e.x + e.width - 8 - walkOffset, e.y + e.height - 4, 8, 4);
    });

    // Draw Player
    if (p.invincible % 4 < 2) {
      ctx.save();
      ctx.translate(p.x + p.width/2, p.y + p.height/2);
      if (p.direction === -1) ctx.scale(-1, 1);
      
      // Star Mode Flash
      if (p.starMode) {
        const colors = ['#f1c40f', '#e67e22', '#e74c3c', '#2ecc71', '#3498db', '#9b59b6'];
        const color = colors[Math.floor(state.frame / 2) % colors.length];
        ctx.shadowBlur = 15;
        ctx.shadowColor = color;
      }

      const walkAnim = Math.sin(state.frame * 0.2) * 2;
      const isMoving = Math.abs(p.vx) > 0.1;
      
      // Mario Body
      ctx.fillStyle = p.state === 'big' ? '#e67e22' : '#e74c3c'; // Shirt
      ctx.fillRect(-p.width/2, -p.height/2 + 8, p.width, p.height - 8);
      
      // Overalls
      ctx.fillStyle = '#2980b9';
      ctx.fillRect(-p.width/2, 0, p.width, p.height/2);
      ctx.fillRect(-p.width/2 + 4, -p.height/2 + 10, 4, 10);
      ctx.fillRect(p.width/2 - 8, -p.height/2 + 10, 4, 10);
      
      // Hat
      ctx.fillStyle = '#c0392b';
      ctx.fillRect(-p.width/2 - 2, -p.height/2, p.width + 6, 8);
      ctx.fillStyle = '#fff';
      ctx.fillRect(-2, -p.height/2 + 1, 4, 4); // Logo area
      
      // Face
      ctx.fillStyle = '#f3dcbb';
      ctx.fillRect(0, -p.height/2 + 8, 12, 12);
      // Nose
      ctx.fillRect(8, -p.height/2 + 12, 6, 6);
      // Eye
      ctx.fillStyle = '#000';
      ctx.fillRect(6, -p.height/2 + 10, 2, 4);
      // Mustache
      ctx.fillRect(6, -p.height/2 + 18, 8, 2);
      
      // Hands
      ctx.fillStyle = '#fff';
      if (isMoving) {
        ctx.fillRect(-p.width/2 - 4, walkAnim, 6, 6);
        ctx.fillRect(p.width/2 - 2, -walkAnim, 6, 6);
      } else {
        ctx.fillRect(-p.width/2 - 4, 4, 6, 6);
        ctx.fillRect(p.width/2 - 2, 4, 6, 6);
      }
      
      ctx.restore();
    }

    // Draw Particles
    state.particles.forEach((part, idx) => {
      part.life--;
      if (part.life <= 0) {
        state.particles.splice(idx, 1);
        return;
      }
      if (part.type === 'brick_piece') {
        part.x += part.vx;
        part.y += part.vy;
        part.vy += 0.5;
        ctx.fillStyle = '#a0522d';
        ctx.fillRect(part.x, part.y, 8, 8);
      } else if (part.type === 'text') {
        part.y += part.vy;
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(part.value, part.x, part.y);
      } else if (part.type === 'coin_anim') {
        part.y += part.vy;
        part.vy += 0.5;
        const scaleX = Math.abs(Math.sin(state.frame * 0.3));
        ctx.save();
        ctx.translate(part.x, part.y);
        ctx.scale(scaleX, 1);
        ctx.fillStyle = '#f1c40f';
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#d4ac0d'; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      }
    });

    ctx.restore();
  };

  const startGame = () => {
    setGameState('PLAYING');
    setScore(0);
    setCoins(0);
    setLives(3);
    initLevel();
    resetPlayer();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      stateRef.current.keys[e.code] = true;
    };
    const handleKeyUp = (e) => {
      stateRef.current.keys[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    if (gameState === 'PLAYING') {
      requestRef.current = requestAnimationFrame(update);
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(requestRef.current);
    };
  }, [gameState]);

  return (
    <Container>
      <HUD>
        <div>SCORE: {score.toString().padStart(6, '0')}</div>
        <div>COINS: {coins.toString().padStart(2, '0')}</div>
        <div>LIVES: {lives}</div>
      </HUD>

      <Canvas ref={canvasRef} width={800} height={450} />

      {gameState === 'START' && (
        <Overlay>
          <Title>SUPER BARISTA BROS</Title>
          <div style={{ marginBottom: 20, textAlign: 'center' }}>
            <p>A/D or ARROWS: Move</p>
            <p>W/SPACE: Jump (Hold for higher)</p>
            <p>SHIFT: Run Faster</p>
          </div>
          <Button onClick={startGame}>START ADVENTURE</Button>
        </Overlay>
      )}

      {gameState === 'GAMEOVER' && (
        <Overlay>
          <Title>GAME OVER</Title>
          <p>Score: {score}</p>
          <Button onClick={startGame}>TRY AGAIN</Button>
        </Overlay>
      )}

      {gameState === 'WIN' && (
        <Overlay>
          <Title style={{ color: '#2ecc71' }}>VICTORY!</Title>
          <p>You reached the Golden Cup!</p>
          <p>Score: {score}</p>
          <Button onClick={startGame}>PLAY AGAIN</Button>
        </Overlay>
      )}
    </Container>
  );
};

export default SuperBaristaBros;
