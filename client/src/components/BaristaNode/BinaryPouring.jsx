import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
`;

const TargetDisplay = styled.div`
  font-size: 48px;
  font-weight: bold;
  color: #ff6b6b;
  font-family: 'Courier New', monospace;
  text-shadow: 0 0 10px #ff6b6b;
`;

const BitDisplay = styled.div`
  display: flex;
  gap: 10px;
  font-size: 24px;
  font-family: 'Courier New', monospace;
  color: #4ecdc4;
  margin-bottom: 20px;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 15px;
`;

const PourButton = styled(motion.button)`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: none;
  background: ${props => props.$type === '1' ? '#6f4e37' : '#ecf0f1'}; // Coffee vs Milk
  color: ${props => props.$type === '1' ? '#fff' : '#333'};
  font-weight: bold;
  font-size: 20px;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(0,0,0,0.3);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  span {
    font-size: 12px;
    opacity: 0.8;
  }
`;

const BinaryPouring = () => {
  const [target, setTarget] = useState(0);
  const [currentBits, setCurrentBits] = useState('');
  const [score, setScore] = useState(0);

  const generateTarget = () => {
    // Generate random number between 1 and 15 (4 bits max)
    setTarget(Math.floor(Math.random() * 15) + 1);
    setCurrentBits('');
  };

  useEffect(() => {
    generateTarget();
  }, []);

  const handlePour = (bit) => {
    const newBits = currentBits + bit;
    setCurrentBits(newBits);

    // Auto check if length matches target binary length or max 4
    const targetBinary = target.toString(2);
    
    // Visual feedback logic would go here
  };

  const checkResult = () => {
    const value = parseInt(currentBits, 2);
    if (value === target) {
      setScore(score + 1);
      generateTarget();
    } else {
      setCurrentBits(''); // Reset on wrong
      // Shake effect or error sound could go here
    }
  };

  return (
    <Container>
      <div style={{ fontSize: '14px', color: '#888' }}>
        Convert Decimal to Binary
        <br/>
        Score: {score}
      </div>
      
      <TargetDisplay>{target}</TargetDisplay>
      
      <BitDisplay>
        {currentBits || '____'}
      </BitDisplay>

      <ButtonGroup>
        <PourButton 
          $type="0"
          whileTap={{ scale: 0.9 }}
          onClick={() => handlePour('0')}
        >
          0
          <span>Milk</span>
        </PourButton>
        <PourButton 
          $type="1"
          whileTap={{ scale: 0.9 }}
          onClick={() => handlePour('1')}
        >
          1
          <span>Coffee</span>
        </PourButton>
      </ButtonGroup>

      <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
        <button onClick={() => setCurrentBits('')} style={{ padding: '5px 10px', background: 'transparent', border: '1px solid #666', color: '#888', cursor: 'pointer' }}>Clear</button>
        <button onClick={checkResult} style={{ padding: '5px 20px', background: '#4ecdc4', border: 'none', color: '#1a1a2e', fontWeight: 'bold', cursor: 'pointer' }}>SERVE</button>
      </div>
    </Container>
  );
};

export default BinaryPouring;
