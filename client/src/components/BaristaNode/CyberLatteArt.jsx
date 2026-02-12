import React, { useRef, useState, useEffect } from 'react';
import styled from 'styled-components';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const Canvas = styled.canvas`
  background: #6f4e37; // Coffee color
  border-radius: 50%;
  border: 5px solid #fff;
  cursor: crosshair;
  box-shadow: 0 5px 15px rgba(0,0,0,0.3);
`;

const Controls = styled.div`
  margin-top: 15px;
  display: flex;
  gap: 10px;
`;

const Button = styled.button`
  background: #fff;
  border: none;
  padding: 8px 16px;
  border-radius: 20px;
  cursor: pointer;
  font-weight: bold;
  &:hover { background: #eee; }
`;

const CyberLatteArt = () => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#ffffff'); // Milk

  useEffect(() => {
    const canvas = canvasRef.current;
    // Initial clear
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#6f4e37';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const startDrawing = (e) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.beginPath(); // Reset path
  };

  const draw = (e) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = color;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#6f4e37';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <Container>
      <Canvas 
        ref={canvasRef} 
        width={300} 
        height={300}
        onMouseDown={startDrawing}
        onMouseUp={stopDrawing}
        onMouseMove={draw}
        onMouseLeave={stopDrawing}
      />
      <Controls>
        <Button onClick={() => setColor('#ffffff')}>Milk (White)</Button>
        <Button onClick={() => setColor('#d2b48c')}>Foam (Tan)</Button>
        <Button onClick={() => setColor('#3e2723')}>Choco (Dark)</Button>
        <Button onClick={clear} style={{background: '#ff6b6b', color: 'white'}}>Reset</Button>
      </Controls>
    </Container>
  );
};

export default CyberLatteArt;
