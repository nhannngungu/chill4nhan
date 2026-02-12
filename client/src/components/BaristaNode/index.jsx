import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaCode, FaBrain, FaWaveSquare, FaProjectDiagram, FaBroadcastTower, 
  FaPalette, FaShieldAlt, FaEyeSlash, FaBalanceScale, FaKey,
  FaFlask, FaMusic, FaLeaf, FaCircle, FaPaintBrush, 
  FaCloudRain, FaGlobe, FaSmile, FaWater, FaLayerGroup, FaTimes,
  FaTerminal, FaMugHot
} from 'react-icons/fa';

// Import all games
import BinaryPouring from './BinaryPouring';
import SequenceMemory from './SequenceMemory';
import HydraulicFlow from './HydraulicFlow';
import FortuneCatch from './FortuneCatch';
import PerfectPressure from './PerfectPressure';
import LayerStacker from './LayerStacker';
import VirusSlasher from './VirusSlasher';
import ShadowMatch from './ShadowMatch';
import SubwaySurfers from './SubwaySurfers';
import TheFinalBridge from './TheFinalBridge';

// Entertainment Games
import CyberSnake from './CyberSnake';
import BaristaTicTacToe from './BaristaTicTacToe';
import IngredientMatch from './IngredientMatch';
import WoodBlockPuzzle from './WoodBlockPuzzle';
import SuperBaristaBros from './SuperBaristaBros';
import TetrisOS from './TetrisOS';
import Coffee2048 from './Coffee2048';
import MinesweeperDecoder from './MinesweeperDecoder';
import FlappyCup from './FlappyCup';
import BreakoutBarista from './BreakoutBarista';
import EvolutionCafeRun from './EvolutionCafeRun';

const SidebarContainer = styled(motion.div)`
  position: fixed;
  left: 0;
  top: 0;
  height: 100vh;
  width: 70px;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 15px;
  background: rgba(10, 10, 20, 0.4);
  backdrop-filter: blur(8px);
  z-index: 1000;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow-y: auto;
  overflow-x: hidden;
  border-right: 1px solid rgba(78, 205, 196, 0.1);
  
  // Auto-hide behavior
  transform: translateX(-55px);
  opacity: 0.6;

  &:hover {
    transform: translateX(0);
    width: 90px;
    opacity: 1;
    background: rgba(10, 10, 20, 0.95);
    box-shadow: 5px 0 25px rgba(0,0,0,0.6);
    border-right: 1px solid rgba(78, 205, 196, 0.3);
  }

  /* Scrollbar styling */
  &::-webkit-scrollbar {
    width: 0px;
  }
`;

const TabContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 15px;
  width: 100%;
  align-items: center;
  padding: 0 10px;
`;

const TabButton = styled(motion.button)`
  width: 45px;
  height: 45px;
  border-radius: 12px;
  border: none;
  background: ${props => props.$active ? 'rgba(78, 205, 196, 0.2)' : 'transparent'};
  color: ${props => props.$active ? '#4ecdc4' : '#666'};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  transition: all 0.2s ease;
  position: relative;

  &:hover {
    background: rgba(78, 205, 196, 0.1);
    color: #4ecdc4;
  }

  &::after {
    content: '';
    position: absolute;
    right: -2px;
    top: 50%;
    transform: translateY(-50%);
    width: 3px;
    height: 20px;
    background: #4ecdc4;
    border-radius: 2px;
    opacity: ${props => props.$active ? 1 : 0};
    transition: opacity 0.2s;
  }
`;

const NodeIcon = styled(motion.div)`
  width: 45px;
  height: 45px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #888;
  position: relative;
  transition: all 0.2s;
  border: 1px solid transparent;

  &:hover {
    background: rgba(78, 205, 196, 0.1);
    color: #4ecdc4;
    border-color: rgba(78, 205, 196, 0.3);
    box-shadow: 0 0 15px rgba(78, 205, 196, 0.2);
  }
`;

const Tooltip = styled.div`
  position: absolute;
  left: 60px;
  background: rgba(26, 26, 46, 0.95);
  color: #fff;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 13px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: all 0.2s;
  border: 1px solid rgba(78, 205, 196, 0.3);
  box-shadow: 0 4px 15px rgba(0,0,0,0.3);
  z-index: 1100;
  transform: translateX(-10px);
  
  ${NodeIcon}:hover & {
    opacity: 1;
    transform: translateX(0);
  }

  // Little triangle arrow
  &::before {
    content: '';
    position: absolute;
    left: -6px;
    top: 50%;
    transform: translateY(-50%);
    border-width: 6px 6px 6px 0;
    border-style: solid;
    border-color: transparent rgba(78, 205, 196, 0.3) transparent transparent;
  }
`;

const ModalOverlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
`;

const ModalContent = styled(motion.div)`
  background: #1a1a2e;
  padding: 30px;
  border-radius: 20px;
  position: relative;
  box-shadow: 0 0 30px rgba(78, 205, 196, 0.3);
  border: 1px solid #4ecdc4;
  min-width: 300px;
  min-height: 200px;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 15px;
  right: 15px;
  background: none;
  border: none;
  color: #fff;
  font-size: 20px;
  cursor: pointer;
  &:hover { color: #ff6b6b; }
`;

