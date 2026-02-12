import React, { useState } from 'react';
import styled from 'styled-components';

const Grid = styled.svg`
  width: 100%;
  height: 250px;
  background: rgba(0,0,0,0.3);
  border-radius: 8px;
`;

const GridConnector = () => {
  const points = [
    { id: 1, x: 50, y: 50 },
    { id: 2, x: 200, y: 50 },
    { id: 3, x: 200, y: 200 },
    { id: 4, x: 50, y: 200 },
    { id: 5, x: 125, y: 125 }, // Center
  ];

  const [connections, setConnections] = useState([]);
  const [selectedPoint, setSelectedPoint] = useState(null);

  const handlePointClick = (id) => {
    if (selectedPoint === null) {
      setSelectedPoint(id);
    } else {
      if (selectedPoint !== id) {
        setConnections([...connections, [selectedPoint, id]]);
      }
      setSelectedPoint(null);
    }
  };

  const getPoint = (id) => points.find(p => p.id === id);

  return (
    <div>
      <div style={{ marginBottom: 10, fontSize: 12, color: '#aaa' }}>Connect nodes to enclose the anomaly.</div>
      <Grid>
        {/* Lines */}
        {connections.map((conn, i) => {
          const p1 = getPoint(conn[0]);
          const p2 = getPoint(conn[1]);
          return (
            <line 
              key={i} 
              x1={p1.x} y1={p1.y} 
              x2={p2.x} y2={p2.y} 
              stroke="#4ecdc4" 
              strokeWidth="2" 
            />
          );
        })}

        {/* Dynamic Line from selected */}
        {/* (Skipped for simplicity in this version) */}

        {/* Points */}
        {points.map(p => (
          <circle
            key={p.id}
            cx={p.x}
            cy={p.y}
            r={selectedPoint === p.id ? 8 : 5}
            fill={selectedPoint === p.id ? "#fff" : "#ff6b6b"}
            onClick={() => handlePointClick(p.id)}
            style={{ cursor: 'pointer' }}
          />
        ))}
      </Grid>
      <button onClick={() => setConnections([])} style={{ marginTop: 10, background: 'transparent', border: '1px solid #4ecdc4', color: '#4ecdc4', padding: '5px 10px', cursor: 'pointer' }}>Reset Grid</button>
    </div>
  );
};

export default GridConnector;
