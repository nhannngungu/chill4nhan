import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';

const Container = styled.div`
  width: 400px;
  background: #bbada0;
  padding: 10px;
  border-radius: 6px;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  background: #cdc1b4;
  padding: 10px;
  border-radius: 6px;
`;

const Cell = styled.div`
  width: 80px;
  height: 80px;
  background: rgba(238, 228, 218, 0.35);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30px;
  font-weight: bold;
  color: #776e65;
  position: relative;
`;

const Tile = styled(motion.div)`
  width: 100%;
  height: 100%;
  background: ${props => getTileColor(props.value)};
  color: ${props => props.value > 4 ? '#f9f6f2' : '#776e65'};
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
`;

const getTileColor = (value) => {
  const colors = {
    2: '#eee4da',
    4: '#ede0c8',
    8: '#f2b179',
    16: '#f59563',
    32: '#f67c5f',
    64: '#f65e3b',
    128: '#edcf72',
    256: '#edcc61',
    512: '#edc850',
    1024: '#edc53f',
    2048: '#edc22e'
  };
  return colors[value] || '#3c3a32';
};

const Coffee2048 = () => {
  const [board, setBoard] = useState(Array(16).fill(0));
  const [score, setScore] = useState(0);

  useEffect(() => {
    initGame();
  }, []);

  const initGame = () => {
    let newBoard = Array(16).fill(0);
    addNewTile(newBoard);
    addNewTile(newBoard);
    setBoard(newBoard);
    setScore(0);
  };

  const addNewTile = (currentBoard) => {
    const emptyIndices = currentBoard.map((val, i) => val === 0 ? i : -1).filter(i => i !== -1);
    if (emptyIndices.length > 0) {
      const idx = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
      currentBoard[idx] = Math.random() < 0.9 ? 2 : 4;
    }
  };

  const handleKeyDown = (e) => {
    let newBoard = [...board];
    let moved = false;
    
    // Logic for sliding/merging is complex to write from scratch in one go.
    // Simplified version: Just standard 2048 logic for Left.
    // Then map other directions to Left logic by rotating board.
    
    const rotateLeft = (b) => {
      const res = Array(16).fill(0);
      for(let r=0; r<4; r++) for(let c=0; c<4; c++) res[r*4+c] = b[c*4+(3-r)];
      return res;
    };
    
    // Helper to slide one row left
    const slideRow = (row) => {
      let arr = row.filter(val => val);
      for(let i=0; i<arr.length-1; i++) {
        if (arr[i] === arr[i+1]) {
          arr[i] *= 2;
          setScore(s => s + arr[i]);
          arr[i+1] = 0;
        }
      }
      arr = arr.filter(val => val);
      while(arr.length < 4) arr.push(0);
      return arr;
    };

    const moveLeft = (b) => {
      let changed = false;
      let res = [];
      for(let r=0; r<4; r++) {
        const row = b.slice(r*4, r*4+4);
        const newRow = slideRow(row);
        res.push(...newRow);
        if (JSON.stringify(row) !== JSON.stringify(newRow)) changed = true;
      }
      return { board: res, changed };
    };

    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      const res = moveLeft(newBoard);
      if (res.changed) { newBoard = res.board; moved = true; }
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      let b = rotateLeft(rotateLeft(newBoard));
      const res = moveLeft(b);
      if (res.changed) { 
        newBoard = rotateLeft(rotateLeft(res.board)); 
        moved = true; 
      }
    } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      let b = rotateLeft(rotateLeft(rotateLeft(newBoard)));
      const res = moveLeft(b);
      if (res.changed) {
        newBoard = rotateLeft(res.board);
        moved = true;
      }
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      let b = rotateLeft(newBoard);
      const res = moveLeft(b);
      if (res.changed) {
        newBoard = rotateLeft(rotateLeft(rotateLeft(res.board)));
        moved = true;
      }
    }

    if (moved) {
      addNewTile(newBoard);
      setBoard(newBoard);
    }
  };

  return (
    <Container tabIndex="0" onKeyDown={handleKeyDown} autoFocus>
      <div style={{display:'flex', justifyContent:'space-between', marginBottom:10}}>
        <h2 style={{margin:0, color:'#776e65'}}>2048</h2>
        <div style={{background:'#bbada0', padding:'5px 10px', borderRadius:4, color:'#fff'}}>
          SCORE: {score}
        </div>
      </div>
      
      <Grid>
        {board.map((val, i) => (
          <Cell key={i}>
            <AnimatePresence>
              {val > 0 && (
                <Tile
                  value={val}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                >
                  {val}
                </Tile>
              )}
            </AnimatePresence>
          </Cell>
        ))}
      </Grid>
      <p style={{textAlign:'center', color:'#776e65', fontSize:14, marginTop:10}}>Use Arrow Keys to Merge Coffee Beans</p>
    </Container>
  );
};

export default Coffee2048;