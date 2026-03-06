# GooglePlacesInput Component

A generic, reusable Google Places Autocomplete input component that can be configured for different use cases like locality search, address validation, or establishment search.

## Props

### Basic Props
- `control`: React Hook Form control object
- `name`: Form field name
- `label`: Input label (default: "Location *")
- `placeholder`: Input placeholder (default: "Enter location...")
- `disabled`: Whether the input is disabled
- `bounds`: Geographic bounds to restrict search area
- `onPlaceSelect`: Callback when a place is selected

### Generic Configuration Props
- `placeTypes`: Array of Google Places API types to restrict search (default: `['(regions)']`)
- `validationTypes`: Array of place types to validate against after selection
- `strictBounds`: Whether to enforce strict geographic bounds (default: `true`)
- `countryRestriction`: Country code to restrict search (default: `'IN'`)
- `customValidation`: Custom validation function
- `validationMessages`: Custom error messages

## Usage Examples

### 1. Locality Search (Default)
```tsx
<GooglePlacesInput
  control={control}
  name="locality"
  label="Locality *"
  placeTypes={['(regions)']}
  validationTypes={['locality', 'sublocality', 'neighborhood']}
  bounds={cityBounds}
/>
```

### 2. Address Validation
```tsx
<GooglePlacesInput
  control={control}
  name="address"
  label="Complete Address *"
  placeTypes={['address']}
  validationTypes={['street_address', 'premise']}
  strictBounds={false}
  customValidation={(place) => {
    const hasStreetNumber = place.address_components?.some(
      component => component.types.includes('street_number')
    );
    return {
      isValid: hasStreetNumber,
      message: hasStreetNumber ? '' : 'Please include street number'
    };
  }}
/>
```

### 3. Establishment Search
```tsx
<GooglePlacesInput
  control={control}
  name="landmark"
  label="Nearby Landmark"
  placeTypes={['establishment']}
  validationTypes={['hospital', 'school', 'bank']}
  strictBounds={false}
  validationMessages={{
    invalidType: 'Please select a hospital, school, or bank',
    outOfBounds: 'Please select within the city area'
  }}
/>
```

### 4. No Validation (Any Place)
```tsx
<GooglePlacesInput
  control={control}
  name="anyPlace"
  label="Any Location"
  placeTypes={[]} // No restriction
  validationTypes={[]} // No validation
  strictBounds={false}
/>
```

## Google Places API Types

### Common Place Types
- `['(regions)']`: Cities, localities, administrative areas
- `['address']`: Street addresses
- `['establishment']`: Businesses and points of interest
- `['geocode']`: All geocoding results

### Specific Types for Validation
- **Localities**: `locality`, `sublocality`, `neighborhood`
- **Addresses**: `street_address`, `premise`, `subpremise`
- **Establishments**: `establishment`, `point_of_interest`, `store`
- **Specific Businesses**: `hospital`, `school`, `restaurant`, `bank`

## Custom Validation

The `customValidation` prop accepts a function that receives a `google.maps.places.PlaceResult` and returns:

```tsx
{
  isValid: boolean;
  message?: string; // Error message if invalid
}
```

Example:
```tsx
const validateHospital = (place) => {
  const isHospital = place.types?.includes('hospital');
  return {
    isValid: isHospital,
    message: isHospital ? '' : 'Please select a hospital'
  };
};
```

## Bounds Configuration

Bounds restrict the search area geographically:

```tsx
const bounds = {
  north: 19.2760, // Northern latitude
  south: 18.8520, // Southern latitude  
  east: 72.9781,  // Eastern longitude
  west: 72.7767   // Western longitude
};
```

## Pre-built Components

For common use cases, use these pre-built components:

- `AddressInput`: For complete address validation
- `EstablishmentInput`: For business/landmark search
- `GooglePlacesInput`: Generic component for custom configurations
