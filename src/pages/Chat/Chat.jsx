
import React, { useState, useEffect, useContext } from 'react';
import './Chat.css';

import { AppContext } from '../../context/AppContext';

import LeftSidebar from '../../components/LeftSidebar/LeftSidebar';
import ChatBox from '../../components/ChatBox/ChatBox';
import RightSidebar from '../../components/RightSidebar/RightSidebar';

const Chat = () => {

  const { userData, chatData } = useContext(AppContext);

  const [loading, setLoading] = useState(true);

  useEffect(() => {

    if (chatData && userData) {
      setLoading(false);
    }

  }, [chatData, userData]);

  return (
    <div className="chat">

      {loading ? (
        <p className="loading">Loading...</p>
      ) : (
        <div className="chat-container">
          <LeftSidebar />
          <ChatBox />
          <RightSidebar />
        </div>
      )}

    </div>
  );
};

export default Chat;
