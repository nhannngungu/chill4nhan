import React, { useState, useEffect, useRef } from 'react';
import styled, { keyframes, css } from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';

const Container = styled.div`
  width: 600px;
  height: 500px;
  background: #0d0d1a;
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  font-family: 'Courier New', monospace;
  cursor: crosshair;
`;

const GameCanvas = styled.canvas`
  width: 100%;
  height: 100%;
  display: block;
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
  border: 1px solid rgba(78, 205, 196, 0.3);
  box-shadow: 0 0 10px rgba(78, 205, 196, 0.2);
  min-width: 120px;
`;

const Value = styled.div`
  font-size: 18px;
  font-weight: bold;
  color: ${props => props.$color || '#4ecdc4'};
  text-shadow: 0 0 8px ${props => props.$color || '#4ecdc4'};
`;

const Label = styled.div`
  font-size: 10px;
  text-transform: uppercase;
  opacity: 0.8;
  margin-bottom: 2px;
`;

const PressureBarContainer = styled.div`
  width: 100%;
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  margin-top: 5px;
  overflow: hidden;
  position: relative;
`;

const PressureFill = styled.div`
  height: 100%;
  width: ${props => props.$percent}%;
  background: ${props => {
    if (props.$percent < 80) return '#4ecdc4';
    if (props.$percent <= 95) return '#f1c40f';
    return '#ff6b6b';
  }};
  box-shadow: 0 0 10px ${props => {
    if (props.$percent < 80) return '#4ecdc4';
    if (props.$percent <= 95) return '#f1c40f';
    return '#ff6b6b';
  }};
  transition: width 0.1s linear, background 0.3s;
`;

