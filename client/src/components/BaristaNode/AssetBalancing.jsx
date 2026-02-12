import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

const ChartContainer = styled.div`
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 200px;
  border-bottom: 2px solid #fff;
  padding-bottom: 5px;
  margin-top: 20px;
`;

const Bar = styled.div`
  width: 40px;
  height: ${props => props.height}%;
  background: ${props => props.color};
  transition: height 0.5s ease;
  position: relative;
  
  &::after {
    content: '${props => props.value}';
    position: absolute;
    top: -20px;
    left: 50%;
    transform: translateX(-50%);
    font-size: 12px;
  }
`;

const Controls = styled.div`
  display: flex;
  justify-content: space-around;
  margin-top: 20px;
`;

const AssetBalancing = () => {
  const [revenue, setRevenue] = useState(50);
  const [orders, setOrders] = useState(50);
  const [satisfaction, setSatisfaction] = useState(50);

  useEffect(() => {
    const interval = setInterval(() => {
      // Random fluctuation
      setRevenue(prev => Math.min(100, Math.max(0, prev + (Math.random() - 0.5) * 10)));
      setOrders(prev => Math.min(100, Math.max(0, prev + (Math.random() - 0.5) * 10)));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const balance = (type) => {
    if (type === 'revenue') setRevenue(prev => Math.max(0, prev - 10));
    if (type === 'orders') setOrders(prev => Math.max(0, prev - 10));
    if (type === 'boost') {
      setRevenue(prev => Math.min(100, prev + 5));
      setSatisfaction(prev => Math.min(100, prev + 5));
    }
  };

  return (
    <div>
      <div style={{ fontSize: 12, color: '#aaa' }}>Keep metrics below 90% but above 20%</div>
      <ChartContainer>
        <Bar height={revenue} value={Math.round(revenue)} color="#ff6b6b" />
        <Bar height={orders} value={Math.round(orders)} color="#4ecdc4" />
        <Bar height={satisfaction} value={Math.round(satisfaction)} color="#ffe66d" />
      </ChartContainer>
      <Controls>
        <button onClick={() => balance('revenue')}>Spend</button>
        <button onClick={() => balance('orders')}>Clear</button>
        <button onClick={() => balance('boost')}>Boost</button>
      </Controls>
    </div>
  );
};

export default AssetBalancing;
