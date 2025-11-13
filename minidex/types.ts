export interface ApiType {
  name: string;
  image: string;
}

export interface PokemonListItem {
  pokedexId: number;
  name: string;
  image: string;
  sprite: string;
  slug: string;
  apiTypes: ApiType[];
  apiGeneration: number;
}

export interface PokemonStat {
  name: string;
  stats: number;
}

export interface PokemonResistance {
  name: string;
  damage_multiplier: number;
  damage_relation: string;
}

export interface PokemonEvolution {
  name: string;
  pokedexId: number;
}

export interface PokemonDetails extends PokemonListItem {
  stats: {
    HP: number;
    attack: number;
    defense: number;
    special_attack: number;
    special_defense: number;
    speed: number;
  };
  apiResistances: PokemonResistance[];
  apiEvolutions: PokemonEvolution[];
  apiPreEvolution: PokemonEvolution | 'none';
}

export interface PokedexResponse {
    data: PokemonListItem[];
    total: number;
    limit: number;
    page: number;
    pages: number;
}
