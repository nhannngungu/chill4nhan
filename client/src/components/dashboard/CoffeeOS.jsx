import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCoffee, FaClipboardList, FaChartLine, FaBell, FaCog, FaMobileAlt } from 'react-icons/fa';
import GameInterface from '../GameInterface'; // Reusing the game logic
import WindowView from '../WindowView'; // Keeping the vibe

const DashboardContainer = styled.div`
  display: flex;
  height: 100vh;
  width: 100vw;
  background: #1a1a2e;
  color: #e94560;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  overflow: hidden;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const Sidebar = styled.div`
  width: 80px;
  height: 100%;
  background: rgba(22, 33, 62, 0.95);
  backdrop-filter: blur(10px);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 20px;
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  z-index: 100;

  @media (max-width: 768px) {
    width: 100%;
    height: 60px;
    flex-direction: row;
    justify-content: space-around;
    padding-top: 0;
    border-right: none;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    position: fixed;
    bottom: 0;
  }
`;

const NavItem = styled.div`
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  cursor: pointer;
  background: ${props => props.$active ? '#0f3460' : 'transparent'};
  color: ${props => props.$active ? '#e94560' : '#8c8c8c'};
  transition: all 0.3s ease;
  font-size: 24px;

  &:hover {
    background: #0f3460;
    color: #fff;
    transform: scale(1.1);
  }

  @media (max-width: 768px) {
    margin-bottom: 0;
  }
`;

const MainContent = styled.div`
  flex: 1;
  position: relative;
  display: flex;
  flex-direction: column;
`;

const Header = styled.div`
  height: 60px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 30px;
  background: rgba(26, 26, 46, 0.8);
  backdrop-filter: blur(5px);
  z-index: 90;
`;

const Title = styled.h2`
  margin: 0;
  color: #fff;
  font-weight: 300;
  letter-spacing: 1px;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const Badge = styled.span`
  background: #e94560;
  color: white;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: bold;
`;

const ContentArea = styled.div`
  flex: 1;
  position: relative;
  overflow: hidden;
`;

// New Order Ticket Component
const OrderTicket = styled(motion.div)`
  background: rgba(255, 255, 255, 0.95);
  color: #333;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 10px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  border-left: 5px solid ${props => props.$status === 'urgent' ? '#ff6b6b' : '#4ecdc4'};
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const StatsPanel = styled.div`
  position: absolute;
  top: 20px;
  right: 20px;
  width: 250px;
  background: rgba(15, 52, 96, 0.9);
  padding: 15px;
  border-radius: 10px;
  color: white;
  backdrop-filter: blur(10px);
  z-index: 80;

  h4 { margin: 0 0 10px 0; border-bottom: 1px solid rgba(255,255,255,0.2); padding-bottom: 5px; }
  div { margin-bottom: 5px; font-size: 14px; display: flex; justify-content: space-between; }
  
  @media (max-width: 768px) {
    display: none; // Hide on mobile for simplicity
  }
`;

const CoffeeOS = () => {
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([
    { id: 1, items: ['coffee', 'milk'], status: 'urgent', time: '2m ago' },
    { id: 2, items: ['coffee', 'sugar'], status: 'normal', time: '5m ago' },
  ]);

  // Simulate incoming orders
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        const newOrder = {
          id: Date.now(),
          items: Math.random() > 0.5 ? ['coffee', 'milk', 'sugar'] : ['coffee'],
          status: 'normal',
          time: 'Just now'
        };
        setOrders(prev => [newOrder, ...prev]);
        // Simple notification sound effect could go here
      }
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <DashboardContainer>
      <Sidebar>
        <NavItem $active={activeTab === 'orders'} onClick={() => setActiveTab('orders')}>
          <FaClipboardList />
        </NavItem>
        <NavItem $active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')}>
          <FaChartLine />
        </NavItem>
        <NavItem>
          <FaBell />
        </NavItem>
        <div style={{ flex: 1 }} />
        <NavItem>
          <FaCog />
        </NavItem>
      </Sidebar>

      <MainContent>
        <Header>
          <Title><FaCoffee /> CoffeeOS v2.0</Title>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center', color: 'white' }}>
            <FaMobileAlt /> Mobile Ready
            <div style={{ position: 'relative' }}>
              <FaBell size={20} />
              <Badge style={{ position: 'absolute', top: -5, right: -10 }}>{orders.length}</Badge>
            </div>
          </div>
        </Header>

        <ContentArea>
          {/* Background Atmosphere */}
          <WindowView />

          {/* Overlay UI */}
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <StatsPanel>
              <h4>Live Metrics</h4>
              <div><span>Conversion:</span> <span style={{ color: '#4ecdc4' }}>+32% ↗</span></div>
              <div><span>Avg Time:</span> <span style={{ color: '#4ecdc4' }}>-28% ↘</span></div>
              <div><span>Active Orders:</span> <span>{orders.length}</span></div>
              <div><span>Revenue:</span> <span>${orders.length * 5 + 120}</span></div>
            </StatsPanel>

            <div style={{ position: 'absolute', top: '80px', left: '20px', width: '300px', pointerEvents: 'auto' }}>
              <h3 style={{ color: 'white', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>Incoming Orders</h3>
              <AnimatePresence>
                {orders.map(order => (
                  <OrderTicket
                    key={order.id}
                    $status={order.status}
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 50 }}
                  >
                    <div>
                      <strong>#{order.id.toString().slice(-4)}</strong>
                      <div style={{ fontSize: '12px', color: '#666' }}>{order.items.join(' + ')}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '12px', fontWeight: 'bold' }}>{order.time}</div>
                      <span style={{ fontSize: '10px', background: '#eee', padding: '2px 5px', borderRadius: '4px' }}>Delivery</span>
                    </div>
                  </OrderTicket>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Game Logic Layer - Keeping the original drag & drop but styled */}
          <GameInterface />
          
        </ContentArea>
      </MainContent>
    </DashboardContainer>
  );
};

export default CoffeeOS;
