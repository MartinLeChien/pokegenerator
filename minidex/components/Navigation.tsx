import React from 'react';
import { View } from '../App';

interface NavigationProps {
    currentView: View;
    setCurrentView: (view: View) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, setCurrentView }) => {
    const navItems: { id: View; label: string }[] = [
        { id: 'minidex', label: 'Minidex' },
        { id: 'pokedex', label: 'My Pokédex' },
        { id: 'marketplace', label: 'Marketplace' },
    ];

    return (
        <nav className="mb-8 flex justify-center border-b-2 border-gray-700">
            {navItems.map(item => (
                <button
                    key={item.id}
                    onClick={() => setCurrentView(item.id)}
                    className={`px-4 md:px-6 py-3 text-base md:text-lg font-bold transition-colors duration-200 focus:outline-none -mb-0.5 ${
                        currentView === item.id
                            ? 'text-red-500 border-b-4 border-red-500'
                            : 'text-gray-400 hover:text-white'
                    }`}
                    aria-current={currentView === item.id ? 'page' : undefined}
                >
                    {item.label}
                </button>
            ))}
        </nav>
    );
};

export default Navigation;
