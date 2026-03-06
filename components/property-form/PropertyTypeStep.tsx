'use client'

import { CityFormSelector } from '@/components/common/CityFormSelector'
import { GooglePlacesInput } from '@/components/common/GooglePlacesInput'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ListingType,
  PropertyCategory
} from '@/enums'
import { getEnumEntries } from '@/lib/helpers/enumLabel'
import { City } from '@/rtk/services/locationService'
import { useEffect, useState } from 'react'
import { UseFormReturn, useWatch } from 'react-hook-form'
interface PropertyTypeStepProps {
  form: UseFormReturn<any>;
  isEditMode?: boolean
  propertyData?: any;
}

export function PropertyTypeStep({ form, isEditMode = false, propertyData }: PropertyTypeStepProps) {
  const [selectedCity, setSelectedCity] = useState<City | null>(null)
  const { control } = form
  // Watch the city field to determine if locality should be enabled
  const cityValue = useWatch({
    control,
    name: "propertyType.city"
  })

  const onSelectCity = (city: City) => {
    console.log('Selected city:', city)
    form.setValue('propertyType.localityMetadata.name', '')
    setSelectedCity(city)
  }

  useEffect(() => {
    if (isEditMode && cityValue) {
      setSelectedCity(cityValue)
    }
  }, [cityValue])

  // Create bounds from city coordinates (adding some padding around the city)
  const getCityBounds = (city: City) => {
    if (!city?.location?.coordinates || city.location.coordinates.length < 2) return undefined

    const [lng, lat] = city.location.coordinates.map(coord => Number(coord))
    const padding = 0.5 // Approximately 54-56km padding - covers large metro areas

    return {
      north: lat + padding,
      south: lat - padding,
      east: lng + padding,
      west: lng - padding
    }
  }

  const handlePlaceSelect = (place: google.maps.places.PlaceResult) => {
    form.setValue('propertyType.localityMetadata', {
      lat: place.geometry?.location?.lat() || 0,
      long: place.geometry?.location?.lng() || 0,
      name: place.name || '',
      placeId: place.place_id || '',
      placeType: place.types || [],
      formattedAddress: place.formatted_address ?? ''
    })
    form.setValue('propertyType.localityMetadata.name', place.name || '')
  }


  return (
    <Card className="border-gray-200">
      <CardHeader>
        <CardTitle>Property Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <FormField
          control={control}
          name="propertyType.propertyCategory"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Property type *</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger disabled={isEditMode}>
                    <SelectValue placeholder="Select property category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {getEnumEntries(PropertyCategory).map(({ value, label }) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="propertyType.listingType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Listing Type *</FormLabel>
              <Select key={form.watch("propertyType.listingType")} onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select listing type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {getEnumEntries(ListingType).map(({ value, label }) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-6 md:grid-cols-2">
          <CityFormSelector control={control} name="propertyType.city" onSelect={onSelectCity} />

          <GooglePlacesInput
            control={control}
            name="propertyType.localityMetadata.name"
            label="Locality *"
            placeholder="Search for locality/area within selected city..."
            disabled={!cityValue || !selectedCity}
            bounds={selectedCity ? getCityBounds(selectedCity) : undefined}
            onPlaceSelect={handlePlaceSelect}
            placeTypes={[]}
            validationTypes={['locality', 'sublocality', 'sublocality_level_1', 'sublocality_level_2', 'neighborhood']}
            strictBounds={true}
            countryRestriction="IN"
            validationMessages={{
              invalidType: 'Please select a locality/area, not an establishment or address',
              outOfBounds: 'Please select a locality within the selected city'
            }}
          />
        </div>
      </CardContent>
    </Card>
  )
}
