import React from 'react';

const Card = ({ children, className = '', ...props }) => {
    return (
        <div className={`bg-surface shadow-md rounded-lg p-6 border border-border ${className}`} {...props}>
            {children}
        </div>
    );
};

export default Card;
