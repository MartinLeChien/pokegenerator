import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { getAllPokemon, getAllTypes } from './services/pokedexService';
import { PokemonListItem, ApiType } from './types';
import Header from './components/Header';
import PokemonCard from './components/PokemonCard';
import PokemonDetailModal from './components/PokemonDetailModal';
import Loader from './components/Loader';
import SearchBar from './components/SearchBar';
import TypeFilter from './components/TypeFilter';
import Navigation from './components/Navigation';
import useLocalStorage from './hooks/useLocalStorage';

export type View = 'minidex' | 'pokedex' | 'marketplace';

const App: React.FC = () => {
    const [allPokemon, setAllPokemon] = useState<PokemonListItem[]>([]);
    const [types, setTypes] = useState<ApiType[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const [searchTerm, setSearchTerm] = useState<string>('');
    const [selectedType, setSelectedType] = useState<string | null>(null);
    const [selectedPokemonId, setSelectedPokemonId] = useState<number | null>(null);

    const [currentView, setCurrentView] = useState<View>('minidex');
    const [userPokedex, setUserPokedex] = useLocalStorage<number[]>('userPokedex', []);
    const [marketplaceListings, setMarketplaceListings] = useLocalStorage<number[]>('marketplaceListings', []);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                setIsLoading(true);
                const pokemonResponse = await getAllPokemon(1, 151);
                const typesResponse = await getAllTypes();
                setAllPokemon(pokemonResponse.data);
                setTypes(typesResponse);
                setError(null);
            } catch (err) {
                setError('Failed to fetch Pokémon data. Please try again later.');
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchInitialData();
    }, []);

    // Seed marketplace on first load to make it feel alive
    useEffect(() => {
        if (!isLoading && allPokemon.length > 0 && marketplaceListings.length === 0) {
            const seedListings: number[] = [];
            let attempts = 0;
            while (seedListings.length < 10 && attempts < 151) {
                const randomPokemon = allPokemon[Math.floor(Math.random() * allPokemon.length)];
                if (!userPokedex.includes(randomPokemon.pokedexId) && !seedListings.includes(randomPokemon.pokedexId)) {
                    seedListings.push(randomPokemon.pokedexId);
                }
                attempts++;
            }
            setMarketplaceListings(seedListings);
        }
    }, [isLoading, allPokemon, userPokedex, marketplaceListings.length, setMarketplaceListings]);


    const handleCatchPokemon = useCallback((id: number) => {
        if (!userPokedex.includes(id)) {
            setUserPokedex(prev => [...prev, id]);
        }
        // Also remove from marketplace if user catches it from there
        if (marketplaceListings.includes(id)) {
            setMarketplaceListings(prev => prev.filter(pId => pId !== id));
        }
    }, [userPokedex, marketplaceListings, setUserPokedex, setMarketplaceListings]);

    const handleReleasePokemon = useCallback((id: number) => {
        setUserPokedex(prev => prev.filter(pId => pId !== id));
        if (!marketplaceListings.includes(id)) {
            setMarketplaceListings(prev => [...prev, id]);
        }
        handleCloseModal();
    }, [marketplaceListings, setUserPokedex, setMarketplaceListings]);
    
    const handleTrade = useCallback((userPokemonId: number, marketPokemonId: number) => {
        // Add market Pokemon to user's Pokedex and remove from marketplace
        setUserPokedex(prev => [...prev.filter(id => id !== userPokemonId), marketPokemonId]);
        
        // Add user's Pokemon to marketplace and remove from there (if it was somehow listed)
        setMarketplaceListings(prev => [...prev.filter(id => id !== marketPokemonId), userPokemonId]);

        handleCloseModal();
    }, [setUserPokedex, setMarketplaceListings]);

    const pokemonToShow = useMemo(() => {
        let sourceList: PokemonListItem[] = [];
        if (currentView === 'minidex') {
            sourceList = allPokemon;
        } else if (currentView === 'pokedex') {
            sourceList = allPokemon.filter(p => userPokedex.includes(p.pokedexId));
        } else if (currentView === 'marketplace') {
            sourceList = allPokemon.filter(p => marketplaceListings.includes(p.pokedexId));
        }

        return sourceList
            .filter(pokemon =>
                pokemon.name.toLowerCase().includes(searchTerm.toLowerCase())
            )
            .filter(pokemon => {
                if (!selectedType) return true;
                return pokemon.apiTypes.some(type => type.name === selectedType);
            });
    }, [currentView, allPokemon, userPokedex, marketplaceListings, searchTerm, selectedType]);


    const handleSelectPokemon = useCallback((id: number) => {
        setSelectedPokemonId(id);
    }, []);

    const handleCloseModal = useCallback(() => {
        setSelectedPokemonId(null);
    }, []);


    return (
        <div className="min-h-screen bg-gray-900 font-sans">
            <Header />

            <main className="container mx-auto px-4 py-8">
                <Navigation currentView={currentView} setCurrentView={setCurrentView} />

                <div className="flex flex-col md:flex-row gap-4 mb-8 sticky top-0 bg-gray-900 py-4 z-10">
                    <SearchBar onSearch={setSearchTerm} />
                    <TypeFilter types={types} selectedType={selectedType} onSelectType={setSelectedType} />
                </div>

                {isLoading ? (
                    <div className="flex justify-center items-center h-64">
                        <Loader />
                    </div>
                ) : error ? (
                    <div className="text-center text-red-400 bg-red-900/20 p-4 rounded-lg">
                        <p className="font-bold text-lg">An error occurred</p>
                        <p>{error}</p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                            {pokemonToShow.length > 0 ? (
                                pokemonToShow.map(pokemon => (
                                    <PokemonCard 
                                      key={pokemon.pokedexId} 
                                      pokemon={pokemon} 
                                      onSelect={handleSelectPokemon}
                                      isCaught={userPokedex.includes(pokemon.pokedexId)}
                                    />
                                ))
                            ) : (
                                <div className="col-span-full text-center text-gray-400 py-16">
                                     <h2 className="text-2xl font-bold">
                                        {currentView === 'pokedex' && 'Your Pokédex is Empty'}
                                        {currentView === 'marketplace' && 'The Marketplace is Empty'}
                                        {currentView === 'minidex' && 'No Pokémon Found'}
                                    </h2>
                                    <p>
                                        {currentView === 'pokedex' && 'Go to the Minidex to catch some Pokémon!'}
                                        {currentView === 'marketplace' && 'Check back later for new listings, or release one of your own.'}
                                        {currentView === 'minidex' && 'Try adjusting your search or filters.'}
                                    </p>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </main>

            {selectedPokemonId && (
                <PokemonDetailModal
                    pokemonId={selectedPokemonId}
                    onClose={handleCloseModal}
                    isCaught={userPokedex.includes(selectedPokemonId)}
                    onCatch={handleCatchPokemon}
                    onRelease={handleReleasePokemon}
                    currentView={currentView}
                    onTrade={handleTrade}
                    userPokedex={allPokemon.filter(p => userPokedex.includes(p.pokedexId))}
                />
            )}
        </div>
    );
};

export default App;
