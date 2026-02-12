import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';

const Container = styled.div`
  width: 100%;
  height: 400px;
  background: #2c3e50;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  padding-bottom: 20px;
  border-radius: 8px;
`;

const Block = styled.div`
  width: ${props => props.width}px;
  height: 30px;
  background: ${props => props.color};
  position: absolute;
  bottom: ${props => props.bottom}px;
  left: ${props => props.left}px;
  border-radius: 4px;
  box-shadow: 0 4px 0 rgba(0,0,0,0.2);
  transition: left 0.05s linear;
`;

const EndlessCoffeeTower = () => {
  const [stack, setStack] = useState([{ width: 200, left: 150, bottom: 0, color: '#6f4e37' }]);
  const [currentBlock, setCurrentBlock] = useState({ width: 200, left: 0, direction: 1 });
  const [isPlaying, setIsPlaying] = useState(true);
  const [score, setScore] = useState(0);
  
  const requestRef = useRef();
  const speed = 3 + score * 0.2; // Speed up

  // Loop for moving block
  useEffect(() => {
    if (!isPlaying) return;

    const animate = () => {
      setCurrentBlock(prev => {
        let nextLeft = prev.left + prev.direction * speed;
        if (nextLeft > 400 || nextLeft < 0) { // Assuming container width 500
          return { ...prev, left: nextLeft, direction: prev.direction * -1 };
        }
        return { ...prev, left: nextLeft };
      });
      requestRef.current = requestAnimationFrame(animate);
    };
    
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [isPlaying, score, speed]);

  const placeBlock = () => {
    if (!isPlaying) return;
    
    const topBlock = stack[stack.length - 1];
    const currentLeft = currentBlock.left;
    
    // Calculate overlap
    const overlapLeft = Math.max(topBlock.left, currentLeft);
    const overlapRight = Math.min(topBlock.left + topBlock.width, currentLeft + currentBlock.width);
    const overlapWidth = overlapRight - overlapLeft;
    
    if (overlapWidth <= 0) {
      // Game Over
      setIsPlaying(false);
      alert('Tower Collapsed! Score: ' + score);
      setStack([{ width: 200, left: 150, bottom: 0, color: '#6f4e37' }]);
      setScore(0);
      setIsPlaying(true);
      return;
    }
    
    // Success - Add to stack
    setStack(prev => [...prev, {
      width: overlapWidth,
      left: overlapLeft,
      bottom: prev.length * 30,
      color: `hsl(${prev.length * 20}, 70%, 60%)`
    }]);
    
    setScore(s => s + 1);
    setCurrentBlock({
      width: overlapWidth,
      left: 0,
      direction: 1
    });
  };

  return (
    <Container onClick={placeBlock}>
      <div style={{ position: 'absolute', top: 20, color: 'white', fontSize: 24, zIndex: 10 }}>{score}</div>
      <div style={{ position: 'absolute', top: 50, color: '#aaa', fontSize: 12 }}>Click to stack</div>
      
      {/* Moving Block */}
      {isPlaying && (
        <Block 
          width={currentBlock.width} 
          left={currentBlock.left} 
          bottom={stack.length * 30} 
          color="#fff"
        />
      )}

      {/* Stacked Blocks */}
      {stack.map((b, i) => (
        <Block 
          key={i} 
          width={b.width} 
          left={b.left} 
          bottom={b.bottom} 
          color={b.color}
        />
      ))}
    </Container>
  );
};

export default EndlessCoffeeTower;
