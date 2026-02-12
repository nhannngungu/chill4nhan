import React, { useState, useRef } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useSocket } from '../context/SocketContext';

const CounterContainer = styled.div`
  position: absolute;
  bottom: 0;
  width: 100%;
  height: 40%;
  background: #5d4037; // Wood color
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 -5px 15px rgba(0,0,0,0.5);
  z-index: 10;
`;

const WorkArea = styled.div`
  display: flex;
  gap: 50px;
  align-items: center;
`;

const Ingredient = styled(motion.div)`
  width: 80px;
  height: 80px;
  background-color: ${props => props.color || '#fff'};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  font-weight: bold;
  color: #333;
  box-shadow: 2px 2px 5px rgba(0,0,0,0.2);
  z-index: 20;

  &:active {
    cursor: grabbing;
  }
`;

const Cup = styled.div`
  width: 100px;
  height: 120px;
  background-color: #ecf0f1;
  border-radius: 0 0 20px 20px;
  border: 4px solid ${props => props.$highlight ? '#4ecdc4' : '#bdc3c7'};
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  padding-bottom: 10px;
  position: relative;
  overflow: hidden;
  transition: border-color 0.2s;
  cursor: pointer;
`;

const Liquid = styled.div`
  width: 100%;
  height: ${props => props.height}%;
  background-color: ${props => props.color || '#6f4e37'};
  transition: height 0.5s ease;
`;

const Customer = styled.div`
  position: absolute;
  top: -120px;
  right: 100px;
  background: #f1c40f;
  padding: 10px;
  border-radius: 10px;
  display: ${props => props.$visible ? 'block' : 'none'};
`;

const GameInterface = () => {
  const socket = useSocket();
  const [cupContents, setCupContents] = useState([]);
  const [score, setScore] = useState(0);
  const [customerOrder, setCustomerOrder] = useState(['coffee', 'milk']);
  const [isHoveringCup, setIsHoveringCup] = useState(false);
  
  // Ref for the Cup element to get its exact position
  const cupRef = useRef(null);
  
  // Ingredients definition
  const ingredients = [
    { id: 'coffee', name: 'Coffee', color: '#6f4e37' },
    { id: 'milk', name: 'Milk', color: '#ecf0f1' },
    { id: 'sugar', name: 'Sugar', color: '#bdc3c7' },
  ];

  const handleDragEnd = (event, info, ingredient) => {
    // Robust collision detection using bounding rectangles
    const cupRect = cupRef.current.getBoundingClientRect();
    const dropPoint = {
      x: event.clientX, // Use clientX/Y from the event directly
      y: event.clientY
    };

    // Check if drop point is within the cup's rectangle
    if (
      dropPoint.x >= cupRect.left &&
      dropPoint.x <= cupRect.right &&
      dropPoint.y >= cupRect.top &&
      dropPoint.y <= cupRect.bottom
    ) {
      // SUCCESS DROP
      setCupContents([...cupContents, ingredient.id]);
      setIsHoveringCup(false);
      
      if (socket) {
        socket.emit('action_drop', { 
          roomId: 'default', 
          ingredient: ingredient.id, 
          target: 'cup' 
        });
      }
    }
  };

  const serveCup = () => {
    if (cupContents.length === 0) return;

    // Check recipe
    const isCorrect = customerOrder.every(ing => cupContents.includes(ing)) && 
                      cupContents.length === customerOrder.length;
    
    if (isCorrect) {
      setScore(score + 10);
      alert("Delicious! +10 Satisfaction");
      setCupContents([]);
    } else {
      alert("Yuck! Wrong recipe.");
      setCupContents([]);
    }
  };

  return (
    <CounterContainer>
      <Customer $visible={true}>
        Order: {customerOrder.join(' + ')}
      </Customer>

      <div style={{ position: 'absolute', top: 10, left: 10, color: 'white' }}>
        Satisfaction: {score}
      </div>

      <WorkArea>
        {ingredients.map(ing => (
          <Ingredient
            key={ing.id}
            color={ing.color}
            drag
            dragConstraints={{ top: -300, left: -300, right: 300, bottom: 0 }}
            dragSnapToOrigin // Always return to original position
            onDragEnd={(e, info) => handleDragEnd(e, info, ing)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            {ing.name}
          </Ingredient>
        ))}

        <Cup 
          ref={cupRef} 
          onClick={serveCup}
          $highlight={isHoveringCup}
        >
          <div style={{ position: 'absolute', zIndex: 2, color: cupContents.length > 0 ? '#333' : '#999' }}>
            {cupContents.length > 0 ? 'Mix' : 'Empty'}
          </div>
          {cupContents.map((ing, i) => (
            <Liquid key={i} height={100 / cupContents.length} color={ingredients.find(x => x.id === ing)?.color} />
          ))}
        </Cup>
      </WorkArea>
    </CounterContainer>
  );
};

export default GameInterface;
