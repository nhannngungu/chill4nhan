import React, { useState, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FaYoutube, FaTimes, FaMinus, FaExpand, FaPlay, FaSearch, FaSpinner } from 'react-icons/fa';
import axios from 'axios';

const WidgetContainer = styled(motion.div)`
  position: fixed;
  bottom: 100px;
  right: 30px;
  width: ${props => props.$minimized ? '60px' : '320px'};
  height: ${props => props.$minimized ? '60px' : 'auto'};
  background: rgba(16, 16, 24, 0.95);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 0, 0, 0.3);
  border-radius: ${props => props.$minimized ? '30px' : '15px'};
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
  z-index: 1000;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: width 0.3s, height 0.3s, border-radius 0.3s;
  max-height: 80vh;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 15px;
  background: rgba(255, 0, 0, 0.1);
  border-bottom: 1px solid rgba(255, 0, 0, 0.2);
  cursor: grab;
  flex-shrink: 0;
  
  &:active {
    cursor: grabbing;
  }
`;

const Title = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: #ff6b6b;
  font-weight: bold;
  font-size: 14px;
`;

const Controls = styled.div`
  display: flex;
  gap: 8px;
`;

const ControlBtn = styled.button`
  background: none;
  border: none;
  color: #aaa;
  cursor: pointer;
  padding: 2px;
  transition: color 0.2s;

  &:hover {
    color: #fff;
  }
`;

const Content = styled.div`
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
  
  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: #333;
    border-radius: 2px;
  }
`;

const InputGroup = styled.form`
  display: flex;
  gap: 5px;
`;

const Input = styled.input`
  flex: 1;
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.1);
  padding: 8px;
  border-radius: 4px;
  color: #fff;
  font-size: 12px;
  transition: all 0.2s;

  &:focus {
    border-color: #ff6b6b;
    outline: none;
  }
  
  &::placeholder {
    color: #666;
  }
`;

const PlayBtn = styled.button`
  background: #ff6b6b;
  border: none;
  color: white;
  padding: 0 10px;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: #ff5252;
  }

  &:disabled {
    background: #555;
    cursor: not-allowed;
  }
`;

const VideoFrame = styled.div`
  width: 100%;
  aspect-ratio: 16/9;
  background: #000;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  flex-shrink: 0;
`;

const DefaultList = styled.div`
  display: flex;
  gap: 5px;
  overflow-x: auto;
  padding-bottom: 5px;
  flex-shrink: 0;
  
  &::-webkit-scrollbar {
    height: 3px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #333;
    border-radius: 3px;
  }
`;

const Chip = styled.button`
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  color: #aaa;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 10px;
  white-space: nowrap;
  cursor: pointer;
  
  &:hover {
    background: rgba(255,255,255,0.1);
    color: #fff;
  }
`;

const MinimizedIcon = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ff6b6b;
  font-size: 24px;
  cursor: pointer;
  position: relative;
  
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    border-radius: 50%;
    box-shadow: 0 0 10px #ff6b6b;
    opacity: 0;
    animation: pulse 2s infinite;
  }

  @keyframes pulse {
    0% { opacity: 0.5; transform: scale(1); }
    100% { opacity: 0; transform: scale(1.5); }
  }
`;

const SearchResults = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 5px;
`;

const ResultItem = styled.div`
  display: flex;
  gap: 10px;
  padding: 5px;
  border-radius: 6px;
  background: rgba(255,255,255,0.03);
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: rgba(255,255,255,0.1);
  }
`;

const Thumb = styled.img`
  width: 60px;
  height: 45px;
  object-fit: cover;
  border-radius: 4px;
`;

const Info = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
`;

const VideoTitle = styled.div`
  font-size: 11px;
  color: #eee;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 2px;
`;

const ChannelName = styled.div`
  font-size: 9px;
  color: #888;
`;

