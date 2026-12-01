
import { createContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    doc,
    getDoc,
    onSnapshot,
    updateDoc
} from 'firebase/firestore';

import { db } from '../config/firebase';

export const AppContext = createContext();

const AppContextProvider = (props) => {

    const navigate = useNavigate();

    // Application states
    const [userData, setUserData] = useState(null);
    const [chatData, setChatData] = useState([]);
    const [messagesId, setMessagesId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [chatUser, setChatUser] = useState(null);
    const [chatVisible, setChatVisible] = useState(false);


    // Load logged-in user data
    const loadUserData = async (uid) => {

        try {

            const userRef = doc(db, 'users', uid);

            const userSnap = await getDoc(userRef);

            if (!userSnap.exists()) {
                throw new Error('User data not found');
            }

            const data = userSnap.data();

            setUserData({
                ...data,
                id: data.id || uid
            });

            // Navigate according to profile completion
            if (data.avatar && data.name) {
                navigate('/chat');
            } else {
                navigate('/profile');
            }

        } catch (error) {

            console.error('Load user data error:', error);

        }

    };


    // Listen for chat list changes
    useEffect(() => {

        if (!userData?.id) {
            setChatData([]);
            return;
        }

        const chatRef = doc(db, 'chats', userData.id);

        const unsubscribe = onSnapshot(
            chatRef,

            async (snapshot) => {

                try {

                    if (!snapshot.exists()) {
                        setChatData([]);
                        return;
                    }

                    const chatItems = snapshot.data().chatsData || [];

                    // Get details of all chat users
                    const tempData = await Promise.all(

                        chatItems.map(async (item) => {

                            const userRef = doc(
                                db,
                                'users',
                                item.rId
                            );

                            const userSnap = await getDoc(userRef);

                            const otherUserData = userSnap.exists()
                                ? userSnap.data()
                                : {};

                            return {
                                ...item,
                                userData: otherUserData
                            };

                        })

                    );

                    // Sort chats by latest message time
                    setChatData(
                        tempData.sort(
                            (a, b) => b.updatedAt - a.updatedAt
                        )
                    );

                } catch (error) {

                    console.error('Chat data error:', error);

                }

            },

            (error) => {
                console.error('Chat listener error:', error);
            }

        );

        return () => {
            unsubscribe();
        };

    }, [userData?.id]);


    // Update user's last seen status every 60 seconds
    useEffect(() => {

        if (!userData?.id) return;

        const userRef = doc(db, 'users', userData.id);

        const updateLastSeen = async () => {

            try {

                await updateDoc(userRef, {
                    lastSeen: Date.now()
                });

            } catch (error) {

                console.error('Last seen update error:', error);

            }

        };

        // Update immediately
        updateLastSeen();

        // Update every 60 seconds
        const interval = setInterval(() => {
            updateLastSeen();
        }, 60000);

        // Cleanup interval
        return () => {
            clearInterval(interval);
        };

    }, [userData?.id]);


    // Context values
    const value = {

        userData,
        setUserData,

        chatData,
        setChatData,

        loadUserData,

        messages,
        setMessages,

        messagesId,
        setMessagesId,

        chatUser,
        setChatUser,

        chatVisible,
        setChatVisible

    };


    return (

        <AppContext.Provider value={value}>

            {props.children}

        </AppContext.Provider>

    );

};

export default AppContextProvider;
