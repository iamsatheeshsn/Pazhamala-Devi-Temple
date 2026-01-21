import React from 'react';

const Input = ({ label, className = '', ...props }) => {
    return (
        <div className={`flex flex-col gap-1 ${className}`}>
            {label && <label className="text-sm font-medium text-text-muted">{label}</label>}
            <input
                className="border border-border rounded p-2 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                {...props}
            />
        </div>
    );
};

export default Input;
