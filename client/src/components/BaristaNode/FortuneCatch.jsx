import React, { useState, useEffect, useRef } from 'react';
import styled, { keyframes, css } from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';

const shake = keyframes`
  0% { transform: translate(1px, 1px) rotate(0deg); }
  10% { transform: translate(-1px, -2px) rotate(-1deg); }
  20% { transform: translate(-3px, 0px) rotate(1deg); }
  30% { transform: translate(3px, 2px) rotate(0deg); }
  40% { transform: translate(1px, -1px) rotate(1deg); }
  50% { transform: translate(-1px, 2px) rotate(-1deg); }
  60% { transform: translate(-3px, 1px) rotate(0deg); }
  70% { transform: translate(3px, 1px) rotate(-1deg); }
  80% { transform: translate(-1px, -1px) rotate(1deg); }
  90% { transform: translate(1px, 2px) rotate(0deg); }
  100% { transform: translate(1px, -2px) rotate(-1deg); }
`;

const Container = styled.div`
  width: 500px;
  height: 600px;
  background: #0d0d1a;
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  font-family: 'Courier New', monospace;
  ${props => props.$isShaking && css`animation: ${shake} 0.5s;`}
`;

const GameBackground = styled.div`
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: 
    radial-gradient(circle at 50% 50%, #1a1a2e 0%, #0d0d1a 100%),
    linear-gradient(rgba(78, 205, 196, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(78, 205, 196, 0.05) 1px, transparent 1px);
  background-size: 100% 100%, 40px 40px, 40px 40px;
  z-index: 0;
`;

const HUD = styled.div`
  position: absolute;
  top: 15px;
  left: 0;
  right: 0;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  color: #4ecdc4;
  z-index: 100;
  pointer-events: none;
`;

const Metric = styled.div`
  background: rgba(0, 0, 0, 0.6);
  padding: 8px 15px;
  border-radius: 6px;
  border: 1px solid ${props => props.$isRush ? '#ff4757' : 'rgba(78, 205, 196, 0.3)'};
  box-shadow: 0 0 10px ${props => props.$isRush ? 'rgba(255, 71, 87, 0.4)' : 'rgba(78, 205, 196, 0.2)'};
  transition: all 0.3s ease;
  ${props => props.$isRush && css`animation: ${shake} 0.2s infinite;`}
`;

const RushModeText = styled(motion.div)`
  position: absolute;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  color: #ff4757;
  font-weight: bold;
  font-size: 28px;
  text-shadow: 0 0 15px rgba(255, 71, 87, 0.6);
  z-index: 100;
  text-transform: uppercase;
  letter-spacing: 4px;
`;

const Value = styled.div`
  font-size: 18px;
  font-weight: bold;
  text-shadow: 0 0 8px ${props => props.$color || '#4ecdc4'};
  color: ${props => props.$color || '#4ecdc4'};
`;

const Label = styled.div`
  font-size: 10px;
  text-transform: uppercase;
  opacity: 0.8;
  margin-bottom: 2px;
`;

const Tray = styled.div`
  width: 100px;
  height: 20px;
  background: linear-gradient(to bottom, #bdc3c7, #7f8c8d);
  position: absolute;
  bottom: 40px;
  border-radius: 4px 4px 15px 15px;
  border-top: 3px solid #ecf0f1;
  box-shadow: 0 5px 15px rgba(0,0,0,0.5), 0 0 20px rgba(78, 205, 196, 0.2);
  z-index: 10;
  
  &::after {
    content: '';
    position: absolute;
    top: -15px;
    left: 10%;
    width: 80%;
    height: 15px;
    background: rgba(78, 205, 196, 0.1);
    border-radius: 10px 10px 0 0;
  }
`;

const ComboIndicator = styled(motion.div)`
  position: absolute;
  bottom: 70px;
  left: 50%;
  transform: translateX(-50%);
  color: #f1c40f;
  font-weight: bold;
  font-size: 24px;
  text-shadow: 0 0 10px rgba(241, 196, 15, 0.5);
  z-index: 20;
`;

const Overlay = styled.div`
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.85);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
  z-index: 200;
  text-align: center;
  padding: 20px;
`;

const Button = styled.button`
  background: #4ecdc4;
  border: none;
  padding: 12px 30px;
  color: #1a1a2e;
  font-weight: bold;
  border-radius: 6px;
  margin-top: 20px;
  cursor: pointer;
  font-family: 'Courier New', monospace;
  transition: all 0.2s;
  &:hover { 
    background: #45b7af; 
    transform: scale(1.05);
  }
`;

