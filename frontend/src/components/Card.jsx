import React from 'react';

const Card = ({ children, className = '', title, subtitle, icon: Icon }) => {
  return (
    <div className={`card ${className}`}>
      {(title || Icon) && (
        <div className="flex items-center space-x-3 mb-4">
          {Icon && (
            <div className="bg-airline-blue-100 p-2 rounded-lg">
              <Icon className="text-airline-blue-600 text-xl" />
            </div>
          )}
          <div>
            {title && (
              <h3 className="text-lg font-semibold text-airline-gray-800">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-sm text-airline-gray-600">{subtitle}</p>
            )}
          </div>
        </div>
      )}
      {children}
    </div>
  );
};

export default Card;