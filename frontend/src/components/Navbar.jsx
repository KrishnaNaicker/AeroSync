import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaPlane, FaChartLine, FaBoxes, FaClock, FaHome } from 'react-icons/fa';

const Navbar = () => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: FaHome },
    { path: '/flights', label: 'Flight Scheduler', icon: FaPlane },
    { path: '/cargo', label: 'Cargo Optimizer', icon: FaBoxes },
    { path: '/delays', label: 'Delay Advisor', icon: FaClock },
  ];

  return (
    <nav className="bg-white shadow-lg border-b border-airline-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="bg-airline-blue-600 p-2 rounded-lg">
              <FaPlane className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-airline-gray-800">
                AeroSync
              </h1>
              <p className="text-sm text-airline-gray-500">
                Intelligent Airline and Cargo Scheduler.
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors duration-200 ${
                    isActive
                      ? 'bg-airline-blue-100 text-airline-blue-700'
                      : 'text-airline-gray-600 hover:bg-airline-gray-100 hover:text-airline-gray-800'
                  }`}
                >
                  <Icon className="text-lg" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;