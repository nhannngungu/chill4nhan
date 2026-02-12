import React, { useRef, useEffect } from 'react';
import styled from 'styled-components';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const Canvas = styled.canvas`
  background: #f0f0f0;
  border-radius: 4px;
  cursor: crosshair;
  box-shadow: inset 0 0 20px rgba(0,0,0,0.1);
`;

const ZenGardenRaking = () => {
  const canvasRef = useRef(null);
  const isDrawing = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Initial sand texture
    ctx.fillStyle = '#fdf5e6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw some rocks
    const drawRock = (x, y, r) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = '#888';
      ctx.fill();
      ctx.shadowBlur = 5;
      ctx.shadowColor = '#000';
    };
    
    drawRock(100, 100, 20);
    drawRock(350, 250, 30);
    drawRock(400, 80, 15);
    ctx.shadowBlur = 0;

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    };

    const startDrawing = (e) => {
      isDrawing.current = true;
      lastPos.current = getPos(e);
    };

    const draw = (e) => {
      if (!isDrawing.current) return;
      const pos = getPos(e);
      
      ctx.beginPath();
      ctx.moveTo(lastPos.current.x, lastPos.current.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.strokeStyle = '#e0d5c0'; // Darker sand
      ctx.lineWidth = 15;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      
      // Create rake effect (multiple lines)
      const offset = 5;
      ctx.stroke();
      
      // Rake teeth
      ctx.globalCompositeOperation = 'source-over';
      
      lastPos.current = pos;
    };

    const stopDrawing = () => {
      isDrawing.current = false;
    };

    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseleave', stopDrawing);

    return () => {
      canvas.removeEventListener('mousedown', startDrawing);
      canvas.removeEventListener('mousemove', draw);
      canvas.removeEventListener('mouseup', stopDrawing);
      canvas.removeEventListener('mouseleave', stopDrawing);
    };
  }, []);

  return (
    <Container>
      <Canvas ref={canvasRef} width={500} height={400} />
      <div style={{ marginTop: 10, color: '#aaa', fontSize: 12 }}>Drag to rake the sand</div>
    </Container>
  );
};

export default ZenGardenRaking;
