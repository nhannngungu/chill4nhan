import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, Reorder } from 'framer-motion';

const Container = styled.div`
  width: 400px;
  height: 500px;
  background: #3d2c29;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 2px;
  background: #2d1e1c;
  padding: 5px;
  border-radius: 4px;
  margin-bottom: 20px;
`;

const Cell = styled.div`
  width: 35px;
  height: 35px;
  background: ${props => props.filled ? '#d4a373' : '#4a3b39'};
  border-radius: 2px;
  transition: background 0.2s;
`;

const ShapeContainer = styled.div`
  display: flex;
  gap: 20px;
  height: 100px;
  align-items: center;
`;

const Shape = styled(motion.div)`
  display: grid;
  gap: 2px;
  cursor: grab;
  background: rgba(255,255,255,0.05);
  padding: 5px;
  border-radius: 4px;
`;

const Block = styled.div`
  width: 20px;
  height: 20px;
  background: #d4a373;
  border-radius: 2px;
`;

const WoodBlockPuzzle = () => {
  const [grid, setGrid] = useState(Array(8*8).fill(false));
  const [draggedShape, setDraggedShape] = useState(null);
  
  // Shapes definition (simple matrix)
  const shapes = [
    { id: 1, matrix: [[1,1], [1,1]] }, // Square 2x2
    { id: 2, matrix: [[1,1,1]] },      // Line 3
    { id: 3, matrix: [[1], [1], [1]] }, // V-Line 3
    { id: 4, matrix: [[1,0], [1,0], [1,1]] } // L-shape
  ];

  // Simplified drag logic: Just click to place random for this demo
  // Or implement drag with framer-motion layout projection is complex.
  // Let's do: Click shape, then click grid to place (easier for accessibility too)
  
  const [selectedShape, setSelectedShape] = useState(null);

  const handlePlace = (index) => {
    if (!selectedShape) return;
    
    // Check if can place
    const shape = selectedShape.matrix;
    const canPlace = checkPlacement(index, shape);
    
    if (canPlace) {
      const newGrid = [...grid];
      const startX = index % 8;
      const startY = Math.floor(index / 8);
      
      shape.forEach((row, r) => {
        row.forEach((cell, c) => {
          if (cell) {
            const idx = (startY + r) * 8 + (startX + c);
            newGrid[idx] = true;
          }
        });
      });
      
      setGrid(newGrid);
      checkLines(newGrid);
      setSelectedShape(null);
    }
  };

  const checkPlacement = (index, shape) => {
    const startX = index % 8;
    const startY = Math.floor(index / 8);
    
    for(let r=0; r<shape.length; r++) {
      for(let c=0; c<shape[r].length; c++) {
        if (shape[r][c]) {
          const x = startX + c;
          const y = startY + r;
          const idx = y * 8 + x;
          
          if (x >= 8 || y >= 8 || grid[idx]) return false;
        }
      }
    }
    return true;
  };

  const checkLines = (currentGrid) => {
    let rowsToClear = [];
    let colsToClear = [];
    
    // Check Rows
    for(let y=0; y<8; y++) {
      let full = true;
      for(let x=0; x<8; x++) if(!currentGrid[y*8+x]) full = false;
      if(full) rowsToClear.push(y);
    }
    
    // Check Cols
    for(let x=0; x<8; x++) {
      let full = true;
      for(let y=0; y<8; y++) if(!currentGrid[y*8+x]) full = false;
      if(full) colsToClear.push(x);
    }
    
    if (rowsToClear.length || colsToClear.length) {
      const newGrid = [...currentGrid];
      rowsToClear.forEach(y => {
        for(let x=0; x<8; x++) newGrid[y*8+x] = false;
      });
      colsToClear.forEach(x => {
        for(let y=0; y<8; y++) newGrid[y*8+x] = false;
      });
      setGrid(newGrid);
    }
  };

  return (
    <Container>
      <div style={{color:'#d4a373', marginBottom: 10}}>Select shape, then click grid</div>
      
      <Grid>
        {grid.map((filled, i) => (
          <Cell 
            key={i} 
            filled={filled} 
            onClick={() => handlePlace(i)}
          />
        ))}
      </Grid>
      
      <ShapeContainer>
        {shapes.map(shape => (
          <Shape 
            key={shape.id}
            onClick={() => setSelectedShape(shape)}
            style={{
              gridTemplateColumns: `repeat(${shape.matrix[0].length}, 1fr)`,
              border: selectedShape?.id === shape.id ? '2px solid #fff' : 'none'
            }}
            whileHover={{ scale: 1.1 }}
          >
            {shape.matrix.flat().map((cell, i) => (
              <Block key={i} style={{opacity: cell ? 1 : 0}} />
            ))}
          </Shape>
        ))}
      </ShapeContainer>
    </Container>
  );
};

export default WoodBlockPuzzle;