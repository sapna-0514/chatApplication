
import React, { useContext, useState, useEffect } from 'react';
import './RightSidebar.css';
import assets from '../../assets/assets';

import { AppContext } from '../../context/AppContext';
import { auth } from '../../config/firebase';
import { signOut } from 'firebase/auth';

const RightSidebar = () => {

  const { chatUser, messages } = useContext(AppContext);

  const [msgImages, setMsgImages] = useState([]);

  // Collect images from messages
  useEffect(() => {

    const tempVar = [];

    (messages || []).forEach((msg) => {
      if (msg.image) {
        tempVar.push(msg.image);
      }
    });

    setMsgImages(tempVar);

  }, [messages]);

  // Logout function
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Check online status
  const lastSeen = chatUser?.userData?.lastSeen;

  const lastSeenTime = lastSeen?.toMillis
    ? lastSeen.toMillis()
    : Number(lastSeen);

  const isOnline = lastSeenTime &&
    Date.now() - lastSeenTime <= 70000;

  return chatUser ? (

    <div className="rs">

      <div className="rs-profile">

        <img
          src={chatUser.userData.avatar || assets.avatar_icon}
          alt="Profile"
        />

        <h3>
          {isOnline && (
            <img
              src={assets.green_dot}
              className="dot"
              alt="Online"
            />
          )}

          {chatUser.userData.name}
        </h3>

        <p>{chatUser.userData.bio}</p>

      </div>

      <hr />

      <div className="rs-media">

        <p>Media</p>

        <div>
          {msgImages.map((url, index) => (
            <img
              onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}
              key={index}
              src={url}
              alt="Shared media"
            />
          ))}
        </div>

      </div>

      <button onClick={handleLogout}>
        Log Out
      </button>

    </div>

  ) : (

    <div className="rs">

      <button onClick={handleLogout}>
        Logout
      </button>

    </div>

  );

};

export default RightSidebar;
