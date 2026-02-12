import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  width: 200px;
  margin: 0 auto;
`;

const MemoryButton = styled(motion.div)`
  width: 90px;
  height: 90px;
  border-radius: 12px;
  background: ${props => props.color};
  cursor: pointer;
  opacity: 0.6;
  
  &.active {
    opacity: 1;
    box-shadow: 0 0 20px ${props => props.color};
  }
`;

const SequenceMemory = () => {
  const [sequence, setSequence] = useState([]);
  const [userSequence, setUserSequence] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [flashIndex, setFlashIndex] = useState(null);
  const [level, setLevel] = useState(1);

  const colors = [
    { id: 0, color: '#ff6b6b' }, // Red
    { id: 1, color: '#4ecdc4' }, // Teal
    { id: 2, color: '#ffe66d' }, // Yellow
    { id: 3, color: '#1a535c' }, // Dark Blue
  ];

  const addToSequence = () => {
    const nextColor = Math.floor(Math.random() * 4);
    setSequence(prev => [...prev, nextColor]);
  };

  const playSequence = async () => {
    setIsPlaying(true);
    for (let i = 0; i < sequence.length; i++) {
      setFlashIndex(sequence[i]);
      await new Promise(r => setTimeout(r, 500)); // Flash duration
      setFlashIndex(null);
      await new Promise(r => setTimeout(r, 300)); // Gap
    }
    setIsPlaying(false);
  };

  useEffect(() => {
    if (sequence.length > 0) {
      playSequence();
    }
  }, [sequence]);

  const startGame = () => {
    setSequence([]);
    setUserSequence([]);
    setLevel(1);
    addToSequence();
  };

  const handleColorClick = (id) => {
    if (isPlaying) return;

    // Visual feedback for click
    setFlashIndex(id);
    setTimeout(() => setFlashIndex(null), 200);

    const nextUserSeq = [...userSequence, id];
    setUserSequence(nextUserSeq);

    // Check logic
    const currentIndex = nextUserSeq.length - 1;
    if (nextUserSeq[currentIndex] !== sequence[currentIndex]) {
      alert(`Game Over! Level: ${level}`);
      startGame();
      return;
    }

    if (nextUserSeq.length === sequence.length) {
      // Level complete
      setUserSequence([]);
      setLevel(prev => prev + 1);
      setTimeout(addToSequence, 1000);
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ marginBottom: '20px', color: '#ccc' }}>
        Level: {level}
      </div>
      
      {sequence.length === 0 && (
        <button 
          onClick={startGame}
          style={{ 
            padding: '10px 20px', 
            background: '#4ecdc4', 
            border: 'none', 
            borderRadius: '5px',
            cursor: 'pointer',
            fontWeight: 'bold',
            marginBottom: '20px'
          }}
        >
          START MEMORY
        </button>
      )}

      <Grid>
        {colors.map(btn => (
          <MemoryButton
            key={btn.id}
            color={btn.color}
            className={flashIndex === btn.id ? 'active' : ''}
            onClick={() => handleColorClick(btn.id)}
            whileTap={{ scale: 0.9 }}
          />
        ))}
      </Grid>
    </div>
  );
};

export default SequenceMemory;