const GameTitle = styled.h2`
  color: #4ecdc4;
  margin-bottom: 20px;
  text-align: center;
  font-family: 'Courier New', monospace;
  text-transform: uppercase;
`;

const BaristaNode = () => {
  const [activeGameId, setActiveGameId] = useState(null);
  const [activeTab, setActiveTab] = useState('core');

  const games = [
    // Core Decoding
    { id: 1, name: 'Binary Pouring', icon: <FaCode />, component: BinaryPouring, type: 'core' },
    { id: 2, name: 'Sequence Memory', icon: <FaBrain />, component: SequenceMemory, type: 'core' },
    { id: 3, name: 'Hydraulic Flow', icon: <FaWater />, component: HydraulicFlow, type: 'core' },
    { id: 4, name: 'Fortune Catch', icon: <FaProjectDiagram />, component: FortuneCatch, type: 'core' },
    { id: 5, name: 'Perfect Pressure', icon: <FaBroadcastTower />, component: PerfectPressure, type: 'core' },
    { id: 6, name: 'Layer Stacker', icon: <FaPalette />, component: LayerStacker, type: 'core' },
    { id: 7, name: 'Virus Slasher', icon: <FaShieldAlt />, component: VirusSlasher, type: 'core' },
    { id: 8, name: 'Shadow Match', icon: <FaEyeSlash />, component: ShadowMatch, type: 'core' },
    { id: 9, name: 'Subway Surfers', icon: <FaBalanceScale />, component: SubwaySurfers, type: 'core' },
    { id: 10, name: 'The Final Bridge', icon: <FaKey />, component: TheFinalBridge, type: 'core' },
    
    // Entertainment (Level 9+)
    { id: 11, name: 'Cyber Snake', icon: <FaFlask />, component: CyberSnake, type: 'fun' },
    { id: 12, name: 'Barista Tic-Tac-Toe', icon: <FaMusic />, component: BaristaTicTacToe, type: 'fun' },
    { id: 13, name: 'Ingredient Match', icon: <FaLeaf />, component: IngredientMatch, type: 'fun' },
    { id: 14, name: 'Wood Block Puzzle', icon: <FaCircle />, component: WoodBlockPuzzle, type: 'fun' },
    { id: 15, name: 'Super Barista Bros', icon: <FaPaintBrush />, component: SuperBaristaBros, type: 'fun' },
    { id: 16, name: 'Tetris OS', icon: <FaCloudRain />, component: TetrisOS, type: 'fun' },
    { id: 17, name: '2048 Coffee', icon: <FaGlobe />, component: Coffee2048, type: 'fun' },
    { id: 18, name: 'Evolution Cafe Run', icon: <FaSmile />, component: EvolutionCafeRun, type: 'fun' },
    { id: 19, name: 'Flappy Cup', icon: <FaWater />, component: FlappyCup, type: 'fun' },
    { id: 20, name: 'Breakout Barista', icon: <FaLayerGroup />, component: BreakoutBarista, type: 'fun' },
  ];

  const activeGame = games.find(g => g.id === activeGameId);

  return (
    <>
      <SidebarContainer>
        <TabContainer>
          <TabButton 
            $active={activeTab === 'core'} 
            onClick={() => setActiveTab('core')}
            title="Decode Protocols"
          >
            <FaTerminal />
          </TabButton>
          <TabButton 
            $active={activeTab === 'fun'} 
            onClick={() => setActiveTab('fun')}
            title="Entertainment Protocols"
          >
            <FaMugHot />
          </TabButton>
        </TabContainer>

        <div style={{ height: 1, width: '40%', background: 'rgba(255,255,255,0.1)', margin: '5px 0 15px 0' }} />

        <AnimatePresence mode='wait'>
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
          >
            {games.filter(g => g.type === activeTab).map((game) => (
              <NodeIcon
                key={game.id}
                onClick={() => setActiveGameId(game.id)}
                whileHover={{ x: 5, scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {game.icon}
                <Tooltip>{game.name}</Tooltip>
              </NodeIcon>
            ))}
          </motion.div>
        </AnimatePresence>
      </SidebarContainer>

      <AnimatePresence>
        {activeGameId && (
          <ModalOverlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveGameId(null)} // Close on backdrop click
          >
            <ModalContent
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              onClick={(e) => e.stopPropagation()} // Prevent close on content click
            >
              <CloseButton onClick={() => setActiveGameId(null)}>
                <FaTimes />
              </CloseButton>
              
              <GameTitle>{activeGame?.name}</GameTitle>
              
              {activeGame?.component ? (
                React.createElement(activeGame.component)
              ) : (
                <div style={{ textAlign: 'center', padding: 50 }}>Loading Protocol...</div>
              )}
            </ModalContent>
          </ModalOverlay>
        )}
      </AnimatePresence>
    </>
  );
};

export default BaristaNode;
