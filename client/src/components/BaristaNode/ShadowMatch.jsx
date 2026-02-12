import React, { useState, useEffect, useRef, useCallback } from 'react';
import styled, { keyframes } from 'styled-components';

const Container = styled.div`
  width: 600px;
  height: 400px;
  background: #0d0d1a;
  position: relative;
  overflow: hidden;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  user-select: none;
  cursor: pointer;
  border: 4px solid #333;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.5);
`;

const Canvas = styled.canvas`
  width: 100%;
  height: 100%;
  display: block;
`;

const HUD = styled.div`
  position: absolute;
  top: 20px;
  left: 20px;
  right: 20px;
  display: flex;
  justify-content: space-between;
  pointer-events: none;
  z-index: 10;
`;

const Stat = styled.div`
  color: #fff;
  background: rgba(0, 0, 0, 0.7);
  padding: 10px 20px;
  border-radius: 12px;
  border: 2px solid #4ecdc4;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 80px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.3);
`;

const Label = styled.div`
  font-size: 10px;
  text-transform: uppercase;
  color: #4ecdc4;
  font-weight: bold;
  letter-spacing: 1px;
`;

const Value = styled.div`
  font-size: 24px;
  font-weight: 900;
  text-shadow: 2px 2px 0px #000;
`;

const Overlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 100;
  color: #fff;
  text-align: center;
  backdrop-filter: blur(5px);
`;

const Title = styled.h2`
  color: #a2ff00;
  text-transform: uppercase;
  letter-spacing: 6px;
  margin-bottom: 10px;
  font-size: 42px;
  text-shadow: 4px 4px 0px #2c3e50, 0 0 20px rgba(162, 255, 0, 0.5);
`;

const Button = styled.button`
  background: #a2ff00;
  border: none;
  color: #000;
  padding: 15px 40px;
  font-size: 20px;
  font-weight: 900;
  text-transform: uppercase;
  cursor: pointer;
  transition: all 0.2s;
  margin-top: 20px;
  border-radius: 50px;
  box-shadow: 0 6px 0 #6db300;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 0 #6db300;
    background: #b4ff33;
  }
  
  &:active {
    transform: translateY(4px);
    box-shadow: 0 2px 0 #6db300;
  }
`;

const PowerUpBanner = styled.div`
  position: absolute;
  top: 100px;
  left: 50%;
  transform: translateX(-50%);
  background: ${props => props.color || '#ffce00'};
  color: #000;
  font-weight: 900;
  padding: 10px 30px;
  border-radius: 10px;
  font-size: 24px;
  text-transform: uppercase;
  box-shadow: 0 0 30px ${props => props.color || '#ffce00'};
  z-index: 20;
  display: ${props => props.active ? 'block' : 'none'};
  animation: ${keyframes`0% { transform: translateX(-50%) scale(0); } 10% { transform: translateX(-50%) scale(1.2); } 15% { transform: translateX(-50%) scale(1); }`} 0.5s ease-out;