const ITEM_TYPES = {
  COFFEE: {
    label: 'COFFEE',
    points: 10,
    speedMult: 1,
    color: '#6f4e37',
    draw: (ctx, size) => {
      ctx.fillStyle = '#6f4e37';
      ctx.beginPath();
      // More compatible rounded rect
      const x = -10, y = -8, w = 20, h = 16, r = 4;
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fill();
      
      ctx.strokeStyle = '#f5f6fa';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(8, 0, 4, -Math.PI/2, Math.PI/2);
      ctx.stroke();
    }
  },
  COIN: {
    label: 'COIN',
    points: 50,
    speedMult: 1.4,
    color: '#f1c40f',
    draw: (ctx, size) => {
      ctx.fillStyle = '#f1c40f';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#f1c40f';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d4ac0d';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#d4ac0d';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', 0, 0);
    }
  },
  CLOCK: {
    label: 'CLOCK',
    timeBonus: 20,
    speedMult: 0.9,
    color: '#00cec9',
    draw: (ctx, size) => {
      ctx.fillStyle = '#00cec9';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -8);
      ctx.moveTo(0, 0);
      ctx.lineTo(5, 0);
      ctx.stroke();
    }
  },
  BOMB: {
    label: 'BOMB',
    pointsMult: 0.9,
    timePenalty: 40,
    speedMult: 1.2,
    color: '#e74c3c',
    draw: (ctx, size) => {
      ctx.fillStyle = '#2d3436';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      // Fuse
      ctx.strokeStyle = '#f39c12';
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.quadraticCurveTo(5, -20, 10, -18);
      ctx.stroke();
      // Spark
      ctx.fillStyle = '#e67e22';
      ctx.beginPath();
      ctx.arc(10, -18, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
};

const FortuneCatch = () => {
  const [gameState, setGameState] = useState('START'); // START, PLAYING, GAMEOVER
  const gameStateRef = useRef('START');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const timeLeftRef = useRef(60);
  const [trayX, setTrayX] = useState(200);
  const [items, setItems] = useState([]);
  const itemsRef = useRef([]);
  const [isShaking, setIsShaking] = useState(false);
  const [combo, setCombo] = useState(0);
  const comboRef = useRef(0);
  
  const containerRef = useRef(null);
  const gameLoopRef = useRef();
  const lastSpawnRef = useRef(0);
  const trayXRef = useRef(200);
  const keysRef = useRef({});

  useEffect(() => {
    const handleKeyDown = (e) => { keysRef.current[e.key] = true; };
    const handleKeyUp = (e) => { keysRef.current[e.key] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const startGame = () => {
    setGameState('PLAYING');
    gameStateRef.current = 'PLAYING';
    setScore(0);
    setTimeLeft(60);
    timeLeftRef.current = 60;
    setItems([]);
    itemsRef.current = [];
    setCombo(0);
    comboRef.current = 0;
    lastSpawnRef.current = performance.now();
    gameLoopRef.current = requestAnimationFrame(update);
  };

  const spawnItem = (time) => {
    // Difficulty increases over time
    const elapsed = 60 - timeLeftRef.current;
    const isRush = timeLeftRef.current <= 10;
    
    let spawnRate = Math.max(300, 800 - elapsed * 12);
    if (isRush) spawnRate /= 3; // 3x faster spawn
    
    if (time - lastSpawnRef.current > spawnRate) {
      const types = ['COFFEE', 'COFFEE', 'COFFEE', 'COIN', 'BOMB'];
      if (Math.random() < 0.08) types.push('CLOCK');
      
      const typeKey = types[Math.floor(Math.random() * types.length)];
      const type = ITEM_TYPES[typeKey];
      
      const speedMult = isRush ? 3 : 1;
      
      const newItem = {
        id: Date.now() + Math.random(),
        type: typeKey,
        x: Math.random() * 400 + 50,
        y: -50,
        speed: (3.5 + Math.random() * 2.5 + elapsed * 0.08) * type.speedMult * speedMult
      };
      
      itemsRef.current.push(newItem);
      lastSpawnRef.current = time;
    }
  };

  const update = (time) => {
    if (gameStateRef.current !== 'PLAYING') return;

    // Timer update
    timeLeftRef.current -= 1/60;
    
    if (timeLeftRef.current <= 0) {
      setGameState('GAMEOVER');
      gameStateRef.current = 'GAMEOVER';
      setTimeLeft(0);
      return;
    }
    setTimeLeft(timeLeftRef.current);

    const isRush = timeLeftRef.current <= 10;

    // Tray movement
    const traySpeed = isRush ? 18 : 12; // Faster tray for faster game
    if (keysRef.current['ArrowLeft'] || keysRef.current['a']) trayXRef.current -= traySpeed;
    if (keysRef.current['ArrowRight'] || keysRef.current['d']) trayXRef.current += traySpeed;
    trayXRef.current = Math.max(50, Math.min(450, trayXRef.current));
    setTrayX(trayXRef.current);

    spawnItem(time);

    // Update items
    itemsRef.current = itemsRef.current.map(item => ({ ...item, y: item.y + item.speed }))
      .filter(item => {
        // Check collision - slightly more generous hitbox
        if (item.y >= 520 && item.y <= 560) {
          if (Math.abs(item.x - trayXRef.current) < 55) {
            handleCatch(item);
            return false;
          }
        }
        // Remove if out of bounds
        if (item.y > 650) {
          if (item.type === 'COFFEE') {
            setCombo(0);
            comboRef.current = 0;
          }
          return false;
        }
        return true;
      });
    
    setItems([...itemsRef.current]);
    gameLoopRef.current = requestAnimationFrame(update);
  };

  const handleCatch = (item) => {
    const type = ITEM_TYPES[item.type];
    
    // Sound effects - using a safer approach
    try {
      let soundPath = '/assets/sounds/ting.mp3';
      if (item.type === 'CLOCK') soundPath = '/assets/sounds/clock.mp3';
      if (item.type === 'BOMB') soundPath = '/assets/sounds/bomb.mp3';
      const audio = new Audio(soundPath);
      audio.volume = 0.3;
      audio.play().catch(() => {}); // Ignore autoplay/loading errors
    } catch(e) {}

    if (item.type === 'BOMB') {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
      setScore(s => Math.floor(s * type.pointsMult));
      timeLeftRef.current = Math.max(0, timeLeftRef.current - type.timePenalty);
      setTimeLeft(timeLeftRef.current);
      setCombo(0);
      comboRef.current = 0;
    } else if (item.type === 'CLOCK') {
      timeLeftRef.current += type.timeBonus;
      setTimeLeft(timeLeftRef.current);
    } else {
      let points = type.points;
      if (item.type === 'COFFEE') {
        comboRef.current += 1;
        setCombo(comboRef.current);
        if (comboRef.current >= 5) points *= 2;
      } else {
        setCombo(0);
        comboRef.current = 0;
      }
      setScore(s => s + points);
    }
  };

  const handleMouseMove = (e) => {
    if (gameState !== 'PLAYING') return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    trayXRef.current = Math.max(50, Math.min(450, x));
    setTrayX(trayXRef.current);
  };

  useEffect(() => {
    return () => cancelAnimationFrame(gameLoopRef.current);
  }, []);

  return (
    <Container ref={containerRef} onMouseMove={handleMouseMove} $isShaking={isShaking}>
      <GameBackground />
      
      <HUD>
        <Metric>
          <Label>Score</Label>
          <Value>{score}</Value>
        </Metric>
        <Metric $isRush={timeLeft <= 10 && timeLeft > 0}>
          <Label>Time</Label>
          <Value $color={timeLeft < 10 ? '#ff6b6b' : '#4ecdc4'}>
            {Math.ceil(timeLeft)}s
          </Value>
        </Metric>
      </HUD>

      <AnimatePresence>
        {timeLeft <= 10 && timeLeft > 0 && (
          <RushModeText
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            RUSH MODE! x3
          </RushModeText>
        )}
      </AnimatePresence>

      {combo >= 5 && (
        <ComboIndicator
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          key={combo}
        >
          COMBO X2!
        </ComboIndicator>
      )}

      {items.map(item => (
        <div 
          key={item.id} 
          style={{ 
            position: 'absolute', 
            left: item.x, 
            top: item.y, 
            zIndex: 5,
            pointerEvents: 'none'
          }}
        >
          <canvas 
            width={40} height={40} 
            ref={el => {
              if (el) {
                const ctx = el.getContext('2d');
                ctx.clearRect(0, 0, 40, 40);
                ctx.save();
                ctx.translate(20, 20);
                ITEM_TYPES[item.type].draw(ctx, 40);
                ctx.restore();
              }
            }}
          />
        </div>
      ))}

      <Tray style={{ left: trayX - 50 }} />

      {gameState === 'START' && (
        <Overlay>
          <h1 style={{ color: '#4ecdc4', marginBottom: 10 }}>FORTUNE CATCH</h1>
          <p style={{ fontSize: 14, opacity: 0.8 }}>Hứng tài lộc, né tránh bom!</p>
          <div style={{ textAlign: 'left', marginTop: 20, fontSize: 12 }}>
            <p>☕ Cốc Cafe: +10 Điểm (Combo x5 => x2 điểm)</p>
            <p>💰 Đồng xu: +50 Điểm (Rơi nhanh)</p>
            <p>⏰ Đồng hồ: +20 Giây</p>
            <p>💣 Bom: -40 Giây & -10% Điểm</p>
          </div>
          <Button onClick={startGame}>BẮT ĐẦU PROTOCOL</Button>
        </Overlay>
      )}

      {gameState === 'GAMEOVER' && (
        <Overlay>
          <h1 style={{ color: '#ff6b6b' }}>PROTOCOL ENDED</h1>
          <Metric style={{ marginTop: 20 }}>
            <Label>Final Score</Label>
            <Value style={{ fontSize: 32 }}>{score}</Value>
          </Metric>
          <Button onClick={startGame}>THỬ LẠI</Button>
        </Overlay>
      )}
    </Container>
  );
};

export default FortuneCatch;
