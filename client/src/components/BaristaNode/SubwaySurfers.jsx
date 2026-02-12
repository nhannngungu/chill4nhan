import React, { useRef, useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';

const Container = styled.div`
  width: 100%;
  height: 600px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #050510;
  border-radius: 15px;
  overflow: hidden;
  position: relative;
  font-family: 'Courier New', monospace;
  box-shadow: 0 0 30px rgba(0, 210, 255, 0.2);
`;

const GameCanvas = styled.canvas`
  width: 100%;
  height: 100%;
`;

const GameUI = styled.div`
  position: absolute;
  top: 20px;
  left: 20px;
  right: 20px;
  display: flex;
  justify-content: space-between;
  pointer-events: none;
  font-family: 'Orbitron', sans-serif;
`;

const ScoreSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const ScoreBar = styled.div`
  background: rgba(0, 0, 0, 0.6);
  border: 2px solid #00d2ff;
  padding: 10px 20px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 15px;
  box-shadow: 0 0 15px rgba(0, 210, 255, 0.3);

  .icon {
    color: #00d2ff;
    font-size: 24px;
  }
  .value {
    color: #fff;
    font-size: 28px;
    font-weight: bold;
    letter-spacing: 2px;
  }
`;

const MultiplierBar = styled.div`
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
  width: 200px;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
    width: ${props => props.progress}%;
    background: linear-gradient(90deg, #00d2ff, #00ffff);
    box-shadow: 0 0 10px #00d2ff;
  }
`;

const StatsSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
`;

const StatIcon = styled.div`
  background: rgba(0, 0, 0, 0.6);
  border: 1px solid ${props => props.color || '#00d2ff'};
  padding: 8px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #fff;
  font-size: 14px;
  box-shadow: 0 0 10px ${props => props.color || '#00d2ff'}44;

  img {
    width: 20px;
    height: 20px;
  }
`;

const PowerUpBar = styled.div`
  width: 150px;
  height: 8px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(0, 210, 255, 0.3);
  border-radius: 4px;
  margin-top: 5px;
  overflow: hidden;
  position: relative;
`;

const PowerUpProgress = styled.div`
  height: 100%;
  background: ${props => props.color || '#00d2ff'};
  width: ${props => props.progress}%;
  box-shadow: 0 0 10px ${props => props.color || '#00d2ff'};
  transition: width 0.1s linear;
`;

const Message = styled(motion.div)`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  z-index: 20;
  background: rgba(10, 10, 30, 0.8);
  padding: 40px;
  border-radius: 20px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(0, 210, 255, 0.3);
`;

const StartButton = styled.button`
  background: linear-gradient(45deg, #00d2ff, #3a7bd5);
  border: none;
  color: #fff;
  padding: 15px 50px;
  font-size: 22px;
  font-weight: bold;
  cursor: pointer;
  border-radius: 30px;
  transition: all 0.3s;
  pointer-events: auto;
  text-transform: uppercase;
  letter-spacing: 2px;
  box-shadow: 0 5px 15px rgba(0, 210, 255, 0.4);

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 25px rgba(0, 210, 255, 0.6);
  }
`;

// Constants
const LANES = [-160, 0, 160];
const GRAVITY = 0.6;
const JUMP_FORCE = -14;
const ROLL_DURATION = 45;
const INITIAL_SPEED = 10;
const MAX_SPEED = 35;
const SPEED_INC = 0.002;

const SubwaySurfers = () => {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('START');
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  
  const gameStateRef = useRef({
    player: {
      lane: 1,
      targetX: 0,
      currentX: 0,
      y: 0,
      vy: 0,
      isJumping: false,
      isRolling: false,
      rollTimer: 0,
      width: 45,
      height: 70,
      hoverboard: false,
      stumble: 0,
      angle: 0,
      animFrame: 0
    },
    obstacles: [],
    coins: [],
    powerUps: [],
    activePowerUp: null,
    powerUpTimer: 0,
    speed: INITIAL_SPEED,
    distance: 0,
    cameraShake: 0,
    lastObstacleZ: 0,
    worldZ: 0,
    particles: [],
    combo: 0,
    multiplier: 1,
    comboTimer: 0
  });

  const audioContextRef = useRef(null);
  const oscillatorRef = useRef(null);

  const playSound = (type) => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      
      // Resume context if it's suspended (browser security policy)
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    switch(type) {
      case 'COIN':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(1320, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
      case 'JUMP':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
      case 'HIT':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.3);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
        break;
      case 'SWIPE':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.05);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
        break;
      }
    } catch (e) {
      console.warn("Audio playback failed:", e);
    }
  };

  const startGame = () => {
    gameStateRef.current = {
      player: {
        lane: 1,
        targetX: 0,
        currentX: 0,
        y: 0,
        vy: 0,
        isJumping: false,
        isRolling: false,
        rollTimer: 0,
        width: 45,
        height: 70,
        hoverboard: false,
        stumble: 0,
        angle: 0,
        animFrame: 0
      },
      obstacles: [],
      coins: [],
      powerUps: [],
      activePowerUp: null,
      powerUpTimer: 0,
      speed: INITIAL_SPEED,
      distance: 0,
      cameraShake: 0,
      lastObstacleZ: 1200,
      worldZ: 0,
      particles: [],
      combo: 0,
      multiplier: 1,
      comboTimer: 0
    };
    setGameState('PLAYING');
    setScore(0);
    setCoins(0);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameState !== 'PLAYING') return;
      const state = gameStateRef.current;
      const p = state.player;

      switch(e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (p.lane > 0) {
            p.lane--;
            p.targetX = LANES[p.lane];
            p.angle = -0.15;
            playSound('SWIPE');
          }
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (p.lane < 2) {
            p.lane++;
            p.targetX = LANES[p.lane];
            p.angle = 0.15;
            playSound('SWIPE');
          }
          break;
        case 'ArrowUp':
        case 'w':
        case 'W':
        case ' ':
          if (!p.isJumping && !p.isRolling) {
            p.isJumping = true;
            p.vy = state.activePowerUp === 'SNEAKERS' ? JUMP_FORCE * 1.6 : JUMP_FORCE;
            createParticles(p.currentX, p.y, '#00d2ff', 10);
            playSound('JUMP');
          }
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (p.isJumping) {
            p.vy = 25;
          } else if (!p.isRolling) {
            p.isRolling = true;
            p.rollTimer = ROLL_DURATION;
          }
          break;
        case 'Enter':
          if (!p.hoverboard) {
            p.hoverboard = true;
            createParticles(p.currentX, p.y, '#00d2ff', 20);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  const createParticles = (x, y, color, count) => {
    const state = gameStateRef.current;
    if (state.particles.length > 100) return; // Cap total particles
    const particleCount = Math.min(count, 10); // Cap per-call particles
    for (let i = 0; i < particleCount; i++) {
      state.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 1.0,
        color
      });
    }
  };

  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const spawnObstacle = (z) => {
      const state = gameStateRef.current;
      const lane = Math.floor(Math.random() * 3);
      const rand = Math.random();
      
      let type, width, height, y, moving = false;
      let trainColor = '#3a7bd5'; // Default blue
      
      if (rand > 0.7) {
        type = 'TRAIN'; width = 120; height = 140; y = 0;
        moving = Math.random() > 0.7;
        // Randomize train colors based on the image (Blue, Yellow, Red)
        const colors = ['#3a7bd5', '#f1c40f', '#ff3f34'];
        trainColor = colors[Math.floor(Math.random() * colors.length)];
      } else if (rand > 0.5) {
        type = 'BARRIER_HIGH'; width = 140; height = 110; y = -70;
      } else if (rand > 0.3) {
        type = 'BARRIER_LOW'; width = 100; height = 45; y = 0;
      } else {
        type = 'TUNNEL'; width = 200; height = 200; y = 0;
      }
      
      state.obstacles.push({
        type, lane, z, width, height, y, moving,
        speed: Math.random() * 8 + 8,
        color: type === 'TRAIN' ? trainColor : '#ff3f34'
      });

      // Spawn coins in patterns
      if (Math.random() > 0.4) {
        const coinY = type === 'TRAIN' ? -145 : (type === 'TUNNEL' ? -25 : -25);
        const count = Math.floor(Math.random() * 5) + 3;
        for (let i = 0; i < count; i++) {
          state.coins.push({ 
            lane, 
            z: z + i * 110, 
            y: coinY,
            angle: 0
          });
        }
      }

      // Spawn power-ups
      if (Math.random() > 0.96) {
        const pTypes = ['MAGNET', 'SNEAKERS', 'JETPACK', 'MULTIPLIER'];
        state.powerUps.push({
          type: pTypes[Math.floor(Math.random() * pTypes.length)],
          lane: Math.floor(Math.random() * 3),
          z: z + 600,
          y: -60
        });
      }
    };

    const update = () => {
      const state = gameStateRef.current;
      const p = state.player;

      state.speed = Math.min(MAX_SPEED, state.speed + SPEED_INC);
      state.worldZ += state.speed;
      // Combo & Multiplier System
      if (state.combo > 10) {
        state.multiplier = 1.0 + Math.floor(state.combo / 10) * 0.5;
      } else {
        state.multiplier = 1.0;
      }

      state.distance += (state.speed * state.multiplier) / 10;
      setScore(Math.floor(state.distance * (state.activePowerUp === 'MULTIPLIER' ? 2 : 1)));

      // Combo Timer Update
      if (state.comboTimer > 0) {
        state.comboTimer--;
        if (state.comboTimer === 0) {
          state.combo = 0;
          state.multiplier = 1;
        }
      }

      p.currentX += (p.targetX - p.currentX) * 0.25;
      p.angle *= 0.9;
      
      // Update animation frame based on speed
      if (!p.isJumping && !p.isRolling && !p.hoverboard) {
        p.animFrame += state.speed * 0.05;
      } else {
        p.animFrame = 0;
      }

      if (state.activePowerUp === 'JETPACK') {
        p.y += (-350 - p.y) * 0.1;
        if (Math.random() > 0.5) createParticles(p.currentX, p.y + 20, '#ff9f43', 2);
      } else if (p.isJumping || p.y < 0) {
        p.y += p.vy;
        p.vy += GRAVITY;
        if (p.y >= 0) {
          p.y = 0; p.vy = 0; p.isJumping = false;
          state.cameraShake = state.player.stumble > 0 ? 10 : 2;
        }
      }

      if (p.isRolling) {
        p.rollTimer--;
        if (p.rollTimer <= 0) p.isRolling = false;
      }

      if (p.stumble > 0) p.stumble -= 0.005;

      if (state.activePowerUp) {
        state.powerUpTimer--;
        if (state.powerUpTimer <= 0) state.activePowerUp = null;
      }

      if (state.worldZ + 2500 > state.lastObstacleZ) {
        const isSky = state.activePowerUp === 'JETPACK';
        if (!isSky) {
          spawnObstacle(state.lastObstacleZ + 900 + Math.random() * 600);
        } else {
          for (let i = 0; i < 12; i++) {
            state.coins.push({
              lane: Math.floor(Math.random() * 3),
              z: state.lastObstacleZ + i * 120,
              y: -350
            });
          }
        }
        state.lastObstacleZ += 1800;
      }

      // Obstacles
      state.obstacles = state.obstacles.filter(obs => {
        if (obs.moving) obs.z -= obs.speed;
        const relZ = obs.z - state.worldZ;
        
        // Remove obstacles that are far behind or way ahead
        if (relZ < -500 || relZ > 5000) return false;
        
        if (relZ < 60 && relZ > -60 && obs.lane === p.lane) {
          const playerTop = p.y - (p.isRolling ? 35 : p.height);
          let collided = false;
          
          if (obs.type === 'TRAIN' && p.y > -obs.height + 15) collided = true;
          else if (obs.type === 'BARRIER_LOW' && p.y > -obs.height) collided = true;
          else if (obs.type === 'BARRIER_HIGH' && playerTop < -30) collided = true;

          if (collided) {
            if (p.hoverboard) {
              p.hoverboard = false;
              state.cameraShake = 25;
              createParticles(p.currentX, p.y, '#00d2ff', 30);
              playSound('HIT');
              return false;
            } else if (relZ > 10) {
              playSound('HIT');
              setGameState('GAMEOVER');
            } else {
              p.stumble = Math.min(1, p.stumble + 0.6);
              if (p.stumble >= 1) {
                playSound('HIT');
                setGameState('GAMEOVER');
              } else {
                playSound('HIT');
              }
              state.cameraShake = 15;
            }
          }
        }
        return relZ > -300;
      });

      state.coins = state.coins.filter(coin => {
        const relZ = coin.z - state.worldZ;
        
        // Remove coins that are far behind or way ahead
        if (relZ < -200 || relZ > 5000) return false;

        coin.angle = (coin.angle || 0) + 0.1;

        if (state.activePowerUp === 'MAGNET' && relZ < 700 && relZ > -50) {
          coin.lane += (p.lane - coin.lane) * 0.15;
          coin.y += (p.y - 40 - coin.y) * 0.15;
        }
        if (relZ < 60 && relZ > -60 && 
            Math.abs(LANES[coin.lane] - p.currentX) < 50 &&
            Math.abs(coin.y - (p.y - 40)) < 60) {
          setCoins(c => c + 1);
          playSound('COIN');
          
          // Combo System
          state.combo++;
          state.comboTimer = 120; // 2 seconds at 60fps
          state.multiplier = 1 + Math.floor(state.combo / 10) * 0.5;
          
          createParticles(p.currentX, p.y - 40, '#f1c40f', 5);
          return false;
        }
        return relZ > -150;
      });

      state.powerUps = state.powerUps.filter(pw => {
        const relZ = pw.z - state.worldZ;
        if (relZ < 60 && relZ > -60 && pw.lane === p.lane && Math.abs(pw.y - p.y) < 80) {
          state.activePowerUp = pw.type;
          state.powerUpTimer = 600;
          createParticles(p.currentX, p.y, '#00d2ff', 20);
          return false;
        }
        return relZ > -150;
      });

      state.particles.forEach(part => {
        part.x += part.vx; part.y += part.vy;
        part.life -= 0.02;
      });
      state.particles = state.particles.filter(p => p.life > 0);

      if (state.cameraShake > 0) state.cameraShake *= 0.85;
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const state = gameStateRef.current;
      const p = state.player;
      
      ctx.save();
      if (state.cameraShake > 1) {
        ctx.translate((Math.random()-0.5)*state.cameraShake, (Math.random()-0.5)*state.cameraShake);
      }

      const horizonY = canvas.height * 0.45;
      const getPerspective = (x, y, z) => {
        const baseScale = 250;
        // Clamp scale to avoid negative or infinite values when z approaches -baseScale
        const scale = Math.max(0, baseScale / (Math.max(1, baseScale + z)));
        const px = canvas.width / 2 + x * scale;
        const py = horizonY + (canvas.height - horizonY) * scale + y * scale;
        return { px, py, ps: scale };
      };

      // Draw Environment
      ctx.fillStyle = '#050510';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Cyberpunk Ground (Gravel/Ballast)
      const groundGrad = ctx.createLinearGradient(0, horizonY, 0, canvas.height);
      groundGrad.addColorStop(0, '#1a1a2e');
      groundGrad.addColorStop(1, '#16213e');
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, horizonY, canvas.width, canvas.height - horizonY);

      // Foggy Horizon
      const fogGrad = ctx.createLinearGradient(0, horizonY, 0, horizonY + 200);
      fogGrad.addColorStop(0, '#1a1a2e');
      fogGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, horizonY, canvas.width, 200);

      // Draw Gravel texture (Random dots) - Performance Optimized
      ctx.fillStyle = '#0f3460';
      const gravelSeed = Math.floor(state.worldZ / 500); // Only re-randomize every 500 units
      if (!state.gravelPoints || state.lastGravelSeed !== gravelSeed) {
        state.gravelPoints = Array.from({ length: 50 }, () => ({
          x: Math.random() * canvas.width,
          y: Math.random() * (canvas.height - horizonY)
        }));
        state.lastGravelSeed = gravelSeed;
      }
      state.gravelPoints.forEach(p => {
        ctx.fillRect(p.x, horizonY + p.y, 2, 2);
      });

      // Lane Rails & Sleepers (Realistic)
      LANES.forEach(lx => {
        // Rails
        ctx.strokeStyle = '#4e4e4e';
        ctx.lineWidth = 4;
        const r1 = getPerspective(lx - 70, 0, 0);
        const r2 = getPerspective(lx - 70, 0, 4000);
        const r3 = getPerspective(lx + 70, 0, 0);
        const r4 = getPerspective(lx + 70, 0, 4000);
        
        ctx.beginPath();
        ctx.moveTo(r1.px, r1.py); ctx.lineTo(r2.px, r2.py);
        ctx.moveTo(r3.px, r3.py); ctx.lineTo(r4.px, r4.py);
        ctx.stroke();

        // Shiny Rail Top
        ctx.strokeStyle = '#888';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(r1.px, r1.py); ctx.lineTo(r2.px, r2.py);
        ctx.moveTo(r3.px, r3.py); ctx.lineTo(r4.px, r4.py);
        ctx.stroke();

        // Wooden Sleepers
        for (let sz = 0; sz < 4000; sz += 120) {
          const szOff = (sz - (state.worldZ % 120));
          const sp1 = getPerspective(lx - 95, 0, szOff);
          const sp2 = getPerspective(lx + 95, 0, szOff);
          
          if (sp1.py > horizonY) {
            ctx.fillStyle = '#3a2618';
            const sW = 190 * sp1.ps;
            const sH = 15 * sp1.ps;
            ctx.fillRect(sp1.px, sp1.py - sH/2, sW, sH);
            
            // Sleeper detail (bolts)
            ctx.fillStyle = '#1a1a1a';
            ctx.fillRect(sp1.px + 15*sp1.ps, sp1.py - sH/2, 5*sp1.ps, sH);
            ctx.fillRect(sp1.px + sW - 20*sp1.ps, sp1.py - sH/2, 5*sp1.ps, sH);
          }
        }
      });

      // Side Buildings & Pillars (Parallax)
      for (let side = -1; side <= 1; side += 2) {
        // Buildings
        for (let bz = 0; bz < 4000; bz += 400) {
          const bzOff = (bz - (state.worldZ % 400));
          const pos = getPerspective(side * 650, 0, bzOff);
          const w = 400 * pos.ps;
          const h = 1000 * pos.ps;
          
          // Building Body
          ctx.fillStyle = '#1a1a2e';
          ctx.fillRect(pos.px - w/2, pos.py - h, w, h);
          
          // Neon signs from image
          if (bz % 800 === 0) {
            ctx.fillStyle = side === -1 ? '#ff00ff' : '#00ffff';
            ctx.shadowBlur = 15 * pos.ps;
            ctx.shadowColor = ctx.fillStyle;
            const signW = 150 * pos.ps;
            const signH = 60 * pos.ps;
            ctx.fillRect(pos.px - w/2 - 10*pos.ps, pos.py - h + 100*pos.ps, signW, signH);
            ctx.fillStyle = '#fff';
            ctx.font = `bold ${14 * pos.ps}px Orbitron`;
            ctx.fillText(side === -1 ? "CoffeeOS" : "COREON", pos.px - w/2 + 10*pos.ps, pos.py - h + 140*pos.ps);
            ctx.shadowBlur = 0;
          }

          // Windows - Performance Optimized
          ctx.fillStyle = '#16213e';
          const winSeed = Math.floor(bz / 400);
          for (let row = 0; row < 5; row++) {
            for (let col = 0; col < 2; col++) {
              // Deterministic "random" based on building position
              if ((winSeed * (row + 1) * (col + 1)) % 7 > 2) {
                ctx.fillStyle = (winSeed + row + col) % 13 === 0 ? '#f1c40f' : '#0f3460';
                ctx.fillRect(pos.px - w/2 + (40 + col*180)*pos.ps, pos.py - h + (80 + row*180)*pos.ps, 120*pos.ps, 100*pos.ps);
              }
            }
          }
        }
        
        // Overhead Power Structures (Wires/Bars)
        for (let pz = 0; pz < 4000; pz += 600) {
          const pzOff = (pz - (state.worldZ % 600));
          const pos = getPerspective(0, -450, pzOff); // Moved higher from -350 to -450
          const w = 1500 * pos.ps;
          
          // Make structures more transparent when not flying to avoid obstructing view
          const isFlying = state.activePowerUp === 'JETPACK';
          ctx.globalAlpha = isFlying ? 1.0 : 0.2;
          ctx.strokeStyle = '#2f3542';
          ctx.lineWidth = 6 * pos.ps;
          
          ctx.beginPath();
          ctx.moveTo(pos.px - w/2, pos.py); ctx.lineTo(pos.px + w/2, pos.py); // Crossbar
          ctx.stroke();
          
          // Vertical supports
          const s1 = getPerspective(side * 550, 0, pzOff);
          ctx.beginPath();
          ctx.moveTo(s1.px, s1.py); ctx.lineTo(s1.px, pos.py);
          ctx.stroke();
          
          ctx.globalAlpha = 1.0;
        }
      }

      // Draw Obstacles
      [...state.obstacles].sort((a,b) => b.z - a.z).forEach(obs => {
        const relZ = obs.z - state.worldZ;
        if (relZ < -500 || relZ > 4000) return;
        const pos = getPerspective(LANES[obs.lane], obs.y, relZ);
        const w = obs.width * pos.ps;
        const h = obs.height * pos.ps;

        if (obs.type === 'TRAIN') {
          // Train Body (Detailed like the image)
          ctx.fillStyle = obs.color;
          ctx.fillRect(pos.px - w/2, pos.py - h, w, h);
          
          // Front of train (Darker face with lights)
          ctx.fillStyle = 'rgba(0,0,0,0.4)';
          ctx.fillRect(pos.px - w/2, pos.py - h, w, h * 0.15);
          
          // Windows
          ctx.fillStyle = '#1e272e';
          const winW = w * 0.2;
          const winH = h * 0.2;
          for (let i = 0; i < 3; i++) {
            ctx.fillRect(pos.px - w/2 + (0.1 + i*0.3)*w, pos.py - h + 0.2*h, winW, winH);
          }
          
          // Side Doors
          ctx.fillStyle = 'rgba(0,0,0,0.2)';
          ctx.fillRect(pos.px - w/2 + 0.05*w, pos.py - h + 0.1*h, w*0.05, h*0.8);
          ctx.fillRect(pos.px + w/2 - 0.1*w, pos.py - h + 0.1*h, w*0.05, h*0.8);

          // Headlights (Glowing red/orange)
          ctx.fillStyle = '#ff4757';
          ctx.shadowBlur = 10 * pos.ps;
          ctx.shadowColor = '#ff4757';
          ctx.beginPath();
          ctx.arc(pos.px - w/4, pos.py - h*0.1, Math.max(0, 8*pos.ps), 0, Math.PI*2);
          ctx.arc(pos.px + w/4, pos.py - h*0.1, Math.max(0, 8*pos.ps), 0, Math.PI*2);
          ctx.fill();
          ctx.shadowBlur = 0;
        } else if (obs.type.includes('BARRIER')) {
          // Yellow/Black Striped Barrier from image
          ctx.fillStyle = '#fbc531'; // Yellow
          ctx.fillRect(pos.px - w/2, pos.py - h, w, h);
          
          ctx.save();
          ctx.beginPath();
          ctx.rect(pos.px - w/2, pos.py - h, w, h);
          ctx.clip();
          ctx.fillStyle = '#1e272e'; // Black stripes
          for (let i = -5; i < 10; i++) {
            ctx.beginPath();
            ctx.moveTo(pos.px - w/2 + i*40*pos.ps, pos.py);
            ctx.lineTo(pos.px - w/2 + (i*40 + 20)*pos.ps, pos.py);
            ctx.lineTo(pos.px - w/2 + (i*40 + 40)*pos.ps, pos.py - h);
            ctx.lineTo(pos.px - w/2 + (i*40 + 20)*pos.ps, pos.py - h);
            ctx.fill();
          }
          ctx.restore();
          
          // Legs for low barrier
          if (obs.type === 'BARRIER_LOW') {
            ctx.fillStyle = '#2f3542';
            ctx.fillRect(pos.px - w/2, pos.py - 10*pos.ps, 8*pos.ps, 10*pos.ps);
            ctx.fillRect(pos.px + w/2 - 8*pos.ps, pos.py - 10*pos.ps, 8*pos.ps, 10*pos.ps);
          }
        } else if (obs.type === 'TUNNEL') {
          // Cyberpunk Tunnel Pipe
          ctx.fillStyle = '#1a1a2e';
          ctx.beginPath();
          ctx.arc(pos.px, pos.py - h/2, Math.max(0, w/2), Math.PI, 0);
          ctx.fill();
          ctx.strokeStyle = '#00d2ff';
          ctx.lineWidth = 6 * pos.ps;
          ctx.stroke();
        }
      });

      // Draw Coins
      state.coins.forEach(coin => {
        const relZ = coin.z - state.worldZ;
        if (relZ < 0 || relZ > 2500) return;
        const pos = getPerspective(LANES[coin.lane], coin.y, relZ);
        const s = 18 * pos.ps;
        
        ctx.save();
        ctx.translate(pos.px, pos.py);
        // Coin Rotation Effect
        const spinScale = Math.cos(coin.angle);
        ctx.scale(Math.abs(spinScale), 1);
        
        // Neon Gold Coin
        ctx.fillStyle = '#f1c40f';
        ctx.shadowBlur = 10 * pos.ps;
        ctx.shadowColor = '#f1c40f';
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(0, s), 0, Math.PI*2);
        ctx.fill();
        
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2 * pos.ps;
        ctx.stroke();

        // Inner Detail
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(0, s * 0.6), 0, Math.PI*2);
        ctx.stroke();

        ctx.restore();
        ctx.shadowBlur = 0;
      });

      // Draw PowerUps
      state.powerUps.forEach(pw => {
        const relZ = pw.z - state.worldZ;
        if (relZ < 0 || relZ > 2500) return;
        const pos = getPerspective(LANES[pw.lane], pw.y, relZ);
        const s = 30 * pos.ps;
        ctx.fillStyle = '#00d2ff';
        ctx.save();
        ctx.translate(pos.px, pos.py);
        ctx.rotate(Date.now() * 0.005);
        ctx.fillRect(-s, -s, s*2, s*2);
        ctx.restore();
        ctx.fillStyle = '#fff';
        ctx.font = `bold ${16 * pos.ps}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText(pw.type[0], pos.px, pos.py + 6*pos.ps);
      });

      // Particles
      state.particles.forEach(part => {
        const pos = getPerspective(part.x, part.y, 100);
        ctx.fillStyle = part.color;
        ctx.globalAlpha = part.life;
        ctx.fillRect(pos.px, pos.py, 4, 4);
      });
      ctx.globalAlpha = 1.0;

      // Motion Blur Effect (during lane switch or high speed)
      if (Math.abs(p.targetX - p.currentX) > 10 || state.speed > 25) {
        ctx.fillStyle = 'rgba(0, 210, 255, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Draw Player
      const playerPos = getPerspective(p.currentX, p.y, 100);
      const pw = p.width * playerPos.ps;
      const ph = (p.isRolling ? p.height/2 : p.height) * playerPos.ps;

      ctx.save();
      // Body Bobbing while running
      const bob = (!p.isJumping && !p.isRolling && !p.hoverboard) ? Math.sin(p.animFrame * 2) * 3 * playerPos.ps : 0;
      ctx.translate(playerPos.px, playerPos.py + bob);
      ctx.rotate(p.angle);

      // Hoverboard (Enhanced from image)
      if (p.hoverboard) {
        // Board Body
        const boardW = pw * 1.8;
        ctx.fillStyle = '#00d2ff';
        ctx.shadowBlur = 15 * playerPos.ps;
        ctx.shadowColor = '#00d2ff';
        ctx.fillRect(-boardW/2, -5, boardW, 10 * playerPos.ps);
        
        // Neon Strips on board
        ctx.fillStyle = '#ff00ff';
        ctx.fillRect(-boardW/2 + 10*playerPos.ps, -2, 20*playerPos.ps, 4);
        ctx.fillRect(boardW/2 - 30*playerPos.ps, -2, 20*playerPos.ps, 4);

        // Flame Jets (Blue)
        ctx.fillStyle = 'rgba(0, 210, 255, 0.6)';
        for (let i = 0; i < 2; i++) {
          const jx = (i === 0 ? -boardW/4 : boardW/4);
          ctx.beginPath();
          ctx.moveTo(jx - 5*playerPos.ps, 5);
          ctx.lineTo(jx + 5*playerPos.ps, 5);
          ctx.lineTo(jx, 30*playerPos.ps + Math.random()*15*playerPos.ps);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
      }

      // Procedural Running Animation (Limbs)
      if (!p.isRolling && !p.hoverboard) {
        const limbSwing = Math.sin(p.animFrame) * 20 * playerPos.ps;
        
        // Legs (Jeans/Pants)
        ctx.fillStyle = '#2f3542';
        ctx.fillRect(-pw/2 + 5*playerPos.ps, -10, 10*playerPos.ps, limbSwing > 0 ? 10*playerPos.ps : 15*playerPos.ps);
        ctx.fillRect(pw/2 - 15*playerPos.ps, -10, 10*playerPos.ps, limbSwing < 0 ? 10*playerPos.ps : 15*playerPos.ps);

        // Arms (Shirt sleeves)
        ctx.fillStyle = '#fff';
        ctx.save();
        ctx.translate(-pw/2 - 5*playerPos.ps, -ph + 25*playerPos.ps);
        ctx.rotate(-limbSwing * 0.05);
        ctx.fillRect(0, 0, 8*playerPos.ps, 25*playerPos.ps);
        ctx.restore();
        ctx.save();
        ctx.translate(pw/2 - 3*playerPos.ps, -ph + 25*playerPos.ps);
        ctx.rotate(limbSwing * 0.05);
        ctx.fillRect(0, 0, 8*playerPos.ps, 25*playerPos.ps);
        ctx.restore();
      }

      // Barista Runner Body (Detailed from image)
      ctx.fillStyle = '#fff'; // White Shirt
      ctx.fillRect(-pw/2, -ph, pw, ph); 
      
      // Suspenders (Dark brown/black)
      ctx.fillStyle = '#1e272e';
      ctx.fillRect(-pw/2 + 5*playerPos.ps, -ph, 6*playerPos.ps, ph);
      ctx.fillRect(pw/2 - 11*playerPos.ps, -ph, 6*playerPos.ps, ph);
      
      // Pants (Blue/Dark grey)
      ctx.fillStyle = '#2f3542';
      ctx.fillRect(-pw/2, -ph/2, pw, ph/2);

      // Beanie Hat (Grey/Dark)
      ctx.fillStyle = '#3d3d3d';
      ctx.beginPath();
      ctx.ellipse(0, -ph - 15*playerPos.ps, pw/2, 20*playerPos.ps, 0, 0, Math.PI*2);
      ctx.fill();
      
      // Face
      ctx.fillStyle = '#ffdbac';
      ctx.fillRect(-pw/3, -ph - 10*playerPos.ps, pw/1.5, 10*playerPos.ps);

      // Jetpack
      if (state.activePowerUp === 'JETPACK') {
        ctx.fillStyle = '#57606f';
        ctx.fillRect(-pw/2 - 10, -ph + 10, 10, 40);
        ctx.fillRect(pw/2, -ph + 10, 10, 40);
        // Fire
        ctx.fillStyle = '#ff9f43';
        ctx.fillRect(-pw/2 - 8, -ph + 50, 6, 20 + Math.random()*10);
        ctx.fillRect(pw/2 + 2, -ph + 50, 6, 20 + Math.random()*10);
      }

      ctx.restore();

      // Police Inspector (Chaser)
      if (p.stumble > 0) {
        const policeZ = 120 + (1 - p.stumble) * 400;
        const polPos = getPerspective(p.currentX, 0, policeZ);
        const polW = p.width * polPos.ps;
        const polH = p.height * polPos.ps;
        
        ctx.save();
        // Chaser Running Animation
        const chaserBob = Math.sin(p.animFrame * 2.5) * 4 * polPos.ps;
        const chaserLimb = Math.sin(p.animFrame * 1.2) * 20 * polPos.ps;
        
        ctx.translate(polPos.px, polPos.py + chaserBob);
        
        // Chaser Body
        ctx.fillStyle = '#0a3d62';
        ctx.fillRect(-polW/2, -polH, polW, polH);
        
        // Chaser Legs
        ctx.fillStyle = '#1e272e';
        ctx.fillRect(-polW/2 + 5*polPos.ps, -5, 10*polPos.ps, chaserLimb > 0 ? 10*polPos.ps : 15*polPos.ps);
        ctx.fillRect(polW/2 - 15*polPos.ps, -5, 10*polPos.ps, chaserLimb < 0 ? 10*polPos.ps : 15*polPos.ps);
        
        ctx.fillStyle = '#fbc531'; // Badge
        ctx.fillRect(-polW/4, -polH + 15*polPos.ps, polW/2, 8*polPos.ps);
        
        // Dog (Animated)
        ctx.save();
        const dogBob = Math.sin(p.animFrame * 3) * 5 * polPos.ps;
        ctx.translate(polW/2 + 10*polPos.ps, dogBob);
        ctx.fillStyle = '#535c68';
        ctx.fillRect(0, -30*polPos.ps, 40*polPos.ps, 25*polPos.ps); // Dog body
        // Dog Legs
        ctx.fillRect(5*polPos.ps, -5*polPos.ps, 8*polPos.ps, 10*polPos.ps);
        ctx.fillRect(25*polPos.ps, -5*polPos.ps, 8*polPos.ps, 10*polPos.ps);
        ctx.restore();
        
        ctx.restore();
      }

      ctx.restore();

    };

    const gameLoop = () => {
      if (gameState !== 'PLAYING') return;
      update();
      draw();
      animationFrameId = requestAnimationFrame(gameLoop);
    };

    const resize = () => {
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener('resize', resize);
    resize();
    
    if (gameState === 'PLAYING') {
      animationFrameId = requestAnimationFrame(gameLoop);
    } else {
      draw();
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [gameState]);

  const getPowerUpColor = (type) => {
    switch(type) {
      case 'MAGNET': return '#f1c40f';
      case 'SNEAKERS': return '#ff4757';
      case 'JETPACK': return '#ff9f43';
      case 'MULTIPLIER': return '#2ecc71';
      default: return '#00d2ff';
    }
  };

  return (
    <Container>
      <GameUI>
        <ScoreSection>
          <ScoreBar>
            <span className="icon">🏆</span>
            <span className="value">{Math.floor(score).toLocaleString()}</span>
          </ScoreBar>
          <MultiplierBar progress={Math.min(100, (gameStateRef.current.combo / 20) * 100)} />
          <div style={{ color: '#00d2ff', fontSize: '14px' }}>MULTIPLIER x{gameStateRef.current.multiplier.toFixed(1)}</div>
        </ScoreSection>

        <StatsSection>
          <StatIcon color="#f1c40f">
            <span>🪙</span>
            <span>{coins}</span>
          </StatIcon>
          <StatIcon color="#00ffff">
            <span>🛹</span>
            <span>{gameStateRef.current.player.hoverboard ? 1 : 0}</span>
          </StatIcon>
          {gameStateRef.current.activePowerUp && (
            <StatIcon color="#ff00ff">
              <span>⚡</span>
              <span>{gameStateRef.current.activePowerUp}</span>
            </StatIcon>
          )}
        </StatsSection>
      </GameUI>

      <GameCanvas ref={canvasRef} />

      <AnimatePresence>
        {gameState === 'START' && (
          <Message
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
          >
            <h1 style={{ color: '#00d2ff', marginBottom: 10, fontSize: '32px' }}>NEON SURFERS</h1>
            <p style={{ color: '#888', marginBottom: 30, lineHeight: '1.6' }}>
              LEFT/RIGHT: SWITCH LANE<br/>
              UP: JUMP | DOWN: ROLL<br/>
              ENTER: HOVERBOARD
            </p>
            <StartButton onClick={startGame}>INITIALIZE RUN</StartButton>
          </Message>
        )}

        {gameState === 'GAMEOVER' && (
          <Message
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <h1 style={{ color: '#ff0055', marginBottom: 10 }}>CONNECTION LOST</h1>
            <h2 style={{ color: '#fff', marginBottom: 20 }}>SCORE: {score}</h2>
            <StartButton onClick={startGame}>REBOOT SYSTEM</StartButton>
          </Message>
        )}
      </AnimatePresence>
    </Container>
  );
};

export default SubwaySurfers;
