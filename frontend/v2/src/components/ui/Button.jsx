import React from 'react';
import { Loader2 } from 'lucide-react';

const Button = ({ children, loading = false, type = 'button', disabled = false, className = 'auth-btn', ...props }) => {
    return (
        <button 
            type={type} 
            className={className} 
            disabled={loading || disabled}
            {...props}
        >
            {loading ? <Loader2 className="animate-spin" /> : children}
        </button>
    );
};

export default Button;
