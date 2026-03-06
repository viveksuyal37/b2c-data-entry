'use client';

import { Control } from 'react-hook-form';
import { GooglePlacesInput } from './GooglePlacesInput';

interface AddressInputProps {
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
    onAddressSelect?: (place: google.maps.places.PlaceResult) => void;
    onManualChange?: () => void;
}

export function AddressInput({
    control,
    name,
    label = 'Address *',
    placeholder = 'Enter complete address...',
    disabled = false,
    bounds,
    onAddressSelect,
    onManualChange,
}: AddressInputProps) {

    const validateAddress = (place: google.maps.places.PlaceResult) => {
        const hasStreetNumber = place.address_components?.some(
            component => component.types.includes('street_number')
        );

        const hasRoute = place.address_components?.some(
            component => component.types.includes('route')
        );

        if (!hasStreetNumber || !hasRoute) {
            return {
                isValid: false,
                message: 'Please select a complete address with street number and name',
            };
        }

        return { isValid: true };
    };

    return (
        <GooglePlacesInput
            control={control}
            name={name}
            label={label}
            placeholder={placeholder}
            disabled={disabled}
            bounds={bounds}
            onPlaceSelect={(place) => {
                onAddressSelect?.(place);
            }}
            onManualChange={() => {
                onManualChange?.();
            }}

            placeTypes={['address']}
            validationTypes={['street_address', 'premise']}
            strictBounds={true}
            countryRestriction="IN"
            customValidation={validateAddress}
            validationMessages={{
                invalidType: 'Please select a valid address, not a locality or establishment',
                outOfBounds: 'Please select an address within the specified area',
                custom: 'Please select a complete address',
            }}
        />
    );
}
