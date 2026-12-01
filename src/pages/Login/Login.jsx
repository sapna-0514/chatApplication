
import React, { useState } from 'react';
import './Login.css';
import assets from '../../assets/assets';
import { signup, login, resetPass } from '../../config/firebase';
import { toast } from 'react-toastify';

const Login = () => {

  const [currState, setCurrState] = useState('Sign up');
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Login and signup
  const onSubmitHandler = async (event) => {
    event.preventDefault();

    if (loading) return;

    try {
      setLoading(true);

      if (currState === 'Sign up') {
        await signup(userName, email, password);
      } else {
        await login(email, password);
      }

    } catch (error) {
      console.error(error);
      toast.error(error.message);

    } finally {
      setLoading(false);
    }
  };

  // Reset password
  const handleResetPassword = async () => {

    if (!email.trim()) {
      toast.error('Please enter your email address first');
      return;
    }

    try {
      await resetPass(email);
      toast.success('Password reset email sent! Check your inbox.');

    } catch (error) {
      console.error(error);
      toast.error(error.message);
    }
  };

  return (
    <div className="login">

      <img
        src={assets.logo_big}
        alt="Logo"
        className="logo"
      />

      <form onSubmit={onSubmitHandler} className="login-form">

        <h2>{currState}</h2>

        {currState === 'Sign up' && (
          <input
            onChange={(e) => setUserName(e.target.value)}
            value={userName}
            type="text"
            placeholder="Username"
            className="form-input"
            required
          />
        )}

        <input
          onChange={(e) => setEmail(e.target.value)}
          value={email}
          type="email"
          placeholder="Email address"
          className="form-input"
          required
        />

        <input
          onChange={(e) => setPassword(e.target.value)}
          value={password}
          type="password"
          placeholder="Password"
          className="form-input"
          required
        />

        <button type="submit" disabled={loading}>
          {loading
            ? 'Please wait...'
            : currState === 'Sign up'
              ? 'Create account'
              : 'Login now'
          }
        </button>

        <div className="login-term">
          <input type="checkbox" />
          <p>
            Agree to the terms of use and privacy policy.
          </p>
        </div>

        <div className="login-forgot">

          {currState === 'Sign up' ? (
            <p className="login-toggle">
              Already have an account?{' '}
              <span
                className="login-link"
                onClick={() => setCurrState('Login')}
              >
                Login here
              </span>
            </p>
          ) : (
            <>
              <p className="login-toggle">
                Create an account?{' '}
                <span
                  className="login-link"
                  onClick={() => setCurrState('Sign up')}
                >
                  Click here
                </span>
              </p>

              <p className="login-toggle">
                Forgot Password?{' '}
                <span
                  className="login-link"
                  onClick={handleResetPassword}
                >
                  Reset here
                </span>
              </p>
            </>
          )}

        </div>

      </form>
    </div>
  );
};

export default Login;
