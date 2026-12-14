import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import '../styles/auth.css';

const Register = () => {
    // Step Management
    // 1 = Email, 2 = Details & OTP
    const [step, setStep] = useState(1);
    
    // Form Data
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    
    // UI States
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    
    const { login } = useAuth();
    const navigate = useNavigate();
    const otpRefs = useRef([]);

    // --- STEP 1: Request OTP ---
    const handleSendOtp = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        try {
            const res = await api.post('/portal-auth/sendOtp', { email });
            if (res.data.success) {
                setSuccess('OTP sent successfully! Please check your inbox.');
                setTimeout(() => {
                    setSuccess('');
                    setStep(2);
                }, 1500);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send OTP.');
        } finally {
            setLoading(false);
        }
    };

    // --- STEP 2: Verify OTP (UI handling only) ---
    const handleOtpChange = (index, value) => {
        if (isNaN(value)) return;
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
        
        // Auto-focus next input
        if (value !== '' && index < 5) {
            otpRefs.current[index + 1].focus();
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            otpRefs.current[index - 1].focus();
        }
    };

    // --- STEP 2: Finalize Registration ---
    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        try {
            const res = await api.post('/portal-auth/register', { 
                email, 
                otp: otp.join(''), 
                username, 
                password 
            });
            
            if (res.data.success) {
                login(res.data.user, res.data.accessToken, res.data.refreshToken);
                navigate('/dashboard');
            }
        } catch (err) {
            // If the OTP was invalid, or username taken, catch it here!
            setError(err.response?.data?.message || 'Registration failed.');
        } finally {
            setLoading(false);
        }
    };

    // --- State Mapping (GoF State Pattern) ---
    // Instead of using massive if/else blocks, we map the state index to the exact UI component
    const stepComponents = {
        1: (
            <form className="auth-form" onSubmit={handleSendOtp}>
                <Input 
                    label="Email Address" 
                    icon={Mail} 
                    type="email" 
                    placeholder="name@example.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <Button type="submit" loading={loading}>
                    Send OTP <ArrowRight size={18} />
                </Button>
            </form>
        ),
        2: (
            <form className="auth-form" onSubmit={handleRegister}>
                <div className="input-group">
                    <label style={{ textAlign: 'center' }}>Verification Code</label>
                    <div className="otp-inputs">
                        {otp.map((digit, idx) => (
                            <input
                                key={idx}
                                type="text"
                                maxLength={1}
                                value={digit}
                                ref={(el) => (otpRefs.current[idx] = el)}
                                onChange={(e) => handleOtpChange(idx, e.target.value)}
                                onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                                required
                            />
                        ))}
                    </div>
                </div>
                
                <Input 
                    label="Username" 
                    icon={User} 
                    type="text" 
                    placeholder="Choose a username" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                />
                
                <Input 
                    label="Password" 
                    icon={Lock} 
                    type="password" 
                    placeholder="Create a strong password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <Button type="submit" loading={loading}>
                    Complete Registration <CheckCircle2 size={18} />
                </Button>
                <div className="auth-footer" style={{ marginTop: '1rem' }}>
                    Didn't receive code? <a href="#" onClick={handleSendOtp}>Resend</a>
                </div>
            </form>
        )
    };

    return (
        <div className="auth-container">
            <div className="auth-header" style={{ position: 'relative' }}>
                {step > 1 && (
                    <button 
                        type="button"
                        onClick={() => { setError(''); setSuccess(''); setStep(step - 1); }} 
                        style={{ position: 'absolute', left: '0', top: '5px', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
                        title="Go Back"
                    >
                        <ArrowLeft size={24} />
                    </button>
                )}
                <h1>Create Account</h1>
                <p>
                    {step === 1 && "Start by verifying your email address"}
                    {step === 2 && "Enter the 6-digit code and secure your account"}
                </p>
            </div>

            <div className="step-indicator">
                <div className={`step-dot ${step >= 1 ? 'active' : ''}`}></div>
                <div className={`step-dot ${step >= 2 ? 'active' : ''}`}></div>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            {/* Dynamically render the exact step based on state index */}
            {stepComponents[step]}

            {step === 1 && (
                <div className="auth-footer">
                    Already have an account? <Link to="/login">Sign In</Link>
                </div>
            )}
        </div>
    );
};

export default Register;
