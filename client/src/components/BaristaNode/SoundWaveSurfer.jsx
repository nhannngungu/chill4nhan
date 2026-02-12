import React, { useRef, useEffect, useState } from 'react';
import styled from 'styled-components';

const Container = styled.div`
  width: 500px;
  height: 300px;
  background: #111;
  position: relative;
  overflow: hidden;
  border-radius: 8px;
`;

const Surfer = styled.div`
  width: 20px;
  height: 20px;
  background: #fff;
  border-radius: 50%;
  position: absolute;
  left: 50px;
  top: ${props => props.y}px;
  box-shadow: 0 0 10px #fff;
  transition: top 0.1s linear;
`;

const SoundWaveSurfer = () => {
  const canvasRef = useRef(null);
  const [surferY, setSurferY] = useState(150);
  const [score, setScore] = useState(0);
  const requestRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let offset = 0;
    
    const animate = () => {
      ctx.fillStyle = '#111';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.beginPath();
      ctx.moveTo(0, 150);
      
      let currentWaveY = 150;
      
      for (let i = 0; i < canvas.width; i++) {
        // Generate wave
        const y = 150 + Math.sin((i + offset) * 0.05) * 50 + Math.sin((i + offset) * 0.1) * 20;
        ctx.lineTo(i, y);
        
        if (i === 50) currentWaveY = y;
      }
      
      ctx.strokeStyle = '#0f0';
      ctx.lineWidth = 2;
      ctx.stroke();
      
      offset += 2;
      
      // Check surfer position vs wave
      if (Math.abs(surferY - currentWaveY) < 30) {
        setScore(s => s + 1);
      }
      
      requestAnimationFrame(animate);
    };
    
    animate();
  }, [surferY]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSurferY(e.clientY - rect.top);
  };

  return (
    <Container onMouseMove={handleMouseMove}>
      <canvas ref={canvasRef} width={500} height={300} />
      <Surfer y={surferY} />
      <div style={{ position: 'absolute', top: 10, left: 10, color: '#fff' }}>Sync: {score}</div>
      <div style={{ position: 'absolute', bottom: 10, left: 10, color: '#888', fontSize: 12 }}>Move mouse to ride the wave</div>
    </Container>
  );
};

export default SoundWaveSurfer;
