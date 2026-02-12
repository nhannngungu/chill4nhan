import React, { useState } from 'react';
import styled from 'styled-components';

const PatternBoard = styled.div`
  width: 100%;
  height: 250px;
  background: #0f2027;
  display: flex;
  flex-wrap: wrap;
  position: relative;
  overflow: hidden;
`;

const Pixel = styled.div`
  width: 20px;
  height: 20px;
  background: ${props => props.isGlitch ? '#2c5364' : '#0f2027'};
  border: 1px solid #1a1a2e;
  cursor: pointer;
  
  &:hover {
    background: ${props => props.isGlitch ? '#ff00ff' : '#203a43'};
  }
`;

const Radar = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 5px;
  height: 100%;
  background: rgba(78, 205, 196, 0.5);
  box-shadow: 0 0 10px #4ecdc4;
  animation: scan 3s linear infinite;
  pointer-events: none;

  @keyframes scan {
    0% { left: 0; }
    100% { left: 100%; }
  }
`;

const HiddenPattern = () => {
  const [found, setFound] = useState(0);
  
  // Generate a grid
  const pixels = Array.from({ length: 120 }, (_, i) => ({
    id: i,
    isGlitch: Math.random() > 0.9 // 10% glitches
  }));

  const handlePixelClick = (isGlitch) => {
    if (isGlitch) {
      setFound(prev => prev + 1);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 10 }}>Glitches Found: {found}</div>
      <PatternBoard>
        <Radar />
        {pixels.map(p => (
          <Pixel 
            key={p.id} 
            isGlitch={p.isGlitch}
            onClick={() => handlePixelClick(p.isGlitch)} 
          />
        ))}
      </PatternBoard>
    </div>
  );
};

export default HiddenPattern;
