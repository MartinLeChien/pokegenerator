import React, { useState, useEffect } from 'react';
import { PokemonDetails, ApiType, PokemonListItem } from '../types';
import { getPokemonById } from '../services/pokedexService';
import Loader from './Loader';
import { POKEMON_TYPE_COLORS } from '../constants';
import { View } from '../App';

interface PokemonDetailModalProps {
    pokemonId: number;
    onClose: () => void;
    isCaught: boolean;
    onCatch: (id: number) => void;
    onRelease: (id: number) => void;
    currentView: View;
    userPokedex: PokemonListItem[];
    onTrade: (userPokemonId: number, marketPokemonId: number) => void;
}

const TypePill: React.FC<{ type: ApiType }> = ({ type }) => {
    const typeName = type.name as keyof typeof POKEMON_TYPE_COLORS;
    const bgColor = POKEMON_TYPE_COLORS[typeName] || 'bg-gray-500';

    return (
        <div className={`flex items-center gap-2 ${bgColor} text-white text-sm font-bold px-3 py-1.5 rounded-full`}>
            <img src={type.image} alt={type.name} className="w-5 h-5" />
            <span>{type.name}</span>
        </div>
    );
};

const StatBar: React.FC<{ name: string, value: number, color: string }> = ({ name, value, color }) => {
    const percentage = Math.min((value / 255) * 100, 100);
    return (
        <div className="flex items-center gap-2 w-full">
            <span className="w-1/3 text-sm font-semibold text-gray-300 capitalize">{name}</span>
            <div className="w-2/3 bg-gray-600 rounded-full h-4">
                <div
                    className={`${color} h-4 rounded-full flex items-center justify-end pr-2 text-xs font-bold text-white`}
                    style={{ width: `${percentage}%` }}
                >
                    {value}
                </div>
            </div>
        </div>
    );
};

