
import React, { useState, useEffect, useContext } from 'react';
import './ProfileUpdate.css';
import assets from '../../assets/assets';

import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';

import {
  doc,
  getDoc,
  setDoc
} from 'firebase/firestore';

import { toast } from 'react-toastify';

import { auth, db } from '../../config/firebase';
import { AppContext } from '../../context/AppContext';
import { upload } from '../../lib/upload';

const ProfileUpdate = () => {

  const navigate = useNavigate();

  const { setUserData } = useContext(AppContext);

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [uid, setUid] = useState('');
  const [prevImage, setPrevImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);

  // Load existing user profile
  useEffect(() => {

    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {

      if (!user) {
        navigate('/', { replace: true });
        return;
      }

      try {

        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);

        if (!active) return;

        setUid(user.uid);

        if (docSnap.exists()) {

          const data = docSnap.data();

          setName(data.name || '');
          setBio(data.bio || '');
          setPrevImage(data.avatar || '');
          setPreview(data.avatar || '');

        }

      } catch (error) {

        console.error('Profile loading error:', error);
        toast.error(error.message || 'Unable to load profile');

      } finally {

        if (active) {
          setProfileLoading(false);
        }

      }

    });

    return () => {
      active = false;
      unsubscribe();
    };

  }, [navigate]);

  // Handle image selection
  const handleImageChange = (e) => {

    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    setImage(file);

    const imagePreview = URL.createObjectURL(file);
    setPreview(imagePreview);

  };

  // Update profile
  const profileUpdate = async (event) => {

    event.preventDefault();

    if (loading) return;

    if (!auth.currentUser) {
      toast.error('Please login first');
      navigate('/');
      return;
    }

    if (!name.trim()) {
      toast.error('Please enter your name');
      return;
    }

    if (!prevImage && !image) {
      toast.error('Please upload a profile picture');
      return;
    }

    try {

      setLoading(true);

      const currentUid = auth.currentUser.uid;

      let imgUrl = prevImage;

      // Upload new image to Cloudinary
      if (image) {

        imgUrl = await upload(image);

        if (!imgUrl) {
          throw new Error('Image upload failed');
        }

      }

      // Update Firestore
      const docRef = doc(db, 'users', currentUid);

      const updatedData = {
        name: name.trim(),
        bio: bio.trim(),
        avatar: imgUrl
      };

      await setDoc(docRef, updatedData, { merge: true });

      // Update global application context
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setUserData({
          ...docSnap.data(),
          id: currentUid
        });
      }

      setPrevImage(imgUrl);
      setImage(null);

      toast.success('Profile updated successfully!');

      // Return to chat
      navigate('/chat', { replace: true });

    } catch (error) {

      console.error('Profile update error:', error);

      toast.error(error.message || 'Profile update failed');

    } finally {

      setLoading(false);

    }

  };

  // Clean up preview URL
  useEffect(() => {
    return () => {
      if (preview && preview.startsWith('blob:')) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  if (profileLoading) {
    return <div className="profile">
      <p className="loading">Loading profile...</p>
    </div>;
  }

  return (

    <div className="profile">

      <div className="profile-container">

        <form onSubmit={profileUpdate}>

          <h3>Profile Details</h3>

          <label htmlFor="avatar">

            <input
              onChange={handleImageChange}
              type="file"
              id="avatar"
              accept="image/png, image/jpeg, image/webp"
              hidden
              disabled={loading}
            />

            <img
              src={preview || assets.avatar_icon}
              alt="Profile"
            />

            <span>Upload profile image</span>

          </label>

          <input
            onChange={(e) => setName(e.target.value)}
            value={name}
            type="text"
            placeholder="Your name"
            required
            disabled={loading}
          />

          <textarea
            onChange={(e) => setBio(e.target.value)}
            value={bio}
            placeholder="Write profile bio"
            disabled={loading}
          />

          <button type="submit" disabled={loading}>

            {loading ? 'Saving...' : 'Save'}

          </button>

        </form>

        <img
          className="profile-pic"
          src={preview || assets.logo_icon}
          alt="Profile preview"
        />

      </div>

    </div>

  );

};

export default ProfileUpdate;
