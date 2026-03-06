'use client'

import {
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
    City,
    useLazyGetCitiesByNameQuery,
} from "@/rtk/services/locationService";
import { X } from "lucide-react";
import { Control, get } from "react-hook-form";
import { useCallback, useEffect, useRef, useState } from "react";

interface CitySelectProps {
    control: Control<any>;
    name: string;
    label?: string;
    placeholder?: string;
    onSelect?: (_: City) => City | void;
}

export function CityFormSelector({
    control,
    name,
    label = "City *",
    placeholder = "Start typing city name...",
    onSelect = () => { },
}: CitySelectProps) {
    const [citySearch, setCitySearch] = useState("");
    const [cityOptions, setCityOptions] = useState<City[]>([]);
    const [showCityDropdown, setShowCityDropdown] = useState(false);
    const [selectedCity, setSelectedCity] = useState<{ id: string; name: string } | null>(null);
    const [prefilledApplied, setPrefilledApplied] = useState(false);

    const debounceRef = useRef<NodeJS.Timeout | null>(null);

    const cityFieldValue = get(control._formValues, name);

    const [getCitiesByName, { data: citiesData, isLoading: isLoadingCities }] =
        useLazyGetCitiesByNameQuery();

    const debouncedSearch = useCallback(
        (text: string) => {
            if (debounceRef.current) clearTimeout(debounceRef.current);

            debounceRef.current = setTimeout(() => {
                if (text.length >= 2) {
                    getCitiesByName({ name: text, limit: 10 });
                }
            }, 300);
        },
        [getCitiesByName]
    );

    useEffect(() => {
        if (citiesData?.success && citiesData.data) {
            setCityOptions(citiesData.data);
            setShowCityDropdown(true);
        }
    }, [citiesData]);

    useEffect(() => {
        if (!prefilledApplied && cityFieldValue?.id) {
            setSelectedCity({
                id: cityFieldValue.id,
                name: cityFieldValue.name,
            });
            setCitySearch(cityFieldValue.name);
            setPrefilledApplied(true);
        }
    }, [cityFieldValue, prefilledApplied]);


    const handleCitySearch = (value: string) => {
        setCitySearch(value);

        if (value.length >= 2) {
            debouncedSearch(value);
        } else {
            setCityOptions([]);
            setShowCityDropdown(false);
        }
    };

    const handleCitySelect = (
        city: City,
        onChange: (value: { id: string; name: string }) => void
    ) => {
        const cityValue = { id: city.id, name: city.name };

        setSelectedCity(cityValue);
        setCitySearch(city.name);
        setShowCityDropdown(false);
        setCityOptions([]);
        onChange(cityValue);
        onSelect(city);
    };


    const handleClearCity = (
        onChange: (value: { id: string; name: string }) => void
    ) => {
        setSelectedCity(null);
        setCitySearch("");
        setCityOptions([]);
        setShowCityDropdown(false);
        onChange({ id: "", name: "" });
        setPrefilledApplied(true);
    };

    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <FormItem className="relative">
                    <FormLabel>{label}</FormLabel>

                    <FormControl>
                        <div className="relative">
                            <Input
                                value={selectedCity ? selectedCity.name : citySearch}
                                placeholder={placeholder}
                                autoComplete="off"
                                readOnly={!!selectedCity}
                                className={`${selectedCity ? "bg-gray-50 cursor-default" : ""} pr-10`}
                                onChange={(e) => {
                                    if (selectedCity) return;

                                    const value = e.target.value;
                                    handleCitySearch(value);
                                }}
                                onFocus={() => {
                                    if (!selectedCity && cityOptions.length > 0) {
                                        setShowCityDropdown(true);
                                    }
                                }}
                                onBlur={() =>
                                    setTimeout(() => setShowCityDropdown(false), 200)
                                }
                            />

                            {selectedCity && (
                                <button
                                    type="button"
                                    onClick={() => handleClearCity(field.onChange)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-red-400 hover:text-red-600"
                                >
                                    <X size={16} />
                                </button>
                            )}

                            {!selectedCity && isLoadingCities && (
                                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
                                </div>
                            )}

                            {!selectedCity && showCityDropdown && cityOptions.length > 0 && (
                                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                                    {cityOptions.map((city) => (
                                        <div
                                            key={city.id}
                                            onMouseDown={(e) => {
                                                e.preventDefault();
                                                handleCitySelect(city, field.onChange);
                                            }}
                                            className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm border-b border-gray-100 last:border-b-0"
                                        >
                                            {city.name}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {!selectedCity &&
                                showCityDropdown &&
                                cityOptions.length === 0 &&
                                citySearch.length >= 2 &&
                                !isLoadingCities && (
                                    <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg">
                                        <div className="px-3 py-2 text-sm text-gray-500">
                                            No cities found for "{citySearch}"
                                        </div>
                                    </div>
                                )}
                        </div>
                    </FormControl>

                    <FormMessage />
                </FormItem>
            )}
        />
    );
}
