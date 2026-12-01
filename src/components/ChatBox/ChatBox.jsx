
import React, { useContext, useEffect, useState } from 'react';
import './ChatBox.css';
import assets from '../../assets/assets';

import { AppContext } from '../../context/AppContext';
import { db } from '../../config/firebase';
import { upload } from '../../lib/upload';

import {
  arrayUnion,
  doc,
  getDoc,
  onSnapshot,
  updateDoc
} from 'firebase/firestore';

import { toast } from 'react-toastify';

const ChatBox = () => {

  const {
    userData,
    messagesId,
    chatUser,
    messages,
    setMessages,
    chatVisible,
    setChatVisible
  } = useContext(AppContext);

  const [input, setInput] = useState('');

  // Update the chat list for both users
  const updateChatList = async (lastMessage) => {
    const userIds = [chatUser.rId, userData.id];

    await Promise.all(
      userIds.map(async (id) => {
        const userChatsRef = doc(db, 'chats', id);
        const userChatsSnapshot = await getDoc(userChatsRef);

        if (userChatsSnapshot.exists()) {
          const userChatData = userChatsSnapshot.data();

          const chatIndex = userChatData.chatsData.findIndex(
            (chat) => chat.messageId === messagesId
          );

          if (chatIndex !== -1) {
            userChatData.chatsData[chatIndex].lastMessage =
              lastMessage.slice(0, 30);

            userChatData.chatsData[chatIndex].updatedAt = Date.now();

            if (
              userChatData.chatsData[chatIndex].rId === userData.id
            ) {
              userChatData.chatsData[chatIndex].messageSeen = false;
            }

            await updateDoc(userChatsRef, {
              chatsData: userChatData.chatsData
            });
          }
        }
      })
    );
  };

  // Send text message
  const sendMessage = async () => {
    try {
      if (!input.trim() || !messagesId || !userData) {
        return;
      }

      const messageText = input.trim();

      await updateDoc(doc(db, 'messages', messagesId), {
        messages: arrayUnion({
          sId: userData.id,
          text: messageText,
          createdAt: new Date()
        })
      });

      await updateChatList(messageText);

      setInput('');

    } catch (error) {
      toast.error(error.message);
    }
  };

  // Send image message
  const sendImage = async (e) => {
    try {
      const file = e.target.files[0];

      if (!file || !messagesId || !userData) {
        return;
      }

      const fileUrl = await upload(file);

      await updateDoc(doc(db, 'messages', messagesId), {
        messages: arrayUnion({
          sId: userData.id,
          image: fileUrl,
          createdAt: new Date()
        })
      });

      await updateChatList('Image');

      toast.success('Image sent successfully');

    } catch (error) {
      toast.error(error.message);
    }

    e.target.value = '';
  };

  // Convert timestamp into readable time
  const convertTimestamp = (timestamp) => {
    if (!timestamp) return '';

    const date = timestamp.toDate
      ? timestamp.toDate()
      : new Date(timestamp);

    const hour = date.getHours();
    const minute = String(date.getMinutes()).padStart(2, '0');

    const formattedHour = hour % 12 || 12;
    const period = hour >= 12 ? 'PM' : 'AM';

    return `${formattedHour}:${minute} ${period}`;
  };

  // Listen for new messages
  useEffect(() => {
    if (!messagesId) {
      setMessages([]);
      return;
    }

    const messageRef = doc(db, 'messages', messagesId);

    const unsubscribe = onSnapshot(
      messageRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const messageData = snapshot.data().messages || [];

          setMessages([...messageData].reverse());
        } else {
          setMessages([]);
        }
      },
      (error) => {
        toast.error(error.message);
      }
    );

    return () => {
      unsubscribe();
    };

  }, [messagesId, setMessages]);

  return chatUser ? (

    <div className={`chat-box ${chatVisible ? '' : 'hidden'}`}>

      {/* Chat user header */}
      <div className="chat-user">

        <img src={chatUser.userData.avatar} alt="User" />

        <p>
          {chatUser.userData.name}

          {Date.now() - chatUser.userData.lastSeen <= 7000
            ? <img
                className="dot"
                src={assets.green_dot}
                alt="Online"
              />
            : null}
        </p>

        <img
          src={assets.help_icon}
          className="help"
          alt="Help"
        />

        <img
          onClick={() => setChatVisible(false)}
          src={assets.arrow_icon}
          className="arrow"
          alt="Back"
        />

      </div>

      {/* Chat messages */}
      <div className="chat-msg">

        {messages && messages.map((msg, index) => (

          <div
            key={index}
            className={
              msg.sId === userData.id ? 's-msg' : 'r-msg'
            }
          >

            {msg.image
              ? (
                <img
                  className="msg-img"
                  src={msg.image}
                  alt="Shared image"
                />
              )
              : (
                <p className="msg">{msg.text}</p>
              )
            }

            <div>

              <img
                src={
                  msg.sId === userData.id
                    ? userData.avatar
                    : chatUser.userData.avatar
                }
                alt="Profile"
              />

              <p>{convertTimestamp(msg.createdAt)}</p>

            </div>

          </div>

        ))}

      </div>

      {/* Chat input */}
      <div className="chat-input">

        <input
          onChange={(e) => setInput(e.target.value)}
          value={input}
          type="text"
          placeholder="Send a message"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              sendMessage();
            }
          }}
        />

        <input
          onChange={sendImage}
          type="file"
          id="image"
          accept="image/png, image/jpeg"
          hidden
        />

        <label htmlFor="image">
          <img
            src={assets.gallery_icon}
            alt="Upload image"
          />
        </label>

        <img
          onClick={sendMessage}
          src={assets.send_button}
          alt="Send"
        />

      </div>

    </div>

  ) : (

    <div className={`chat-welcome ${chatVisible ? '' : 'hidden'}`}>

      <img src={assets.logo_icon} alt="Logo" />

      <p>Chat anytime, anywhere</p>

    </div>

  );
};

export default ChatBox;