const TargetZoneIndicator = styled.div`
  position: absolute;
  left: 80%;
  width: 15%;
  height: 100%;
  background: rgba(241, 196, 15, 0.3);
  border-left: 1px solid #f1c40f;
  border-right: 1px solid #f1c40f;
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

const PerfectPressure = () => {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('START'); // START, PLAYING, WIN, GAMEOVER
  const [pressure, setPressure] = useState(0);
  const [holdTime, setHoldTime] = useState(0);
  
  // Game Refs for loop
  const gameStateRef = useRef('START');
  const snakeRef = useRef({
    segments: [],
    angle: 0,
    speed: 3,
    length: 10,
    maxSegments: 50,
    isBoosting: false
  });
  const particlesRef = useRef([]);
  const mouseRef = useRef({ x: 300, y: 250 });
  const lastTimeRef = useRef(0);
  const pressureRef = useRef(0);
  const holdTimeRef = useRef(0);
  const animationRef = useRef();

  const initGame = () => {
    snakeRef.current = {
      segments: Array.from({ length: 20 }, (_, i) => ({ x: 300 - i * 5, y: 250 })),
      angle: 0,
      speed: 3,
      length: 20,
      maxSegments: 100,
      isBoosting: false
    };
    particlesRef.current = Array.from({ length: 15 }, () => spawnParticle());
    pressureRef.current = 20;
    holdTimeRef.current = 0;
    setPressure(20);
    setHoldTime(0);
  };

  const spawnParticle = () => ({
    x: Math.random() * 560 + 20,
    y: Math.random() * 460 + 20,
    size: Math.random() * 3 + 2,
    color: '#4ecdc4'
  });

  const startGame = () => {
    initGame();
    setGameState('PLAYING');
    gameStateRef.current = 'PLAYING';
    lastTimeRef.current = performance.now();
    animationRef.current = requestAnimationFrame(gameLoop);
  };

  const gameLoop = (time) => {
    if (gameStateRef.current !== 'PLAYING') return;
    
    const dt = (time - lastTimeRef.current) / 16.67;
    lastTimeRef.current = time;

    update(dt);
    draw();

    animationRef.current = requestAnimationFrame(gameLoop);
  };

  const update = (dt) => {
    const snake = snakeRef.current;
    const head = snake.segments[0];

    // Mouse direction
    const dx = mouseRef.current.x - head.x;
    const dy = mouseRef.current.y - head.y;
    const targetAngle = Math.atan2(dy, dx);
    
    // Smooth angle rotation
    let angleDiff = targetAngle - snake.angle;
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    snake.angle += angleDiff * 0.1 * dt;

    // Movement
    const currentSpeed = snake.isBoosting ? 6 : 3;
    const nextX = head.x + Math.cos(snake.angle) * currentSpeed * dt;
    const nextY = head.y + Math.sin(snake.angle) * currentSpeed * dt;

    // Wall collision
    if (nextX < 0 || nextX > 600 || nextY < 0 || nextY > 500) {
      endGame('GAMEOVER');
      return;
    }

    // Boost consumption
    if (snake.isBoosting && snake.segments.length > 10) {
      if (Math.random() < 0.1) {
        snake.segments.pop();
        pressureRef.current = Math.max(0, pressureRef.current - 0.5);
      }
    }

    // Move segments
    const newHead = { x: nextX, y: nextY };
    snake.segments.unshift(newHead);
    if (snake.segments.length > snake.length) {
      snake.segments.pop();
    }

    // Self collision
    for (let i = 10; i < snake.segments.length; i++) {
      const seg = snake.segments[i];
      const dist = Math.hypot(newHead.x - seg.x, newHead.y - seg.y);
      if (dist < 5) {
        pressureRef.current = Math.max(0, pressureRef.current - 10);
        snake.segments.splice(i); // Lose tail
        break;
      }
    }

    // Particle collision
    particlesRef.current.forEach((p, i) => {
      const dist = Math.hypot(newHead.x - p.x, newHead.y - p.y);
      if (dist < 15) {
        particlesRef.current[i] = spawnParticle();
        snake.length = Math.min(snake.maxSegments, snake.length + 5);
        pressureRef.current = Math.min(100, pressureRef.current + 5);
      }
    });

    // Pressure logic
    setPressure(pressureRef.current);
    if (pressureRef.current >= 80 && pressureRef.current <= 95) {
      holdTimeRef.current += 1/60;
      setHoldTime(holdTimeRef.current);
      if (holdTimeRef.current >= 30) {
        endGame('WIN');
      }
    } else {
      holdTimeRef.current = Math.max(0, holdTimeRef.current - 1/120); // Decay hold time
      setHoldTime(holdTimeRef.current);
    }
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Trail effect
    ctx.fillStyle = 'rgba(13, 13, 26, 0.2)';
    ctx.fillRect(0, 0, 600, 500);

    // Particles
    particlesRef.current.forEach(p => {
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#4ecdc4';
      ctx.fillStyle = '#4ecdc4';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // Snake
    const snake = snakeRef.current;
    ctx.shadowBlur = snake.isBoosting ? 20 : 10;
    ctx.shadowColor = snake.isBoosting ? '#ff6b6b' : '#4ecdc4';
    
    snake.segments.forEach((seg, i) => {
      const alpha = 1 - (i / snake.segments.length);
      const size = 6 * (1 - (i / snake.segments.length) * 0.5);
      ctx.fillStyle = snake.isBoosting ? `rgba(255, 107, 107, ${alpha})` : `rgba(78, 205, 196, ${alpha})`;
      ctx.beginPath();
      ctx.arc(seg.x, seg.y, size, 0, Math.PI * 2);
      ctx.fill();
    });
    
    ctx.shadowBlur = 0;
  };

  const endGame = (state) => {
    setGameState(state);
    gameStateRef.current = state;
    cancelAnimationFrame(animationRef.current);
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (gameStateRef.current !== 'PLAYING') return;
      const rect = canvasRef.current.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    };

    const handleMouseDown = (e) => {
      if (gameStateRef.current === 'PLAYING') snakeRef.current.isBoosting = true;
    };
    const handleMouseUp = () => {
      snakeRef.current.isBoosting = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <Container>
      <HUD>
        <Metric>
          <Label>System Pressure</Label>
          <Value $color={pressure >= 80 && pressure <= 95 ? '#f1c40f' : pressure > 95 ? '#ff6b6b' : '#4ecdc4'}>
            {Math.floor(pressure)}%
          </Value>
          <PressureBarContainer>
            <TargetZoneIndicator />
            <PressureFill $percent={pressure} />
          </PressureBarContainer>
        </Metric>
        <Metric>
          <Label>Stabilizing Time</Label>
          <Value>{(30 - holdTime).toFixed(1)}s</Value>
          <div style={{ fontSize: '9px', opacity: 0.6, marginTop: '2px' }}>TARGET: 80% - 95%</div>
        </Metric>
      </HUD>

      <GameCanvas 
        ref={canvasRef} 
        width={600} 
        height={500} 
      />

      {gameState === 'START' && (
        <Overlay>
          <h1 style={{ color: '#4ecdc4', marginBottom: 10 }}>PERFECT PRESSURE</h1>
          <p style={{ fontSize: 14, opacity: 0.8 }}>Slither Flow Protocol</p>
          <div style={{ textAlign: 'left', marginTop: 20, fontSize: 12, lineHeight: '1.6' }}>
            <p>🖱️ Di chuột để điều khiển đầu rắn</p>
            <p>⚡ Giữ chuột trái để TĂNG TỐC (Tiêu hao chiều dài)</p>
            <p>💎 Ăn hạt năng lượng để dài ra và tăng áp suất</p>
            <p>🎯 Mục tiêu: Giữ áp suất 80-95% trong 30 giây</p>
            <p>⚠️ Đừng chạm tường hoặc tự đâm vào mình!</p>
          </div>
          <Button onClick={startGame}>KÍCH HOẠT ÁP SUẤT</Button>
        </Overlay>
      )}

      {gameState === 'GAMEOVER' && (
        <Overlay>
          <h1 style={{ color: '#ff6b6b' }}>PROTOCOL FAILED</h1>
          <p>Hệ thống quá tải hoặc dòng năng lượng bị đứt gãy.</p>
          <Button onClick={startGame}>THỬ LẠI</Button>
        </Overlay>
      )}

      {gameState === 'WIN' && (
        <Overlay>
          <h1 style={{ color: '#4ecdc4' }}>PRESSURE STABILIZED</h1>
          <p>Áp suất đã được kiểm soát hoàn hảo.</p>
          <Button onClick={startGame}>TIẾP TỤC</Button>
        </Overlay>
      )}
    </Container>
  );
};

export default PerfectPressure;
