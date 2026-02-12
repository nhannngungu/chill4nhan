import React, { useRef, useEffect, useState } from 'react';
import styled from 'styled-components';

const Canvas = styled.canvas`
  background: #000;
  cursor: crosshair;
  border-radius: 8px;
  touch-action: none;
`;

const UI = styled.div`
  position: absolute;
  top: 10px;
  left: 10px;
  color: #00ff88;
  font-family: monospace;
  pointer-events: none;
`;

const GameOver = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0,0,0,0.8);
  padding: 20px;
  color: #fff;
  text-align: center;
  border: 1px solid #ff6b6b;
  border-radius: 8px;
`;

const VirusSlasher = () => {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [gameOver, setGameOver] = useState(false);
  const requestRef = useRef();
  
  // Game state refs to avoid closure issues in loop
  const gameState = useRef({
    viruses: [],
    particles: [],
    trail: [],
    lastTime: 0,
    spawnTimer: 0,
    mouse: { x: -100, y: -100 },
    isDown: false,
    score: 0,
    playing: true
  });

  const width = 400;
  const height = 500;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    const spawnVirus = () => {
      const type = Math.random() > 0.8 ? 'bean' : 'virus'; // 20% chance for bean
      const x = Math.random() * (width - 40) + 20;
      gameState.current.viruses.push({
        x,
        y: height + 20,
        vx: (Math.random() - 0.5) * 2,
        vy: -(Math.random() * 3 + 4), // Upward velocity
        type,
        radius: 15,
        color: type === 'virus' ? '#ff6b6b' : '#f1c40f',
        active: true
      });
    };

    const update = (time) => {
      if (!gameState.current.playing) return;
      
      const dt = time - gameState.current.lastTime;
      gameState.current.lastTime = time;
      
      // Clear
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'; // Trail effect
      ctx.fillRect(0, 0, width, height);
      
      // Spawn
      gameState.current.spawnTimer += dt;
      if (gameState.current.spawnTimer > 500) {
        spawnVirus();
        gameState.current.spawnTimer = 0;
      }
      
      // Update Trail
      gameState.current.trail.push({ x: gameState.current.mouse.x, y: gameState.current.mouse.y, life: 1.0 });
      gameState.current.trail.forEach(p => p.life -= 0.1);
      gameState.current.trail = gameState.current.trail.filter(p => p.life > 0);
      
      // Draw Trail
      ctx.beginPath();
      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 3;
      if (gameState.current.trail.length > 1) {
        ctx.moveTo(gameState.current.trail[0].x, gameState.current.trail[0].y);
        for (let i = 1; i < gameState.current.trail.length; i++) {
          ctx.lineTo(gameState.current.trail[i].x, gameState.current.trail[i].y);
        }
        ctx.stroke();
      }
      
      // Update Viruses
      gameState.current.viruses.forEach(v => {
        v.x += v.vx;
        v.y += v.vy;
        v.vy += 0.1; // Gravity
        
        // Check collision with trail
        if (v.active) {
           // Simple distance check to mouse
           const dx = v.x - gameState.current.mouse.x;
           const dy = v.y - gameState.current.mouse.y;
           const dist = Math.sqrt(dx*dx + dy*dy);
           
           if (dist < v.radius + 10) { // Hit
             v.active = false;
             // Spawn particles
             for(let i=0; i<5; i++) {
               gameState.current.particles.push({
                 x: v.x, y: v.y,
                 vx: (Math.random()-0.5)*5, vy: (Math.random()-0.5)*5,
                 life: 1.0, color: v.color
               });
             }
             
             if (v.type === 'virus') {
               gameState.current.score += 10;
               setScore(gameState.current.score);
             } else {
               // Hit a bean! Penalty
               setTimeLeft(t => Math.max(0, t - 3));
             }
           }
        }
      });
      
      // Draw Viruses
      gameState.current.viruses.forEach(v => {
        if (!v.active) return;
        ctx.beginPath();
        ctx.arc(v.x, v.y, v.radius, 0, Math.PI * 2);
        ctx.fillStyle = v.color;
        ctx.fill();
        
        // Draw icon
        ctx.fillStyle = '#000';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(v.type === 'virus' ? '👾' : '☕', v.x, v.y);
      });
      
      // Remove off-screen
      gameState.current.viruses = gameState.current.viruses.filter(v => v.y < height + 50);
      
      // Particles
      gameState.current.particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.05;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI*2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });
      gameState.current.particles = gameState.current.particles.filter(p => p.life > 0);

      requestRef.current = requestAnimationFrame(update);
    };
    
    requestRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(requestRef.current);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setGameOver(true);
          gameState.current.playing = false;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleMouseMove = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    gameState.current.mouse.x = e.clientX - rect.left;
    gameState.current.mouse.y = e.clientY - rect.top;
  };

  return (
    <div style={{position: 'relative', width, height}}>
      <Canvas 
        ref={canvasRef} 
        width={width} 
        height={height} 
        onMouseMove={handleMouseMove}
      />
      <UI>
        <div>SCORE: {score}</div>
        <div>TIME: {timeLeft}s</div>
      </UI>
      
      {gameOver && (
        <GameOver>
          <h3>MISSION COMPLETE</h3>
          <p>Viruses Eliminated: {score/10}</p>
          <button onClick={() => window.location.reload()} style={{marginTop: 10, padding: '5px 10px'}}>
            Reboot System
          </button>
        </GameOver>
      )}
    </div>
  );
};

export default VirusSlasher;