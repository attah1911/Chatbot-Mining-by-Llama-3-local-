import React, { useState, useCallback } from 'react';
import Navbar from '../components/Layout/Navbar';
import Sidebar from '../components/Chat/Sidebar';
import ChatBox from '../components/Chat/ChatBox';

const ChatPage = () => {
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [conversationKey, setConversationKey] = useState(0);

  const handleSelectConversation = (id) => {
    setSelectedConversationId(id);
  };

  const handleConversationUpdate = useCallback(() => {
    // Force refresh conversation list
    setConversationKey(prev => prev + 1);
  }, []);

  return (
    <div className="h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar 
          key={conversationKey}
          selectedConversationId={selectedConversationId}
          onSelectConversation={handleSelectConversation}
        />
        <div className="flex-1">
          <ChatBox 
            conversationId={selectedConversationId}
            onConversationUpdate={handleConversationUpdate}
          />
        </div>
      </div>
    </div>
  );
};

export default ChatPage;

