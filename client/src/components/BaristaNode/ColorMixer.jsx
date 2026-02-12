import React, { useState } from 'react';
import styled from 'styled-components';

const ColorBox = styled.div`
  width: 100%;
  height: 100px;
  background-color: ${props => props.color};
  border-radius: 8px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: monospace;
  text-shadow: 0 1px 2px rgba(0,0,0,0.5);
`;

const Slider = styled.input`
  width: 100%;
  margin: 10px 0;
`;

const ColorMixer = () => {
  const [r, setR] = useState(100);
  const [g, setG] = useState(100);
  const [b, setB] = useState(100);
  
  const currentColor = `rgb(${r}, ${g}, ${b})`;
  const targetColor = 'rgb(128, 0, 128)'; // Purple example

  return (
    <div>
      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, marginBottom: 5 }}>Target</div>
          <ColorBox color={targetColor}>?</ColorBox>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, marginBottom: 5 }}>Your Mix</div>
          <ColorBox color={currentColor}>{currentColor}</ColorBox>
        </div>
      </div>

      <div>
        <label style={{ color: '#ff6b6b' }}>Red (Coffee)</label>
        <Slider type="range" min="0" max="255" value={r} onChange={e => setR(e.target.value)} />
      </div>
      <div>
        <label style={{ color: '#ecf0f1' }}>Green (Milk)</label>
        <Slider type="range" min="0" max="255" value={g} onChange={e => setG(e.target.value)} />
      </div>
      <div>
        <label style={{ color: '#4ecdc4' }}>Blue (Syrup)</label>
        <Slider type="range" min="0" max="255" value={b} onChange={e => setB(e.target.value)} />
      </div>
    </div>
  );
};

export default ColorMixer;
