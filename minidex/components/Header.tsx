import React from 'react';

const PokeballIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-4-9h8v2H8v-2zm4-5c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zm0 4c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z" />
        <path fill="red" d="M12 2a10 10 0 000 20 10 10 0 000-20zm0 1.5V12h8.5a8.5 8.5 0 00-8.5-8.5z" />
    </svg>
);


const Header: React.FC = () => {
    return (
        <header className="bg-red-600 shadow-lg">
            <div className="container mx-auto px-4 py-4 flex items-center justify-center gap-4">
                <PokeballIcon />
                <h1 className="text-3xl font-bold text-white tracking-wider" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                    MINIDEX
                </h1>
            </div>
        </header>
    );
};

export default Header;
