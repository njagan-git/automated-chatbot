import React from 'react';

const Input = ({ label, icon: Icon, type = 'text', placeholder, value, onChange, required = false, className = '', ...props }) => {
    return (
        <div className={`input-group ${className}`}>
            {label && <label style={{ textAlign: props.style?.textAlign || 'left' }}>{label}</label>}
            <div style={{ position: 'relative' }}>
                {Icon && (
                    <Icon style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', width: '18px' }} />
                )}
                <input 
                    type={type} 
                    placeholder={placeholder} 
                    value={value}
                    onChange={onChange}
                    style={{ paddingLeft: Icon ? '2.5rem' : '1rem' }}
                    required={required}
                    {...props}
                />
            </div>
        </div>
    );
};

export default Input;
