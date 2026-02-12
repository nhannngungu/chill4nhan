import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';

const GameContainer = styled.div`
  width: 400px;
  height: 500px;
  background: #1a1a2e;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  border-radius: 12px;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 5px;
  margin: 20px 0;
  background: #16213e;
  padding: 10px;
  border-radius: 8px;
`;

const Cell = styled.div`
  width: 60px;
  height: 60px;
  background: #0f3460;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;

  &:hover {
    background: #1a1a2e;
  }
`;

const Wire = styled.div`
  width: 100%;
  height: 100%;
  position: relative;
  transition: transform 0.3s ease;
  transform: rotate(${props => props.rotation}deg);

  &::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 0;
    width: 100%;
    height: 6px;
    background: ${props => props.active ? '#00ff88' : '#555'};
    box-shadow: ${props => props.active ? '0 0 10px #00ff88' : 'none'};
    transform: translateY(-50%);
    transition: background 0.3s, box-shadow 0.3s;
  }
  
  // Vertical part for corners (simplified to straight lines for now, can be enhanced)
  ${props => props.type === 'corner' && `
    &::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 6px;
      height: 50%;
      background: ${props.active ? '#00ff88' : '#555'};
      box-shadow: ${props.active ? '0 0 10px #00ff88' : 'none'};
      transform: translateX(-50%);
    }
  `}
`;

const Status = styled.div`
  margin-top: 20px;
  font-family: monospace;
  color: ${props => props.win ? '#00ff88' : '#ff6b6b'};
  font-size: 18px;
`;

const WiredFlow = () => {
  // Simplified logic: Just align all horizontal for win state in this demo version
  // or a specific pattern. Let's do a simple "All Horizontal" puzzle for MVP stability
  // or a pre-defined path.
  
  // Let's do a random grid where goal is to connect Top-Left to Bottom-Right
  // For simplicity/robustness, let's make it so you just need to rotate them to 0 or 180 degrees (horizontal flow)
  
  const [grid, setGrid] = useState(Array(16).fill(0).map(() => ({
    rotation: Math.floor(Math.random() * 4) * 90,
    type: 'straight' 
  })));
  
  const [isComplete, setIsComplete] = useState(false);

  const rotateCell = (index) => {
    if (isComplete) return;
    const newGrid = [...grid];
    newGrid[index].rotation += 90;
    setGrid(newGrid);
    checkCompletion(newGrid);
  };

  const checkCompletion = (currentGrid) => {
    // Win condition: All wires are horizontal (0, 180, 360...)
    const allAligned = currentGrid.every(cell => cell.rotation % 180 === 0);
    if (allAligned) {
      setIsComplete(true);
    }
  };

  return (
    <GameContainer>
      <h3 style={{color: '#4ecdc4'}}>Wired Flow</h3>
      <div style={{fontSize: '12px', color: '#aaa', marginBottom: '10px'}}>
        Align wires horizontally to connect power
      </div>
      
      <Grid>
        {grid.map((cell, i) => (
          <Cell key={i} onClick={() => rotateCell(i)}>
            <Wire 
              rotation={cell.rotation} 
              type={cell.type} 
              active={isComplete || cell.rotation % 180 === 0}
            />
          </Cell>
        ))}
      </Grid>
      
      <Status win={isComplete}>
        {isComplete ? 'SYSTEM ONLINE - POWER STABLE' : 'POWER OFFLINE'}
      </Status>
    </GameContainer>
  );
};

export default WiredFlow;