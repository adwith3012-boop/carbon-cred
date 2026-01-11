import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const result = await login(email, password);
        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.error || 'Login failed');
        }
    };

    return (
        <div className="auth-container fade-in">
            <div className="beam-center"></div>
            {/* We can re-use corner beams from index.css if we add classes, but sticking to center beam for auth is cleaner */}
            <div className="auth-card panel">
                <h2>Welcome Back</h2>
                <p className="subtitle">Sign in to access your dashboard</p>

                {error && <div className="error-msg">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            placeholder="name@example.com"
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="••••••••"
                        />
                    </div>
                    <button type="submit" className="btn-primary full-width">Sign In</button>
                </form>

                <p className="footer-text">
                    Don't have an account? <Link to="/signup">Create one</Link>
                </p>
            </div>

            <style>{`
                .auth-container {
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    position: relative;
                    overflow: hidden;
                    /* Background is handled by index.css mesh gradient now */
                }
                .auth-card {
                    width: 100%;
                    max-width: 400px;
                    padding: 40px;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    backdrop-filter: blur(20px);
                    -webkit-backdrop-filter: blur(20px);
                    background: rgba(10, 10, 10, 0.5);
                    border-radius: 12px;
                    z-index: 10;
                    box-shadow: 0 4px 30px rgba(0, 0, 0, 0.2);
                }
                .auth-card h2 { margin-bottom: 8px; text-align: center; color: white; }
                .subtitle { color: #888; text-align: center; margin-bottom: 32px; font-size: 0.95rem; }
                
                .form-group { margin-bottom: 24px; }
                .form-group label { display: block; color: #ccc; margin-bottom: 8px; font-size: 0.9rem; }
                .form-group input {
                    width: 100%;
                    padding: 12px;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 8px;
                    color: white;
                    font-family: inherit;
                    box-sizing: border-box;
                    transition: all 0.3s ease;
                }
                .form-group input:focus { 
                    border-color: #4ade80; 
                    background: rgba(255, 255, 255, 0.1);
                    outline: none;
                    box-shadow: 0 0 0 2px rgba(74, 222, 128, 0.1);
                }

                .error-msg {
                    background: rgba(239, 68, 68, 0.1);
                    color: #ef4444;
                    padding: 12px;
                    border-radius: 8px;
                    margin-bottom: 24px;
                    font-size: 0.9rem;
                    text-align: center;
                    border: 1px solid rgba(239, 68, 68, 0.2);
                }

                .footer-text { margin-top: 24px; text-align: center; color: #666; font-size: 0.9rem; }
                .footer-text a { color: #4ade80; text-decoration: none; }
                .footer-text a:hover { text-decoration: underline; }
                .full-width { width: 100%; transition: all 0.3s; }
                .full-width:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(74, 222, 128, 0.3); }
            `}</style>
        </div>
    );
};

export default Login;
