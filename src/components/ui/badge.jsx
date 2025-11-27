import React from 'react';
import { clsx } from 'clsx';

const Badge = ({ children, variant = 'default', className, ...props }) => {
  const variants = {
    default: 'bg-gray-100 text-gray-800 border-gray-300',
    admin: 'bg-red-100 text-red-800 border-red-300',
    manager: 'bg-blue-100 text-blue-800 border-blue-300',
    driver: 'bg-green-100 text-green-800 border-green-300',
    success: 'bg-green-100 text-green-800 border-green-300',
    destructive: 'bg-red-100 text-red-800 border-red-300',
    primary: 'bg-blue-100 text-blue-800 border-blue-300',
    secondary: 'bg-gray-100 text-gray-800 border-gray-300',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        variants[variant] || variants.default,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};

export { Badge };
