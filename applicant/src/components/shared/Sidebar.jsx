import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import background from '../../assets/background.jpg';

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuStructure = [
    {
      items: [
        {
          path: '/dashboard',
          label: 'Dashboard',
          icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        },
        {
          path: '/apply-loan',
          label: 'Apply for Loan',
          icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        },
        {
          path: '/loans',
          label: 'My Loans',
          icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        },
       
       
        {
          path: '/profile',
          label: 'Profile',
          icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        }
      ]
    }
  ];

  return (
    <div className={`h-screen bg-[#011325] text-gray-300 w-64 fixed left-0 top-0 transition-all duration-300 ${isOpen ? '' : '-translate-x-48'}`}
         style={{ overflowY: 'scroll', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
      <style>
        {`
          /* Hide scrollbar for Chrome, Safari and Opera */
          div::-webkit-scrollbar {
            display: none;
          }
        `}
      </style>

      {/* Header */}
      <div className="flex items-center p-4 border-b border-gray-700">
        <div className="flex items-center space-x-3">
          <img 
            src={background} 
            alt="Logo" 
            className="w-8 h-8 rounded-full object-cover"
          />
          <span className="font-semibold text-white">Loan System</span>
        </div>
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="ml-auto p-2 rounded-lg hover:bg-gray-700"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
        </button>
      </div>

      {/* Navigation */}
      <nav className="p-4">
        {menuStructure.map((section, index) => (
          <div key={index} className="mb-4">
            <ul className="space-y-1">
              {section.items.map((item) => (
                <li key={item.path} className="border-b border-gray-700/30">
                  <Link
                    to={item.path}
                    className={`flex items-center space-x-3 p-2 rounded-lg transition-colors
                      ${location.pathname === item.path 
                        ? 'bg-gray-700/75 text-white' 
                        : 'hover:bg-gray-700/50'}`}
                  >
                    {item.icon}
                    <span className="text-sm">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        
        {/* Logout button */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 p-2 rounded-lg transition-colors text-sm hover:bg-gray-700/50 text-gray-300 "
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span>Logout</span>
        </button>
      </nav>
    </div>
  );
};

export default Sidebar; 