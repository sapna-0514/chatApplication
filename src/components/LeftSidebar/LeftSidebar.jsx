
import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import './LeftSidebar.css';
import assets from '../../assets/assets';

import { AppContext } from '../../context/AppContext';
import { auth, db } from '../../config/firebase';

import { signOut } from 'firebase/auth';

import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  arrayUnion
} from 'firebase/firestore';

import { toast } from 'react-toastify';

const LeftSidebar = () => {

  const navigate = useNavigate();

  const {
    userData,
    chatData,
    chatUser,
    setChatUser,
    setMessagesId,
    messagesId,
    chatVisible,
    setChatVisible
  } = useContext(AppContext);

  const [user, setUser] = useState(null);
  const [showSearch, setShowSearch] = useState(false);

  // Edit Profile
  const handleEditProfile = () => {
    navigate('/profile');
  };

  // Logout
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/', { replace: true });
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error(error.message);
    }
  };

  // Search users
  const inputHandler = async (e) => {

    const input = e.target.value.trim().toLowerCase();

    try {

      if (input) {

        setShowSearch(true);

        const userRef = collection(db, 'users');

        const q = query(
          userRef,
          where('username', '==', input)
        );

        const querySnap = await getDocs(q);

        if (
          !querySnap.empty &&
          querySnap.docs[0].data().id !== userData.id
        ) {

          const searchedUser = querySnap.docs[0].data();

          const userExist = (chatData || []).some(
            (chat) => chat.rId === searchedUser.id
          );

          if (!userExist) {
            setUser(searchedUser);
          } else {
            setUser(null);
          }

        } else {
          setUser(null);
        }

      } else {

        setShowSearch(false);
        setUser(null);

      }

    } catch (error) {

      console.error(error);
      toast.error(error.message);

    }
  };

  // Add new chat
  const addChat = async () => {

    if (!user || !userData) return;

    try {

      const messagesRef = collection(db, 'messages');
      const newMessageRef = doc(messagesRef);

      await setDoc(newMessageRef, {
        createdAt: new Date(),
        messages: []
      });

      await setDoc(
        doc(db, 'chats', user.id),
        {
          chatsData: arrayUnion({
            messageId: newMessageRef.id,
            lastMessage: '',
            rId: userData.id,
            updatedAt: Date.now(),
            messageSeen: true
          })
        },
        { merge: true }
      );

      await setDoc(
        doc(db, 'chats', userData.id),
        {
          chatsData: arrayUnion({
            messageId: newMessageRef.id,
            lastMessage: '',
            rId: user.id,
            updatedAt: Date.now(),
            messageSeen: true
          })
        },
        { merge: true }
      );

      const uSnap = await getDoc(doc(db, 'users', user.id));

      if (!uSnap.exists()) {
        throw new Error('User not found');
      }

      const uData = uSnap.data();

      setChatUser({
        messageId: newMessageRef.id,
        lastMessage: '',
        rId: user.id,
        updatedAt: Date.now(),
        messageSeen: true,
        userData: uData
      });

      setMessagesId(newMessageRef.id);

      setShowSearch(false);
      setUser(null);
      setChatVisible(true);

      toast.success('Chat added successfully');

    } catch (error) {

      toast.error(error.message);
      console.error(error);

    }
  };

  // Select existing chat
  const selectChat = async (item) => {

    try {

      setMessagesId(item.messageId);
      setChatUser(item);

      const userChatsRef = doc(db, 'chats', userData.id);

      const userChatsSnapshot = await getDoc(userChatsRef);

      if (userChatsSnapshot.exists()) {

        const userChatsData = userChatsSnapshot.data();

        const chatIndex = userChatsData.chatsData.findIndex(
          (chat) => chat.messageId === item.messageId
        );

        if (chatIndex !== -1) {

          userChatsData.chatsData[chatIndex].messageSeen = true;

          await updateDoc(userChatsRef, {
            chatsData: userChatsData.chatsData
          });

        }
      }

      setChatVisible(true);

    } catch (error) {

      toast.error(error.message);
      console.error(error);

    }
  };

  // Update selected user's latest information
  useEffect(() => {

    const updateChatUserData = async () => {

      if (chatUser?.userData?.id) {

        try {

          const userRef = doc(db, 'users', chatUser.userData.id);

          const userSnap = await getDoc(userRef);

          if (userSnap.exists()) {

            const updatedUserData = userSnap.data();

            setChatUser((prev) => ({
              ...prev,
              userData: updatedUserData
            }));

          }

        } catch (error) {

          console.error(error);

        }
      }
    };

    updateChatUserData();

  }, [chatUser?.userData?.id, setChatUser]);

  return (

    <div className={`ls ${chatVisible ? 'hidden' : ''}`}>

      <div className="ls-top">

        <div className="ls-nav">

          <img
            src={assets.logo}
            className="logo"
            alt="Logo"
          />

          <div className="menu">

            <img
              src={assets.menu_icon}
              alt="Menu"
            />

            <div className="sub-menu">

              <p onClick={handleEditProfile}>
                Edit Profile
              </p>

              <hr />

              <p onClick={handleLogout}>
                Logout
              </p>

            </div>

          </div>

        </div>

        {/* Search input */}
        <div className="ls-search">

          <img
            src={assets.search_icon}
            alt="Search"
          />

          <input
            onChange={inputHandler}
            type="text"
            placeholder="Search here..."
          />

        </div>

      </div>

      {/* Chat list */}
      <div className="ls-list">

        {showSearch && user ? (

          <div
            onClick={addChat}
            className="friends add-user"
          >

            <img
              src={user.avatar || assets.avatar_icon}
              alt="User"
            />

            <p>{user.name}</p>

          </div>

        ) : (

          (chatData || []).map((item, index) => (

            <div
              onClick={() => selectChat(item)}
              key={item.messageId || index}
              className={`friends ${
                item.messageSeen || item.messageId === messagesId
                  ? ''
                  : 'border'
              }`}
            >

              <img
                src={item.userData?.avatar || assets.avatar_icon}
                alt="User"
              />

              <div>

                <p>{item.userData?.name}</p>

                <span>{item.lastMessage}</span>

              </div>

            </div>

          ))

        )}

      </div>

    </div>

  );

};

export default LeftSidebar;
