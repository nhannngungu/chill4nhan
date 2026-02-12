import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';

const CanvasContainer = styled.div`
  width: 100%;
  height: 200px;
  background: #000;
  border: 1px solid #333;
  margin-bottom: 20px;
  border-radius: 8px;
  position: relative;
`;

const Knob = styled.input`
  width: 100%;
  margin: 20px 0;
`;

const SignalTuning = () => {
  const canvasRef = useRef(null);
  const [amplitude, setAmplitude] = useState(50);
  const [targetAmp, setTargetAmp] = useState(0);
  const [matched, setMatched] = useState(false);

  // Generate target
  useEffect(() => {
    setTargetAmp(Math.floor(Math.random() * 80) + 10);
  }, []);

  // Draw loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let offset = 0;

    const render = () => {
      offset += 0.1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Target Signal (Ghost)
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 2;
      for (let x = 0; x < canvas.width; x++) {
        const y = canvas.height / 2 + Math.sin(x * 0.05 + offset) * targetAmp;
        ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Draw User Signal
      ctx.beginPath();
      // Color changes if close to target
      const isClose = Math.abs(amplitude - targetAmp) < 5;
      ctx.strokeStyle = isClose ? '#4ecdc4' : '#ff6b6b';
      ctx.lineWidth = 3;
      
      for (let x = 0; x < canvas.width; x++) {
        const y = canvas.height / 2 + Math.sin(x * 0.05 + offset) * amplitude;
        ctx.lineTo(x, y);
      }
      ctx.stroke();

      setMatched(isClose);

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationFrameId);
  }, [amplitude, targetAmp]);

  return (
    <div>
      <div style={{ color: '#888', fontSize: '12px', marginBottom: '10px' }}>
        Tune the signal to match the ghost wave.
      </div>
      
      <CanvasContainer>
        <canvas 
          ref={canvasRef} 
          width={280} 
          height={200} 
        />
        {matched && (
          <div style={{ 
            position: 'absolute', 
            top: '50%', 
            left: '50%', 
            transform: 'translate(-50%, -50%)',
            color: '#4ecdc4',
            fontWeight: 'bold',
            fontSize: '24px',
            textShadow: '0 0 10px #4ecdc4'
          }}>
            LOCKED
          </div>
        )}
      </CanvasContainer>

      <Knob 
        type="range" 
        min="0" 
        max="100" 
        value={amplitude} 
        onChange={(e) => setAmplitude(parseInt(e.target.value))} 
      />
      
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
        <span>Low Gain</span>
        <span>High Gain</span>
      </div>
    </div>
  );
};

export default SignalTuning;
