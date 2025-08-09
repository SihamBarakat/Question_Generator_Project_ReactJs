import  { useState } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';

function Verify() {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;
  const demoCode = location.state?.demoCode; // Get the demo code

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, code })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Verification failed');
      }

      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
};
const handleResendCode = async () => {
  setResendLoading(true);
  setResendSuccess(false);
  setError('');

  try {
    const response = await fetch('/api/resend-code', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to resend code');
    }

    const data = await response.json();
    setResendSuccess(true);
    // Update the demo code if resend is successful
    navigate('/verify', { 
      state: { 
        email,
        demoCode: data.verificationCode 
      },
      replace: true
    });
  } catch (err) {
    setError(err.message || 'Failed to resend code');
  } finally {
    setResendLoading(false);
  }
};

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto' }}>
      <h2>Verify Email</h2>
      <p>We`ve sent a verification code to <strong>{email}</strong></p>
      
      {/* Display the demo code for testing purposes */}
      {demoCode && (
        <div style={{ 
          backgroundColor: '#f0f0f0', 
          padding: '10px', 
          margin: '10px 0',
          borderRadius: '5px'
        }}>
          <p>For testing purposes, your verification code is:</p>
          <p style={{ 
            fontSize: '24px', 
            fontWeight: 'bold',
            textAlign: 'center',
            margin: '10px 0'
          }}>{demoCode}</p>
          <p style={{ fontSize: '12px', color: '#666' }}>
            (This would normally be sent to your email)
          </p>
        </div>
      )}
      
      {error && <div style={{ color: 'red', margin: '10px 0' }}>{error}</div>}
      {resendSuccess && <div style={{ color: 'green', margin: '10px 0' }}>New verification code sent!</div>}
      
      <form onSubmit={handleVerify} style={{ margin: '20px 0' }}>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px' }}>Verification Code:</label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
            style={{ 
              width: '100%', 
              padding: '8px', 
              fontSize: '16px',
              boxSizing: 'border-box'
            }}
          />
        </div>
        <button 
          type="submit" 
          disabled={loading}
          style={{
            backgroundColor: '#4CAF50',
            color: 'white',
            padding: '10px 15px',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            width: '100%'
          }}
        >
          {loading ? 'Verifying...' : 'Verify'}
        </button>
      </form>
      
      <button 
        onClick={handleResendCode} 
        disabled={resendLoading}
        style={{
          backgroundColor: '#f0f0f0',
          color: '#333',
          padding: '10px 15px',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          width: '100%',
          marginTop: '10px'
        }}
      >
        {resendLoading ? 'Sending...' : 'Resend Code'}
      </button>
    </div>
  );
}

export default Verify;