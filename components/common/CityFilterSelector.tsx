'use client'

import { useLazyGetCitiesByNameQuery } from "@/rtk/services/locationService";
import { Search, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

interface CityFilterSelectorProps {
    value: string;                    // cityId (string | empty)
    onChange: (cityId: string) => void;
    placeholder?: string;
}

export function CityFilterSelector({
    value,
    onChange,
    placeholder = "Search cities..."
}: CityFilterSelectorProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [cityOptions, setCityOptions] = useState<Array<{ id: string; name: string }>>([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [selectedCity, setSelectedCity] = useState<{ id: string; name: string } | null>(null);

    const inputRef = useRef<HTMLInputElement>(null);
    const debounceRef = useRef<NodeJS.Timeout | null>(null);

    const [getCitiesByName, { data: citiesData, isLoading: isLoadingCities }] = useLazyGetCitiesByNameQuery();

    // Sync external value → selectedCity (when value changes from parent)
    useEffect(() => {
        if (value && !selectedCity) {
            // You might want to fetch the city name by ID here if needed
            // For now, we'll just let user see placeholder until they type
        } else if (!value) {
            setSelectedCity(null);
        }
    }, [value]);

    // Update dropdown when search results come
    useEffect(() => {
        if (citiesData?.success && citiesData.data) {
            setCityOptions(citiesData.data);
            setShowDropdown(true);
        }
    }, [citiesData]);

    const debouncedSearch = useCallback((term: string) => {
        if (debounceRef.current) clearTimeout(debounceRef.current);

        debounceRef.current = setTimeout(() => {
            if (term.trim().length >= 2) {
                getCitiesByName({ name: term.trim(), limit: 15 });
            } else {
                setCityOptions([]);
                setShowDropdown(false);
            }
        }, 300);
    }, [getCitiesByName]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setSearchTerm(val);
        setSelectedCity(null); // Important: clear selection while typing
        onChange(''); // Optional: clear filter while typing (or keep last if you prefer)

        if (val.length >= 2) {
            debouncedSearch(val);
        } else {
            setCityOptions([]);
            setShowDropdown(false);
        }
    };

    const selectCity = (city: { id: string; name: string }) => {
        setSelectedCity(city);
        setSearchTerm(city.name);
        setShowDropdown(false);
        setCityOptions([]);
        onChange(city.id);
        inputRef.current?.blur?.(); // Optional: lose focus after selection
    };

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedCity(null);
        setSearchTerm('');
        setCityOptions([]);
        setShowDropdown(false);
        onChange('');
        inputRef.current?.focus();
    };

    const handleFocus = () => {
        if (searchTerm.length >= 2) {
            setShowDropdown(true);
        }
    };

    const handleClickOutside = () => {
        if (selectedCity) {
            setSearchTerm(selectedCity.name);
        }
        setShowDropdown(false);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleGlobalClick = (e: MouseEvent) => {
            if (inputRef.current && !inputRef.current.contains(e.target as Node)) {
                handleClickOutside();
            }
        };
        if (showDropdown) {
            document.addEventListener('mousedown', handleGlobalClick);
            return () => document.removeEventListener('mousedown', handleGlobalClick);
        }
    }, [showDropdown, selectedCity]);

    return (
        <div className="relative">
            <div className="relative w-full">
                {/* Search Icon */}
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />

                {/* Input */}
                <input
                    ref={inputRef}
                    type="text"
                    value={searchTerm}
                    onChange={handleInputChange}
                    onFocus={handleFocus}
                    placeholder={placeholder}
                    autoComplete="off"
                    className="
      w-full
      pl-10 pr-10 py-2
      border border-gray-300
      rounded-md
      focus:border-transparent
      text-sm
    "
                />

                {/* Right Side — Clear Button OR Spinner */}
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">

                    {/* Loading Spinner */}
                    {isLoadingCities && (
                        <div className="animate-spin h-4 w-4 rounded-full border-2 border-gray-300 border-t-gray-700" />
                    )}

                    {/* Clear Button */}
                    {!isLoadingCities && (selectedCity || searchTerm) && (
                        <button
                            type="button"
                            onClick={handleClear}
                            className="text-gray-500 hover:text-gray-700 cursor-pointer"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}

                </div>
            </div>


            {/* Dropdown */}
            {showDropdown && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                    {cityOptions.length === 0 && searchTerm.length >= 2 && !isLoadingCities ? (
                        <div className="px-3 py-2 text-sm text-gray-500">
                            No cities found for "{searchTerm}"
                        </div>
                    ) : (
                        cityOptions.map((city) => (
                            <div
                                key={city.id}
                                className={`px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm border-b border-gray-100 last:border-b-0 ${selectedCity?.id === city.id ? 'bg-blue-50' : ''
                                    }`}
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    selectCity(city);
                                }}
                            >
                                {city.name}
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}