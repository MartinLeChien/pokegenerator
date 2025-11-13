import React from 'react';
import { PokemonListItem, ApiType } from '../types';
import { POKEMON_TYPE_COLORS } from '../constants';

interface PokemonCardProps {
    pokemon: PokemonListItem;
    onSelect: (id: number) => void;
    isCaught?: boolean;
}

const CaughtIndicator: React.FC = () => (
    <div className="absolute top-2 right-2 bg-gray-900/50 p-1 rounded-full z-10" title="Caught">
        <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png" alt="Caught" className="w-5 h-5" />
    </div>
);


const TypePill: React.FC<{ type: ApiType }> = ({ type }) => {
    const typeName = type.name as keyof typeof POKEMON_TYPE_COLORS;
    const bgColor = POKEMON_TYPE_COLORS[typeName] || 'bg-gray-500';

    return (
        <div className={`flex items-center gap-1 ${bgColor} text-white text-xs font-bold px-2 py-1 rounded-full`}>
            <img src={type.image} alt={type.name} className="w-4 h-4" />
            <span>{type.name}</span>
        </div>
    );
};

const PokemonCard: React.FC<PokemonCardProps> = ({ pokemon, onSelect, isCaught }) => {
    const primaryTypeName = pokemon.apiTypes[0].name as keyof typeof POKEMON_TYPE_COLORS;
    const gradientColor = POKEMON_TYPE_COLORS[primaryTypeName] || 'bg-gray-700';
    
    return (
        <div
            onClick={() => onSelect(pokemon.pokedexId)}
            className="relative bg-gray-800 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 ease-in-out cursor-pointer group"
        >
            {isCaught && <CaughtIndicator />}
            <div className={`p-4 ${gradientColor} flex justify-center items-center`}>
                <img
                    src={pokemon.image}
                    alt={pokemon.name}
                    className="w-40 h-40 object-contain group-hover:animate-pulse"
                    loading="lazy"
                />
            </div>
            <div className="p-4">
                <p className="text-gray-400 text-sm font-bold">#{String(pokemon.pokedexId).padStart(3, '0')}</p>
                <h3 className="text-xl font-bold capitalize truncate text-white mb-2">{pokemon.name}</h3>
                <div className="flex flex-wrap gap-2">
                    {pokemon.apiTypes.map(type => (
                        <TypePill key={type.name} type={type} />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default PokemonCard;
