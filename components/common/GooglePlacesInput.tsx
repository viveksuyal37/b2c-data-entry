'use client'

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useCallback, useEffect, useRef, useState } from "react";
import { Control } from "react-hook-form";

interface GooglePlacesInputProps {
    control: Control<any>;
    name: string;
    label?: string;
    placeholder?: string;
    disabled?: boolean;
    bounds?: {
        north: number;
        south: number;
        east: number;
        west: number;
    };
    onPlaceSelect?: (place: google.maps.places.PlaceResult) => void;
    onManualChange?: () => void;
    placeTypes?: string[];
    validationTypes?: string[];
    strictBounds?: boolean;
    countryRestriction?: string;
    customValidation?: (place: google.maps.places.PlaceResult) => { isValid: boolean; message?: string };
    validationMessages?: {
        invalidType?: string;
        outOfBounds?: string;
        custom?: string;
    };
}

export function GooglePlacesInput({
    control,
    name,
    label = "Location *",
    placeholder = "Enter location...",
    disabled = false,
    bounds,
    onPlaceSelect,
    onManualChange,
    placeTypes = ['(regions)'],
    validationTypes = ['locality', 'sublocality', 'sublocality_level_1', 'sublocality_level_2', 'neighborhood'],
    strictBounds = true,
    countryRestriction = 'IN',
    customValidation,
    validationMessages = {
        invalidType: 'Please select a valid location type',
        outOfBounds: 'Please select a location within the specified area',
        custom: 'Invalid selection'
    }
}: GooglePlacesInputProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [validationMessage, setValidationMessage] = useState<string>('');
    const fieldRef = useRef<any>(null);

    // Initialize Google Places API
    useEffect(() => {
        if (typeof window === "undefined") return;

        let cancelled = false;

        const loadGoogleMaps = async () => {
            try {
                setIsLoading(true);

                if (window.google?.maps?.places) {
                    setIsLoaded(true);
                    return;
                }

                const existingScript = document.querySelector(
                    'script[src*="maps.googleapis.com/maps/api/js"]'
                ) as HTMLScriptElement | null;

                if (existingScript) {
                    existingScript.addEventListener("load", () => {
                        if (!cancelled) setIsLoaded(true);
                    });
                    return;
                }

                const script = document.createElement("script");
                script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places`;
                script.async = true;
                script.defer = true;

                script.onload = () => {
                    if (!cancelled) setIsLoaded(true);
                };

                script.onerror = () => {
                    console.error("Failed to load Google Maps API");
                };

                document.head.appendChild(script);
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        loadGoogleMaps();

        return () => {
            cancelled = true;
        };
    }, []);

    const handlePlaceSelect = useCallback((place: google.maps.places.PlaceResult, field: any) => {
        if (!place || !place.formatted_address) return;
        const isValidType = validationTypes.length === 0 ||
            place.types?.some(type => validationTypes.includes(type));
        let isWithinBounds = true;
        if (bounds && strictBounds && place.geometry?.location) {
            const lat = place.geometry.location.lat();
            const lng = place.geometry.location.lng();
            isWithinBounds = lat >= bounds.south && lat <= bounds.north &&
                lng >= bounds.west && lng <= bounds.east;
        }
        let customValidationResult = { isValid: true, message: '' };
        if (customValidation) {
            const result = customValidation(place);
            customValidationResult = {
                isValid: result.isValid,
                message: result.message || ''
            };
        }
        const isValid = isValidType && isWithinBounds && customValidationResult.isValid;

        if (isValid) {
            setValidationMessage('');
            const addressValue = place.formatted_address || place.name || '';
            if (field && field.onChange) {
                field.onChange(addressValue);
            }
            if (inputRef.current) {
                inputRef.current.value = addressValue;
            }

            if (onPlaceSelect) {
                onPlaceSelect(place);
            }
        } else {
            if (inputRef.current && field && field.value) {
                inputRef.current.value = field.value;
            }

            let errorMessage = validationMessages.custom || 'Invalid selection';

            if (!customValidationResult.isValid) {
                errorMessage = customValidationResult.message || validationMessages.custom || 'Invalid selection';
            } else if (!isValidType) {
                errorMessage = validationMessages.invalidType || 'Please select a valid location type';
            } else if (!isWithinBounds) {
                errorMessage = validationMessages.outOfBounds || 'Please select a location within the specified area';
            }

            setValidationMessage(errorMessage);
            setTimeout(() => setValidationMessage(''), 3000);
        }
    }, [bounds, strictBounds, validationTypes, customValidation, validationMessages, onPlaceSelect]);

    useEffect(() => {
        if (!isLoaded || !inputRef.current || disabled) return;

        try {
            const autocomplete = new google.maps.places.Autocomplete(inputRef.current, {
                types: placeTypes,
                fields: ['place_id', 'name', 'formatted_address', 'geometry', 'types', 'address_components']
            });

            if (bounds) {
                const googleBounds = new google.maps.LatLngBounds(
                    new google.maps.LatLng(bounds.south, bounds.west),
                    new google.maps.LatLng(bounds.north, bounds.east)
                );
                autocomplete.setBounds(googleBounds);
                autocomplete.setOptions({
                    strictBounds: strictBounds,
                    componentRestrictions: countryRestriction ? { country: countryRestriction } : undefined
                });
            }

            autocompleteRef.current = autocomplete;

            let placeChangedListener: google.maps.MapsEventListener | null = null;

            placeChangedListener = autocomplete.addListener('place_changed', () => {
                const place = autocomplete.getPlace();
                if (fieldRef.current) {
                    handlePlaceSelect(place, fieldRef.current);
                }
            });

            return () => {
                if (placeChangedListener) {
                    google.maps.event.removeListener(placeChangedListener);
                }
                autocompleteRef.current = null;
            };
        } catch (error) {
            console.error('Error initializing Google Places Autocomplete:', error);
        }
    }, [
        isLoaded,
        disabled,
        bounds,
        placeTypes,
        strictBounds,
        countryRestriction,
        handlePlaceSelect
    ]);

    // Update bounds when they change
    useEffect(() => {
        if (!autocompleteRef.current || !bounds) return;

        const googleBounds = new google.maps.LatLngBounds(
            new google.maps.LatLng(bounds.south, bounds.west),
            new google.maps.LatLng(bounds.north, bounds.east)
        );
        autocompleteRef.current.setBounds(googleBounds);
    }, [bounds]);

    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => {
                fieldRef.current = field;

                return (
                    <FormItem>
                        <FormLabel>{label}</FormLabel>
                        <FormControl>
                            <div className="relative">
                                <Input
                                    {...field}
                                    ref={(el) => {
                                        if (el) {
                                            inputRef.current = el;
                                            if (field.ref) {
                                                field.ref(el);
                                            }
                                        }
                                    }}
                                    placeholder={disabled ? "Select a city first" : placeholder}
                                    disabled={disabled || isLoading}
                                    className={disabled ? "bg-gray-100 cursor-not-allowed" : ""}
                                    autoComplete="off"
                                    value={field.value || ''}
                                    onChange={(e) => {
                                        const newValue = e.target.value;
                                        field.onChange(newValue);
                                        if (onManualChange) {
                                            onManualChange();
                                        }
                                    }}
                                    maxLength={400}
                                    onBlur={field.onBlur}
                                />
                                {isLoading && (
                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
                                    </div>
                                )}
                            </div>
                        </FormControl>
                        <FormMessage />
                        {disabled && (
                            <p className="text-sm text-gray-500 mt-1">
                                Please select a city first to enable locality search
                            </p>
                        )}
                        {validationMessage && (
                            <p className="text-sm text-red-500 mt-1">
                                {validationMessage}
                            </p>
                        )}
                    </FormItem>
                );
            }}
        />
    );
}