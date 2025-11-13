import { PokemonDetails, PokedexResponse, ApiType } from '../types';

const API_BASE_URL = 'https://epsi-minidex-api.onrender.com/api/v1';

async function handleResponse<T,>(response: Response): Promise<T> {
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API call failed with status ${response.status}: ${errorText}`);
    }
    return response.json();
}

export const getAllPokemon = async (page: number = 1, limit: number = 20): Promise<PokedexResponse> => {
    const response = await fetch(`${API_BASE_URL}/pokedex?page=${page}&limit=${limit}`);
    return handleResponse<PokedexResponse>(response);
};

export const getPokemonById = async (id: number): Promise<PokemonDetails> => {
    const response = await fetch(`${API_BASE_URL}/pokemon/${id}`);
    return handleResponse<PokemonDetails>(response);
};

export const getAllTypes = async (): Promise<ApiType[]> => {
    const response = await fetch(`${API_BASE_URL}/types`);
    return handleResponse<ApiType[]>(response);
};
