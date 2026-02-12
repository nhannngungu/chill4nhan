import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';

const GameArea = styled.div`
  width: 500px;
  height: 400px;
  background: #1a1a2e;
  position: relative;
  overflow: hidden;
  border-radius: 8px;
  cursor: none;
`;

const Catcher = styled.div`
  width: 60px;
  height: 40px;
  background: rgba(255, 255, 255, 0.2);
  border: 2px solid #fff;
  border-radius: 0 0 20px 20px;
  position: absolute;
  bottom: 20px;
  left: ${props => props.x}px;
  transform: translateX(-50%);
  box-shadow: 0 0 10px rgba(255,255,255,0.5);
`;

const Note = styled.div`
  position: absolute;
  top: ${props => props.y}px;
  left: ${props => props.x}px;
  font-size: 24px;
  color: ${props => props.color};
  text-shadow: 0 0 5px ${props => props.color};
  transform: translateX(-50%);
`;

const ScoreBoard = styled.div`
  position: absolute;
  top: 10px;
  right: 10px;
  color: #fff;
  font-size: 18px;
  font-family: monospace;
`;

const LofiRhythmCatch = () => {
  const [catcherX, setCatcherX] = useState(250);
  const [notes, setNotes] = useState([]);
  const [score, setScore] = useState(0);
  const gameRef = useRef(null);
  const requestRef = useRef();
  const lastSpawnTime = useRef(0);

  // Game Loop
  const update = (time) => {
    // Spawn notes
    if (time - lastSpawnTime.current > 1000) {
      setNotes(prev => [
        ...prev,
        {
          id: Date.now(),
          x: Math.random() * 460 + 20,
          y: -30,
          color: `hsl(${Math.random() * 360}, 70%, 60%)`,
          speed: Math.random() * 2 + 2
        }
      ]);
      lastSpawnTime.current = time;
    }

    setNotes(prevNotes => {
      const nextNotes = [];
      prevNotes.forEach(note => {
        const nextY = note.y + note.speed;
        
        // Check collision with catcher (catcher is at bottom: 400px height, 20px from bottom, so ~340-380 zone)
        // Catcher y range: 340 to 380
        if (nextY > 340 && nextY < 380 && Math.abs(note.x - catcherX) < 40) {
          setScore(s => s + 10);
          // Caught!
        } else if (nextY > 420) {
          // Missed
        } else {
          nextNotes.push({ ...note, y: nextY });
        }
      });
      return nextNotes;
    });
    
    requestRef.current = requestAnimationFrame(update);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(requestRef.current);
  }, [catcherX]); // Re-bind when catcherX changes to keep closure fresh? actually refs are better here but this works for simple state

  const handleMouseMove = (e) => {
    if (!gameRef.current) return;
    const rect = gameRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    setCatcherX(x);
  };

  return (
    <GameArea ref={gameRef} onMouseMove={handleMouseMove}>
      <ScoreBoard>Score: {score}</ScoreBoard>
      <Catcher x={catcherX} />
      {notes.map(note => (
        <Note key={note.id} x={note.x} y={note.y} color={note.color}>♪</Note>
      ))}
    </GameArea>
  );
};

export default LofiRhythmCatch;