const YoutubeWidget = () => {
  const [isMinimized, setIsMinimized] = useState(true);
  const [videoUrl, setVideoUrl] = useState('https://www.youtube.com/watch?v=jfKfPfyJRdk');
  const [currentId, setCurrentId] = useState('jfKfPfyJRdk');
  const [inputValue, setInputValue] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const extractVideoId = (url) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const searchYoutube = async (query) => {
    setIsLoading(true);
    setSearchResults([]);
    
    // Using Invidious API (No API Key required)
    // Fallback instances list
    const instances = [
      'https://inv.tux.pizza',
      'https://invidious.jing.rocks',
      'https://vid.puffyan.us'
    ];

    for (const instance of instances) {
      try {
        const response = await axios.get(`${instance}/api/v1/search`, {
          params: {
            q: query,
            type: 'video',
            sort_by: 'relevance'
          }
        });
        
        if (response.data && response.data.length > 0) {
          setSearchResults(response.data.slice(0, 5)); // Take top 5
          setIsLoading(false);
          return;
        }
      } catch (error) {
        console.warn(`Failed to fetch from ${instance}`, error);
        continue;
      }
    }
    
    setIsLoading(false);
    // If all fail, maybe show error
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const id = extractVideoId(inputValue);
    if (id) {
      // It's a URL
      setCurrentId(id);
      setSearchResults([]);
      setInputValue('');
    } else {
      // It's a search term
      searchYoutube(inputValue);
    }
  };

  const playVideo = (id) => {
    setCurrentId(id);
    // Optional: Clear search results or keep them? Let's keep them for now
  };

  const presets = [
    { id: 'jfKfPfyJRdk', name: 'Lofi Girl' },
    { id: '5qx7ySBvbdQ', name: 'Jazz Cafe' },
    { id: 'DWcJFNfaw9c', name: 'Rainy Night' },
    { id: '7NOSDKb0HlU', name: 'Piano Chill' }
  ];

  return (
    <WidgetContainer
      drag
      dragMomentum={false}
      $minimized={isMinimized}
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {isMinimized ? (
        <MinimizedIcon onClick={() => setIsMinimized(false)}>
          <FaYoutube />
        </MinimizedIcon>
      ) : (
        <>
          <Header onPointerDown={(e) => e.stopPropagation()}>
             <Title>
               <FaYoutube />
               <span>Tube Mini</span>
             </Title>
             <Controls>
               <ControlBtn onClick={() => setIsMinimized(true)}><FaMinus /></ControlBtn>
             </Controls>
          </Header>
          
          <Content>
            <VideoFrame>
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${currentId}?autoplay=1&controls=1`}
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </VideoFrame>

            <InputGroup onSubmit={handleSubmit}>
              <Input 
                type="text" 
                placeholder="Search or Paste Link..." 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
              <PlayBtn type="submit" disabled={isLoading}>
                {isLoading ? <FaSpinner className="fa-spin" /> : <FaSearch />}
              </PlayBtn>
            </InputGroup>

            {searchResults.length > 0 && (
              <SearchResults>
                {searchResults.map((video) => (
                  <ResultItem key={video.videoId} onClick={() => playVideo(video.videoId)}>
                    <Thumb src={video.videoThumbnails?.find(t => t.quality === 'medium')?.url || video.videoThumbnails?.[0]?.url} alt="" />
                    <Info>
                      <VideoTitle>{video.title}</VideoTitle>
                      <ChannelName>{video.author}</ChannelName>
                    </Info>
                    <FaPlay style={{ fontSize: 10, color: '#4ecdc4' }} />
                  </ResultItem>
                ))}
              </SearchResults>
            )}

            <DefaultList>
              {presets.map(p => (
                <Chip key={p.id} onClick={() => playVideo(p.id)}>
                  {p.name}
                </Chip>
              ))}
            </DefaultList>
          </Content>
        </>
      )}
    </WidgetContainer>
  );
};

export default YoutubeWidget;