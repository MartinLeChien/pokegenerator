import React from 'react';
import { ApiType } from '../types';
import { POKEMON_TYPE_COLORS } from '../constants';

interface TypeFilterProps {
    types: ApiType[];
    selectedType: string | null;
    onSelectType: (type: string | null) => void;
}

const TypeFilter: React.FC<TypeFilterProps> = ({ types, selectedType, onSelectType }) => {
    return (
        <div className="flex flex-wrap items-center gap-2">
             <button
                onClick={() => onSelectType(null)}
                className={`px-3 py-2 text-sm font-bold rounded-lg transition-all duration-200 ${
                    !selectedType
                        ? 'bg-red-600 text-white shadow-md'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
            >
                All
            </button>
            {types.map(type => {
                 const typeName = type.name as keyof typeof POKEMON_TYPE_COLORS;
                 const bgColor = POKEMON_TYPE_COLORS[typeName] || 'bg-gray-500';
                 const isSelected = selectedType === type.name;

                return (
                    <button
                        key={type.name}
                        onClick={() => onSelectType(type.name)}
                        className={`flex items-center gap-1.5 px-3 py-2 text-sm font-bold rounded-lg transition-all duration-200 ${
                            isSelected
                                ? `${bgColor} text-white shadow-md scale-105`
                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                    >
                        <img src={type.image} alt={type.name} className="w-4 h-4" />
                        {type.name}
                    </button>
                );
            })}
        </div>
    );
};

export default TypeFilter;
