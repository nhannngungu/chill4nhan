import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';

const Container = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #fff;
`;

const EmojiDisplay = styled(motion.div)`
  font-size: 80px;
  margin: 20px;
  filter: drop-shadow(0 0 10px rgba(255,255,255,0.5));
`;

const OptionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin-top: 20px;
`;

const Option = styled.button`
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.2);
  padding: 15px;
  border-radius: 10px;
  color: #fff;
  cursor: pointer;
  transition: all 0.3s;
  
  &:hover {
    background: ${props => props.color};
    border-color: transparent;
    transform: scale(1.05);
  }
`;

const MoodScanner = () => {
  const [currentMood, setCurrentMood] = useState(0);
  const [score, setScore] = useState(0);
  
  const moods = [
    { emoji: '😭', color: '#3498db', name: 'Blue/Sad' },
    { emoji: '😡', color: '#e74c3c', name: 'Red/Angry' },
    { emoji: '😴', color: '#9b59b6', name: 'Purple/Sleepy' },
    { emoji: '🥰', color: '#e91e63', name: 'Pink/Love' },
  ];

  const handleSelect = (idx) => {
    if (idx === currentMood) {
      setScore(s => s + 1);
      // Next mood
      setCurrentMood(Math.floor(Math.random() * moods.length));
    } else {
      setScore(Math.max(0, score - 1));
    }
  };

  return (
    <Container>
      <div style={{ fontSize: 18 }}>Empathy Score: {score}</div>
      
      <EmojiDisplay
        key={currentMood}
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring" }}
      >
        {moods[currentMood].emoji}
      </EmojiDisplay>
      
      <div style={{ marginBottom: 20 }}>Match the vibe:</div>
      
      <OptionGrid>
        {moods.map((m, idx) => (
          <Option 
            key={idx} 
            color={m.color}
            onClick={() => handleSelect(idx)}
          >
            {m.name}
          </Option>
        ))}
      </OptionGrid>
    </Container>
  );
};

export default MoodScanner;