`;

const GAME_WIDTH = 600;
const GAME_HEIGHT = 400;
const GROUND_Y = 340;
const INITIAL_X = 120;
const GRAVITY = 0.6;
const JUMP_FORCE = -11;
const MAX_JUMP_TIME = 18;

const ZombieMatch = () => {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('START'); // START, PLAYING, GAMEOVER
  const [score, setScore] = useState(0);
  const [zombieCount, setZombieCount] = useState(1);
  const [powerUp, setPowerUp] = useState(null); // null, 'TSUNAMI', 'NINJA', 'UFO'
  
  const gameStateRef = useRef({
    zombies: [{ 
      x: INITIAL_X, 
      y: GROUND_Y, 
      vy: 0, 
      isJumping: false, 
      jumpTime: 0, 
      squash: 1, 
      stretch: 1,
      angle: 0,
      jumps: 0
    }],
    obstacles: [],
    civilians: [],
    bonusBoxes: [],
    particles: [],
    groundX: 0,
    distance: 0,
    speed: 5,
    powerUpTimer: 0,
    isSpacePressed: false,
    frame: 0,
    cameraShake: 0,
    parallaxLayers: [
      { x: 0, speed: 0.2, color: '#1a1a2e' }, // Far buildings
      { x: 0, speed: 0.5, color: '#16213e' }, // Mid buildings
      { x: 0, speed: 1.0, color: '#0f3460' }  // Near street
    ]
  });

  const requestRef = useRef();

  const spawnObstacle = useCallback(() => {
    const state = gameStateRef.current;
    const rand = Math.random();
    let type, width, height, requiredCount;

    if (rand < 0.4) {
      type = 'TRASH'; width = 30; height = 30; requiredCount = 1;
    } else if (rand < 0.7) {
      type = 'CAR'; width = 60; height = 40; requiredCount = 4;
    } else if (rand < 0.9) {
      type = 'BUS'; width = 120; height = 60; requiredCount = 8;
    } else {
      type = 'PLANE'; width = 160; height = 70; requiredCount = 16;
    }

    state.obstacles.push({
      x: GAME_WIDTH + 100,
      y: GROUND_Y - height,
      width, height, type, requiredCount,
      active: true,
      shake: 0
    });
  }, []);

  const spawnCivilian = useCallback(() => {
    gameStateRef.current.civilians.push({
      x: GAME_WIDTH + 100,
      y: GROUND_Y - 30,
      width: 20,
      height: 30,
      active: true,
      animFrame: 0
    });
  }, []);

  const spawnBonusBox = useCallback(() => {
    gameStateRef.current.bonusBoxes.push({
      x: GAME_WIDTH + 100,
      y: GROUND_Y - 120,
      size: 40,
      active: true
    });
  }, []);

  const createParticles = (x, y, color, count = 15) => {
    for (let i = 0; i < count; i++) {
      gameStateRef.current.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 12,
        vy: (Math.random() - 0.5) * 12,
        size: Math.random() * 6 + 2,
        life: 1.0,
        color,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.2
      });
    }
  };

  const update = () => {
    const state = gameStateRef.current;
    if (gameState !== 'PLAYING') return;

    state.frame++;
    state.distance += state.speed;
    state.speed = 5 + Math.min(5, state.distance / 5000);

    // Parallax update
    state.parallaxLayers.forEach(layer => {
      layer.x = (layer.x - state.speed * layer.speed) % GAME_WIDTH;
    });
    state.groundX = (state.groundX - state.speed) % GAME_WIDTH;

    // Camera Shake decay
    if (state.cameraShake > 0) state.cameraShake *= 0.9;

    // Update Zombies
    const jumpRequested = state.isSpacePressed;
    state.zombies.forEach((z, index) => {
      const targetX = INITIAL_X - index * 12;
      z.x += (targetX - z.x) * 0.1;

      // Special power-up logic
      if (state.powerUp === 'UFO') {
        z.vy = Math.sin(state.frame * 0.1) * 2;
        z.y = GROUND_Y - 80 + z.vy;
      } else if (state.powerUp === 'TSUNAMI') {
        z.y = GROUND_Y - 40 + Math.sin(state.frame * 0.2 + index * 0.5) * 10;
        z.vy = 0;
      } else {
        // Check if standing on an obstacle
        let onObstacle = false;
        state.obstacles.forEach(obs => {
          if (!obs.active) return;
          const zSize = 30;
          // Only check if zombie is falling or standing
          if (z.vy >= 0 && 
              z.x < obs.x + obs.width && z.x + zSize > obs.x && 
              z.y <= obs.y + 5 && z.y >= obs.y - 5) {
            z.y = obs.y;
            z.vy = 0;
            z.isJumping = false;
            z.jumps = 0;
            onObstacle = true;
          }
        });

        // Jump Logic
        if (jumpRequested) {
          if (!z.isJumping) {
            z.isJumping = true;
            z.vy = JUMP_FORCE;
            z.jumpTime = 0;
            z.jumps = 1;
            z.stretch = 1.4; z.squash = 0.7;
          } else if (z.jumpTime < MAX_JUMP_TIME) {
            z.vy -= 0.4;
            z.jumpTime++;
          }
        }

        if (!onObstacle) {
          z.vy += GRAVITY;
          z.y += z.vy;

          if (z.y >= GROUND_Y) {
            if (z.isJumping) {
              state.cameraShake = Math.min(10, state.zombies.length > 10 ? 8 : 2);
              z.squash = 1.4; z.stretch = 0.7;
            }
            z.y = GROUND_Y;
            z.vy = 0;
            z.isJumping = false;
            z.jumps = 0;
          }
        }
      }

      // Squash and stretch decay
      z.squash += (1 - z.squash) * 0.2;
      z.stretch += (1 - z.stretch) * 0.2;
      z.angle = z.vy * 0.05;
    });

    // Spawn Logic
    if (state.frame % Math.floor(120 / (state.speed/5)) === 0) spawnObstacle();
    if (state.frame % 90 === 0) spawnCivilian();
    if (state.frame % 600 === 0) spawnBonusBox();

    // Collisions
    state.obstacles.forEach(obs => {
      obs.x -= state.speed;
      if (!obs.active) return;

      state.zombies.forEach((z, idx) => {
        if (!obs.active) return;
        const zSize = 30;
        if (z.x < obs.x + obs.width && z.x + zSize > obs.x && 
            z.y > obs.y + 5 && z.y - zSize < obs.y + obs.height) {
          
          if (state.powerUp === 'TSUNAMI' || state.zombies.length >= obs.requiredCount) {
            obs.active = false;
            createParticles(obs.x + obs.width/2, obs.y + obs.height/2, '#ff6b6b', 20);
            state.cameraShake = 10;
            setScore(s => s + 100);
          } else {
            // Lose zombies
            state.zombies.splice(idx, 1);
            createParticles(z.x, z.y, '#a2ff00', 10);
            if (state.zombies.length === 0) setGameState('GAMEOVER');
          }
        }
      });
    });

    // Civilian interaction
    state.civilians.forEach(c => {
      c.x -= state.speed;
      if (!c.active) return;

      // UFO attraction
      if (state.powerUp === 'UFO') {
        const dx = INITIAL_X - c.x;
        const dy = (GROUND_Y - 80) - c.y;
        if (Math.abs(dx) < 200) {
          c.y += dy * 0.1;
          c.x += dx * 0.1;
        }
      }

      state.zombies.forEach(z => {
        if (!c.active) return;
        const dx = z.x - c.x;
        const dy = (z.y - 15) - (c.y + 15);
        if (Math.sqrt(dx*dx + dy*dy) < 40) {
          c.active = false;
          createParticles(c.x, c.y, '#fff', 5);
          state.zombies.push({ 
            x: c.x, y: c.y, vy: -5, isJumping: true, jumpTime: 0, 
            squash: 1, stretch: 1, angle: 0, jumps: 0 
          });
          setZombieCount(state.zombies.length);
          setScore(s => s + 50);
        }
      });
    });

    // Bonus Box
    state.bonusBoxes.forEach(box => {
      box.x -= state.speed;
      if (!box.active) return;

      state.zombies.forEach(z => {
        if (!box.active) return;
        const dx = z.x - box.x;
        const dy = (z.y - 15) - (box.y + 20);
        if (Math.sqrt(dx*dx + dy*dy) < 40) {
          box.active = false;
          const types = ['TSUNAMI', 'NINJA', 'UFO'];
          const type = types[Math.floor(Math.random() * types.length)];
          setPowerUp(type);
          state.powerUp = type;
          state.powerUpTimer = 600; // 10s
          createParticles(box.x, box.y, '#ffce00', 20);
        }
      });
    });

    if (state.powerUpTimer > 0) {
      state.powerUpTimer--;
      if (state.powerUpTimer === 0) {
        setPowerUp(null);
        state.powerUp = null;
      }
    }

    // Particles
    state.particles.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy;
      p.vy += 0.3; p.life -= 0.02;
      p.rot += p.vr;
      if (p.life <= 0) state.particles.splice(i, 1);
    });

    state.obstacles = state.obstacles.filter(o => o.x > -200);
    state.civilians = state.civilians.filter(c => c.x > -100);
    state.bonusBoxes = state.bonusBoxes.filter(b => b.x > -100);

    setScore(s => s + 1);
    draw();
    requestRef.current = requestAnimationFrame(update);
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const state = gameStateRef.current;

    ctx.save();
    // Camera Shake
    if (state.cameraShake > 0) {
      ctx.translate((Math.random() - 0.5) * state.cameraShake, (Math.random() - 0.5) * state.cameraShake);
    }

    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Parallax Background
    state.parallaxLayers.forEach(layer => {
      ctx.fillStyle = layer.color;
      for (let i = 0; i < 3; i++) {
        const x = layer.x + i * GAME_WIDTH;
        ctx.fillRect(x, 100, GAME_WIDTH, GROUND_Y - 100);
        // Draw some simple neon windows
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        for(let j=0; j<5; j++) ctx.fillRect(x + 50 + j*100, 150, 30, 40);
        ctx.fillStyle = layer.color;
      }
    });

    // Ground
    ctx.fillStyle = '#0a0a12';
    ctx.fillRect(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y);
    ctx.strokeStyle = '#4ecdc4';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(GAME_WIDTH, GROUND_Y);
    ctx.stroke();

    // Tsunami Wave
    if (state.powerUp === 'TSUNAMI') {
      ctx.fillStyle = 'rgba(78, 205, 196, 0.6)';
      ctx.beginPath();
      ctx.moveTo(0, GAME_HEIGHT);
      for(let i=0; i<=GAME_WIDTH; i+=20) {
        const y = GROUND_Y - 80 + Math.sin(state.frame*0.1 + i*0.02) * 20;
        ctx.lineTo(i, y);
      }
      ctx.lineTo(GAME_WIDTH, GAME_HEIGHT);
      ctx.fill();
    }

    // Obstacles
    state.obstacles.forEach(obs => {
      ctx.save();
      ctx.translate(obs.x + obs.width/2, obs.y + obs.height/2);
      
      if (obs.type === 'TRASH') {
        ctx.fillStyle = '#95a5a6';
        ctx.fillRect(-15, -15, 30, 30);
        ctx.fillStyle = '#7f8c8d';
        ctx.fillRect(-15, -15, 30, 5);
      } else if (obs.type === 'CAR') {
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(-30, -15, 60, 30);
        ctx.fillStyle = '#34495e';
        ctx.fillRect(-20, -25, 40, 15);
        ctx.fillStyle = '#000';
        ctx.beginPath(); ctx.arc(-20, 15, 8, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(20, 15, 8, 0, Math.PI*2); ctx.fill();
      } else if (obs.type === 'BUS') {
        ctx.fillStyle = '#f1c40f';
        ctx.fillRect(-60, -30, 120, 60);
        ctx.fillStyle = '#3498db';
        for(let i=0; i<4; i++) ctx.fillRect(-50 + i*25, -20, 20, 20);
      } else if (obs.type === 'PLANE') {
        ctx.fillStyle = '#ecf0f1';
        ctx.fillRect(-80, -20, 160, 40);
        ctx.fillRect(-20, -40, 40, 80); // Wings
      }

      // Requirement text
      if (obs.active) {
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`x${obs.requiredCount}`, 0, -obs.height/2 - 10);
      }
      ctx.restore();
    });

    // Civilians
    state.civilians.forEach(c => {
      ctx.save();
      ctx.translate(c.x + 10, c.y + 15);
      // Human shape
      ctx.fillStyle = '#f39c12';
      ctx.fillRect(-8, -15, 16, 25);
      ctx.fillStyle = '#000';
      ctx.fillRect(-4, -10, 2, 2); ctx.fillRect(2, -10, 2, 2);
      // Bubble
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(0, -25, 8, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#000';
      ctx.font = '10px Arial'; ctx.textAlign = 'center';
      ctx.fillText('?', 0, -22);
      ctx.restore();
    });

    // Bonus Boxes
    state.bonusBoxes.forEach(box => {
      ctx.save();
      ctx.translate(box.x + 20, box.y + 20);
      ctx.rotate(state.frame * 0.05);
      ctx.fillStyle = '#ffce00';
      ctx.fillRect(-20, -20, 40, 40);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.strokeRect(-18, -18, 36, 36);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 24px Arial'; ctx.textAlign = 'center';
      ctx.fillText('?', 0, 8);
      ctx.restore();
    });

    // Zombies
    state.zombies.forEach((z, i) => {
      ctx.save();
      ctx.translate(z.x + 15, z.y);
      ctx.rotate(z.angle);
      ctx.scale(z.squash, z.stretch);

      // Body
      ctx.fillStyle = '#a2ff00';
      if (state.powerUp === 'NINJA') ctx.fillStyle = '#2c3e50';
      ctx.fillRect(-15, -30, 30, 30);
      
      // Eyes
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-8, -20, 6, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(8, -20, 6, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.arc(-8, -20, 2, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(8, -20, 2, 0, Math.PI*2); ctx.fill();

      // Mouth
      ctx.fillStyle = '#000';
      ctx.fillRect(-10, -10, 20, 5);

      if (state.powerUp === 'NINJA') {
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(-15, -25, 30, 5); // Headband
      }
      if (state.powerUp === 'UFO') {
        ctx.strokeStyle = '#00f2ff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -15, 25, 0, Math.PI*2); ctx.stroke();
      }

      ctx.restore();
    });

    // Particles
    state.particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
      ctx.restore();
    });

    ctx.restore();
  };

  const startGame = () => {
    setGameState('PLAYING');
    setScore(0);
    setZombieCount(1);
    setPowerUp(null);
    gameStateRef.current = {
      ...gameStateRef.current,
      zombies: [{ x: INITIAL_X, y: GROUND_Y, vy: 0, isJumping: false, jumpTime: 0, squash: 1, stretch: 1, angle: 0, jumps: 0 }],
      obstacles: [],
      civilians: [],
      bonusBoxes: [],
      particles: [],
      groundX: 0,
      distance: 0,
      speed: 5,
      powerUpTimer: 0,
      frame: 0,
      cameraShake: 0
    };
  };

  useEffect(() => {
    if (gameState === 'PLAYING') {
      requestRef.current = requestAnimationFrame(update);
    } else {
      cancelAnimationFrame(requestRef.current);
    }
    return () => cancelAnimationFrame(requestRef.current);
  }, [gameState]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        gameStateRef.current.isSpacePressed = true;
        if (gameState !== 'PLAYING') startGame();
        
        // Ninja Double Jump
        if (gameState === 'PLAYING' && gameStateRef.current.powerUp === 'NINJA') {
          gameStateRef.current.zombies.forEach(z => {
            if (z.jumps < 2) {
              z.vy = JUMP_FORCE;
              z.jumps++;
              z.stretch = 1.4; z.squash = 0.7;
            }
          });
        }
      }
    };
    const handleKeyUp = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        gameStateRef.current.isSpacePressed = false;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState]);

  return (
    <Container onMouseDown={() => {
      gameStateRef.current.isSpacePressed = true;
      if (gameState !== 'PLAYING') startGame();
      // Ninja Double Jump for mouse click
      if (gameState === 'PLAYING' && gameStateRef.current.powerUp === 'NINJA') {
        gameStateRef.current.zombies.forEach(z => {
          if (z.jumps < 2) {
            z.vy = JUMP_FORCE;
            z.jumps++;
            z.stretch = 1.4; z.squash = 0.7;
          }
        });
      }
    }} onMouseUp={() => gameStateRef.current.isSpacePressed = false}>
      <HUD>
        <Stat>
          <Label>Zombies</Label>
          <Value style={{ color: '#a2ff00' }}>{zombieCount}</Value>
        </Stat>
        <Stat>
          <Label>Distance</Label>
          <Value>{Math.floor(score / 10)}m</Value>
        </Stat>
      </HUD>

      <Canvas ref={canvasRef} width={GAME_WIDTH} height={GAME_HEIGHT} />

      <PowerUpBanner active={powerUp === 'TSUNAMI'} color="#4ecdc4">
        🌊 TSUNAMI MODE!
      </PowerUpBanner>
      <PowerUpBanner active={powerUp === 'NINJA'} color="#e74c3c">
        🥷 NINJA MODE!
      </PowerUpBanner>
      <PowerUpBanner active={powerUp === 'UFO'} color="#00f2ff">
        🛸 UFO ABDUCTION!
      </PowerUpBanner>

      {gameState === 'START' && (
        <Overlay>
          <Title>ZOMBIE TSUNAMI</Title>
          <p style={{color: '#a2ff00', fontWeight: 'bold'}}>CYBERPUNK EDITION</p>
          <div style={{ textAlign: 'left', fontSize: '14px', color: '#ccc', margin: '20px 0', background: 'rgba(255,255,255,0.1)', padding: '20px', borderRadius: '15px' }}>
            <li style={{marginBottom: '5px'}}>🧟 <b>CLICK/SPACE:</b> Jump (Hold for Long Jump)</li>
            <li style={{marginBottom: '5px'}}>👥 <b>COLLECT:</b> Humans to grow your horde</li>
            <li style={{marginBottom: '5px'}}>💥 <b>DESTRUCT:</b> Need enough zombies to break vehicles</li>
            <li style={{marginBottom: '5px'}}>🎁 <b>BONUS:</b> Tsunami, Ninja (Double Jump), UFO</li>
          </div>
          <Button onClick={startGame}>Eat Brains!</Button>
        </Overlay>
      )}

      {gameState === 'GAMEOVER' && (
        <Overlay>
          <Title style={{color: '#ff4d4d'}}>Horde Wiped Out</Title>
          <Value style={{ color: '#a2ff00', fontSize: '48px', marginBottom: '10px' }}>{Math.floor(score / 10)}m</Value>
          <p>Total Data Consumed</p>
          <Button onClick={startGame}>Resurrect Horde</Button>
        </Overlay>
      )}
    </Container>
  );
};

export default ZombieMatch;
