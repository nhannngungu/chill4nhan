import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';

const RhythmButton = styled(motion.button)`
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: radial-gradient(circle, #4ecdc4 0%, #1a535c 100%);
  border: none;
  color: white;
  font-weight: bold;
  font-size: 18px;
  cursor: pointer;
  margin: 30px auto;
  display: block;
  box-shadow: 0 0 20px rgba(78, 205, 196, 0.5);
  position: relative;
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 100%;
    height: 100%;
    background: rgba(255,255,255,0.3);
    border-radius: 50%;
    transform: translate(-50%, -50%) scale(0);
    animation: ${props => props.$ripple ? 'ripple 0.6s linear' : 'none'};
  }

  @keyframes ripple {
    to {
      transform: translate(-50%, -50%) scale(2.5);
      opacity: 0;
    }
  }
`;

const MorseRhythm = () => {
  const [rippling, setRippling] = useState(false);
  const [message, setMessage] = useState('LISTEN...');
  
  // Morse: ... --- ... (SOS) for simplicity example
  // In real game, would play audio pattern first
  
  const handleTap = () => {
    setRippling(true);
    setTimeout(() => setRippling(false), 600);
    
    // Logic to capture rhythm timestamps would go here
    setMessage('RECORDING...');
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ marginBottom: 20 }}>{message}</div>
      <RhythmButton 
        $ripple={rippling}
        onMouseDown={handleTap}
        whileTap={{ scale: 0.95 }}
      >
        TAP
      </RhythmButton>
      <div style={{ fontSize: 12, color: '#888' }}>Tap the rhythm of the rain</div>
    </div>
  );
};

export default MorseRhythm;