const PokemonDetailModal: React.FC<PokemonDetailModalProps> = ({ 
    pokemonId, 
    onClose,
    isCaught,
    onCatch,
    onRelease,
    currentView,
    userPokedex,
    onTrade
}) => {
    const [pokemon, setPokemon] = useState<PokemonDetails | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isTrading, setIsTrading] = useState(false);
    const [selectedTradePokemonId, setSelectedTradePokemonId] = useState<number | null>(null);

    useEffect(() => {
        const fetchPokemonDetails = async () => {
            if (!pokemonId) return;
            setIsLoading(true);
            setIsTrading(false); // Reset trading state when new pokemon is selected
            setSelectedTradePokemonId(null);
            try {
                const data = await getPokemonById(pokemonId);
                setPokemon(data);
                setError(null);
            } catch (err) {
                setError('Could not load Pokémon details.');
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchPokemonDetails();
    }, [pokemonId]);
    
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    if (!pokemonId) return null;

    const handleConfirmTrade = () => {
        if (selectedTradePokemonId && pokemon) {
            onTrade(selectedTradePokemonId, pokemon.pokedexId);
        }
    };

    const renderActions = () => {
        if (isTrading) return null;

        if (currentView === 'marketplace') {
            if (isCaught) {
                 return (
                    <div className="w-full bg-gray-700 text-white/50 font-bold py-3 px-4 rounded-lg text-center">Already in your Pokédex</div>
                );
            }
            return (
                <button
                    onClick={() => setIsTrading(true)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition-colors"
                >
                    Trade for this Pokémon
                </button>
            );
        }

        if (isCaught) {
            return (
                 <button
                    onClick={() => pokemon && onRelease(pokemon.pokedexId)}
                    className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-3 px-4 rounded-lg transition-colors"
                >
                    Release to Marketplace
                </button>
            );
        }

        return (
            <button
                onClick={() => pokemon && onCatch(pokemon.pokedexId)}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition-colors"
            >
                Catch this Pokémon
            </button>
        );
    };


    const primaryTypeName = pokemon?.apiTypes[0].name as keyof typeof POKEMON_TYPE_COLORS;
    const gradientColor = POKEMON_TYPE_COLORS[primaryTypeName] || 'bg-gray-700';

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4"
            onClick={onClose}
        >
            <div
                className="bg-gray-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative shadow-2xl border-2 border-gray-700"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-white bg-red-600 hover:bg-red-700 rounded-full w-8 h-8 flex items-center justify-center z-20 transition-colors"
                    aria-label="Close"
                >
                    &#x2715;
                </button>

                {isLoading ? (
                    <div className="h-96 flex items-center justify-center"><Loader /></div>
                ) : error ? (
                    <div className="h-96 flex items-center justify-center text-red-400">{error}</div>
                ) : pokemon && (
                    <div>
                        <div className={`p-6 rounded-t-2xl ${gradientColor} relative`}>
                            <div className="flex flex-col md:flex-row items-center gap-6">
                                <img src={pokemon.image} alt={pokemon.name} className="w-48 h-48 md:w-64 md:h-64 object-contain -mb-16 md:mb-0 transform md:-translate-y-8 z-10" />
                                <div className="text-center md:text-left">
                                    <p className="text-xl font-bold text-white opacity-70">#{String(pokemon.pokedexId).padStart(3, '0')}</p>
                                    <h2 className="text-4xl md:text-5xl font-extrabold capitalize text-white mb-2">{pokemon.name}</h2>
                                    <div className="flex justify-center md:justify-start gap-2">
                                        {pokemon.apiTypes.map(type => <TypePill key={type.name} type={type} />)}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                           {/* Stats, Resistances, Evolutions... */}
                            <div>
                                <h3 className="text-xl font-bold mb-4 text-red-400 border-b-2 border-gray-700 pb-2">Stats</h3>
                                <div className="space-y-3">
                                    <StatBar name="HP" value={pokemon.stats.HP} color="bg-green-500" />
                                    <StatBar name="Attack" value={pokemon.stats.attack} color="bg-red-500" />
                                    <StatBar name="Defense" value={pokemon.stats.defense} color="bg-blue-500" />
                                    <StatBar name="Sp. Attack" value={pokemon.stats.special_attack} color="bg-purple-500" />
                                    <StatBar name="Sp. Defense" value={pokemon.stats.special_defense} color="bg-yellow-500" />
                                    <StatBar name="Speed" value={pokemon.stats.speed} color="bg-pink-500" />
                                </div>
                            </div>
                            
                            <div>
                                <h3 className="text-xl font-bold mb-4 text-red-400 border-b-2 border-gray-700 pb-2">Resistances</h3>
                                 <div className="space-y-3">
                                    <div>
                                        <h4 className="font-semibold text-green-400">Weak Against</h4>
                                        <p className="text-sm text-gray-300 flex flex-wrap gap-1.5">
                                            {pokemon.apiResistances.filter(r => r.damage_multiplier > 1).map(r => r.name).join(', ') || 'None'}
                                        </p>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-yellow-400">Resistant To</h4>
                                        <p className="text-sm text-gray-300 flex flex-wrap gap-1.5">
                                            {pokemon.apiResistances.filter(r => r.damage_multiplier < 1).map(r => r.name).join(', ') || 'None'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="md:col-span-2">
                                <h3 className="text-xl font-bold mb-4 text-red-400 border-b-2 border-gray-700 pb-2">Evolution Chain</h3>
                                <div className="flex items-center justify-center gap-2 md:gap-4 flex-wrap">
                                    {pokemon.apiPreEvolution !== 'none' && (
                                        <>
                                            <div className="text-center">
                                                <img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.apiPreEvolution.pokedexId}.png`} alt={pokemon.apiPreEvolution.name} className="w-20 h-20" />
                                                <p className="capitalize text-sm">{pokemon.apiPreEvolution.name}</p>
                                            </div>
                                            <span className="text-2xl font-bold text-gray-500">&rarr;</span>
                                        </>
                                    )}
                                    <div className="text-center p-2 bg-gray-700 rounded-lg">
                                        <img src={pokemon.image} alt={pokemon.name} className="w-24 h-24" />
                                        <p className="capitalize text-sm font-bold">{pokemon.name}</p>
                                    </div>
                                    {pokemon.apiEvolutions.length > 0 && (
                                      <>
                                          <span className="text-2xl font-bold text-gray-500">&rarr;</span>
                                          {pokemon.apiEvolutions.map(evo => (
                                              <div className="text-center" key={evo.pokedexId}>
                                                  <img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${evo.pokedexId}.png`} alt={evo.name} className="w-20 h-20" />
                                                  <p className="capitalize text-sm">{evo.name}</p>
                                              </div>
                                          ))}
                                      </>
                                    )}
                                    {pokemon.apiEvolutions.length === 0 && pokemon.apiPreEvolution === 'none' && (
                                      <p className="text-gray-400">This Pokémon does not evolve.</p>
                                    )}
                                </div>
                            </div>
                        </div>

                         <div className="p-6 border-t-2 border-gray-700">
                            {isTrading ? (
                                <div>
                                    <h3 className="text-xl font-bold mb-4 text-green-400">Select a Pokémon to Trade</h3>
                                    {userPokedex.length > 0 ? (
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-h-48 overflow-y-auto p-2 bg-gray-900 rounded-lg">
                                            {userPokedex.map(p => (
                                                <div 
                                                    key={p.pokedexId}
                                                    onClick={() => setSelectedTradePokemonId(p.pokedexId)}
                                                    className={`p-2 bg-gray-800 rounded-lg cursor-pointer transition-all border-2 ${selectedTradePokemonId === p.pokedexId ? 'border-green-500 scale-105' : 'border-transparent hover:border-gray-600'}`}
                                                >
                                                    <img src={p.sprite} alt={p.name} className="mx-auto w-16 h-16" />
                                                    <p className="text-center text-xs capitalize truncate">{p.name}</p>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-center text-gray-400">You have no Pokémon to trade.</p>
                                    )}
                                    <div className="mt-4 flex gap-4">
                                        <button 
                                            onClick={() => setIsTrading(false)} 
                                            className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button 
                                            onClick={handleConfirmTrade}
                                            disabled={!selectedTradePokemonId}
                                            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
                                        >
                                            Confirm Trade
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                renderActions()
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PokemonDetailModal;
