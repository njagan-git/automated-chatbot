import React, { useState } from 'react';
import Input from './Input';
import Button from './Button';

const DynamicForm = ({ fields, onSubmit, loading }) => {
    const [formData, setFormData] = useState({});

    if (!fields || fields.length === 0) return null;

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        
        // Strictly block alphabets for telephone inputs and limit to 10 digits while typing
        if (type === 'tel') {
            const onlyNumbers = /^[0-9]{0,10}$/;
            if (!onlyNumbers.test(value)) {
                return; // Ignore the keystroke
            }
        }

        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <form onSubmit={handleSubmit} style={{ 
            marginTop: '1.5rem', 
            padding: '2rem', 
            background: 'rgba(30, 41, 59, 0.7)', 
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderRadius: '20px', 
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.2rem',
            animation: 'slideUp 0.5s ease-out forwards'
        }}>
            <h3 style={{ 
                margin: '0 0 0.5rem 0', 
                color: '#f8fafc', 
                fontSize: '1.4rem', 
                fontWeight: '600',
                background: 'linear-gradient(to right, #818cf8, #a78bfa)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
            }}>
                Required Information
            </h3>
            
            {fields.map((field) => {
                if (field.type === 'image_input') {
                    return (
                        <div key={field.name} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: '500', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                {field.label}
                            </label>
                            <img 
                                src={field.image_url} 
                                alt="captcha" 
                                style={{ display: 'block', marginBottom: '0.5rem', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.1)', background: 'rgba(15, 23, 42, 0.6)' }} 
                            />
                            <Input
                                type="text"
                                name={field.name}
                                placeholder="Enter characters above..."
                                value={formData[field.name] || ''}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    );
                }

                if (field.type === 'select') {
                    return (
                        <div key={field.name} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: '500', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                {field.label}
                            </label>
                            <select 
                                name={field.name} 
                                value={formData[field.name] || ''} 
                                onChange={handleChange} 
                                required
                                style={{ 
                                    width: '100%', 
                                    padding: '0.85rem 1rem', 
                                    borderRadius: '10px', 
                                    border: '1px solid rgba(255, 255, 255, 0.1)', 
                                    background: 'rgba(15, 23, 42, 0.6)', 
                                    color: '#f8fafc',
                                    fontSize: '1rem',
                                    transition: 'all 0.3s ease',
                                    outline: 'none',
                                    cursor: 'pointer'
                                }}
                                onFocus={(e) => {
                                    e.target.style.borderColor = '#6366f1';
                                    e.target.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.2)';
                                }}
                                onBlur={(e) => {
                                    e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                                    e.target.style.boxShadow = 'none';
                                }}
                            >
                                <option value="" disabled style={{ color: '#475569' }}>Select {field.label}</option>
                                {field.options && field.options.map(opt => (
                                    <option key={opt} value={opt} style={{ background: '#1e293b' }}>{opt}</option>
                                ))}
                            </select>
                        </div>
                    );
                }

                return (
                    <div key={field.name} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: '500', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {field.label}
                        </label>
                        <input
                            type={field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : field.type === 'tel' ? 'tel' : field.type === 'email' ? 'email' : 'text'}
                            name={field.name}
                            placeholder={field.label}
                            value={formData[field.name] || ''}
                            onChange={handleChange}
                            required
                            pattern={field.pattern}
                            title={field.title || field.label}
                            style={{ 
                                width: '100%', 
                                padding: '0.85rem 1rem', 
                                borderRadius: '10px', 
                                border: '1px solid rgba(255, 255, 255, 0.1)', 
                                background: 'rgba(15, 23, 42, 0.6)', 
                                color: '#f8fafc',
                                fontSize: '1rem',
                                transition: 'all 0.3s ease',
                                outline: 'none'
                            }}
                            onFocus={(e) => {
                                e.target.style.borderColor = '#6366f1';
                                e.target.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.2)';
                            }}
                            onBlur={(e) => {
                                e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                                e.target.style.boxShadow = 'none';
                            }}
                        />
                    </div>
                );
            })}
            
            <button 
                type="submit" 
                disabled={loading}
                style={{ 
                    width: '100%', 
                    marginTop: '1rem',
                    padding: '0.9rem',
                    background: '#6366f1',
                    color: 'white',
                    border: 'none',
                    borderRadius: '10px',
                    fontSize: '1rem',
                    fontWeight: '600',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s ease',
                    opacity: loading ? 0.7 : 1
                }}
                onMouseOver={(e) => !loading && (e.target.style.background = '#4f46e5')}
                onMouseOut={(e) => !loading && (e.target.style.background = '#6366f1')}
            >
                {loading ? 'Processing...' : 'Submit Automatically'}
            </button>
        </form>
    );
};

export default DynamicForm;
