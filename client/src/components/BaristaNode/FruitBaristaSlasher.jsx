import React, { useRef, useEffect, useState } from 'react';
import styled from 'styled-components';

const Canvas = styled.canvas`
  background: #1e272e;
  cursor: none;
`;

const Container = styled.div`
  position: relative;
  width: 400px;
  height: 500px;
  overflow: hidden;
`;

const Score = styled.div`
  position: absolute;
  top: 10px;
  right: 10px;
  font-size: 24px;
  color: #fff;
  font-weight: bold;
  pointer-events: none;
`;

const FruitBaristaSlasher = () => {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const gameState = useRef({
    fruits: [],
    particles: [],
    mouse: { x: -100, y: -100, px: -100, py: -100 },
    trail: []
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = 400;
    const height = 500;
    
    let animationId;

    const spawnFruit = () => {
      const type = ['orange', 'lemon', 'strawberry'][Math.floor(Math.random()*3)];
      const colors = { orange: '#e67e22', lemon: '#f1c40f', strawberry: '#e74c3c' };
      
      gameState.current.fruits.push({
        x: Math.random() * (width - 100) + 50,
        y: height + 50,
        vx: (Math.random() - 0.5) * 4,
        vy: -(Math.random() * 5 + 8),
        radius: 20,
        color: colors[type],
        type,
        sliced: false
      });
    };
    
    const interval = setInterval(spawnFruit, 1000);

    const update = () => {
      ctx.clearRect(0, 0, width, height);
      
      // Update Trail
      gameState.current.trail.push({ x: gameState.current.mouse.x, y: gameState.current.mouse.y, life: 1 });
      gameState.current.trail.forEach(p => p.life -= 0.1);
      gameState.current.trail = gameState.current.trail.filter(p => p.life > 0);
      
      // Draw Trail
      if (gameState.current.trail.length > 1) {
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 4;
        ctx.moveTo(gameState.current.trail[0].x, gameState.current.trail[0].y);
        for(let i=1; i<gameState.current.trail.length; i++) {
          ctx.lineTo(gameState.current.trail[i].x, gameState.current.trail[i].y);
        }
        ctx.stroke();
      }

      // Update Fruits
      gameState.current.fruits.forEach(f => {
        f.x += f.vx;
        f.y += f.vy;
        f.vy += 0.15; // Gravity
        
        if (!f.sliced) {
          // Check collision with line segment mouse -> pmouse
          const dist = Math.hypot(f.x - gameState.current.mouse.x, f.y - gameState.current.mouse.y);
          if (dist < f.radius + 10 && (Math.abs(gameState.current.mouse.x - gameState.current.mouse.px) > 5 || Math.abs(gameState.current.mouse.y - gameState.current.mouse.py) > 5)) {
            f.sliced = true;
            setScore(s => s + 1);
            
            // Spawn particles
            for(let i=0; i<10; i++) {
              gameState.current.particles.push({
                x: f.x, y: f.y,
                vx: (Math.random()-0.5)*10,
                vy: (Math.random()-0.5)*10,
                life: 1,
                color: f.color
              });
            }
          }
        }
      });
      
      // Draw Fruits
      gameState.current.fruits.forEach(f => {
        if (f.sliced) return;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI*2);
        ctx.fillStyle = f.color;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
      
      // Update/Draw Particles
      gameState.current.particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.05;
        p.vy += 0.2;
        
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI*2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });
      
      // Cleanup
      gameState.current.fruits = gameState.current.fruits.filter(f => f.y < height + 100 && !f.sliced);
      gameState.current.particles = gameState.current.particles.filter(p => p.life > 0);
      
      // Update prev mouse
      gameState.current.mouse.px = gameState.current.mouse.x;
      gameState.current.mouse.py = gameState.current.mouse.y;

      animationId = requestAnimationFrame(update);
    };

    animationId = requestAnimationFrame(update);
    
    return () => {
      cancelAnimationFrame(animationId);
      clearInterval(interval);
    };
  }, []);

  const handleMouseMove = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    gameState.current.mouse.x = e.clientX - rect.left;
    gameState.current.mouse.y = e.clientY - rect.top;
  };

  return (
    <Container>
      <Score>{score}</Score>
      <Canvas 
        ref={canvasRef} 
        width={400} 
        height={500}
        onMouseMove={handleMouseMove}
      />
    </Container>
  );
};

export default FruitBaristaSlasher;