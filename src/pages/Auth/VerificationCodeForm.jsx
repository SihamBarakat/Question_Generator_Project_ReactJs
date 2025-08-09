import React, { useState } from 'react';
import axios from 'axios';

const VerificationCodeForm = () => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post('http://your-laravel-app.test/api/send-verification-code', {
                email: email,
            });

            setMessage(response.data.message);
        } catch (error) {
            setMessage('Failed to send verification code.');
        }
    };

    return (
        <div>
            <h1>Send Verification Code</h1>
            <form onSubmit={handleSubmit}>
                <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <button type="submit">Send Code</button>
            </form>
            {message && <p>{message}</p>}
        </div>
    );
};

export default VerificationCodeForm;