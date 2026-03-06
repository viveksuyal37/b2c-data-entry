'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form'
import { Textarea } from '@/components/ui/textarea'
import {
    LandConnectivityAmenity,
    LandIrrigationAmenity,
} from '@/enums'
import { getEnumEntries } from '@/lib/helpers/enumLabel'
import { Control } from 'react-hook-form'

interface LandAmenitiesStepProps {
    control: Control<any>
}

export function LandAmenitiesStep({ control }: LandAmenitiesStepProps) {
    return (
        <Card className="border-gray-200">
            <CardHeader>
                <CardTitle>Land Amenities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <FormField
                    control={control}
                    name="landAmenities.amenities"
                    render={() => (
                        <FormItem>
                            <FormLabel className="mb-4 block text-lg font-semibold">1. Connectivity & Location</FormLabel>
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                {getEnumEntries(LandConnectivityAmenity).map(({ value, label }) => (
                                    <FormField
                                        key={value}
                                        control={control}
                                        name="landAmenities.amenities"
                                        render={({ field }) => (
                                            <FormItem className="flex items-center space-x-2">
                                                <FormControl>
                                                    <Checkbox
                                                        checked={field.value?.includes(value)}
                                                        onCheckedChange={(checked) => {
                                                            const fieldValue = field.value || []
                                                            return checked
                                                                ? field.onChange([...fieldValue, value])
                                                                : field.onChange(fieldValue.filter((v: string) => v !== value))
                                                        }}
                                                    />
                                                </FormControl>
                                                <FormLabel className="!mt-0 font-normal text-gray-700 cursor-pointer">
                                                    {label}
                                                </FormLabel>
                                            </FormItem>
                                        )}
                                    />
                                ))}
                            </div>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="border-t pt-6">
                    <FormField
                        control={control}
                        name="landAmenities.amenities"
                        render={() => (
                            <FormItem>
                                <FormLabel className="mb-4 block text-lg font-semibold">2. Irrigation & Water Facilities</FormLabel>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    {getEnumEntries(LandIrrigationAmenity).map(({ value, label }) => (
                                        <FormField
                                            key={value}
                                            control={control}
                                            name="landAmenities.amenities"
                                            render={({ field }) => (
                                                <FormItem className="flex items-center space-x-2">
                                                    <FormControl>
                                                        <Checkbox
                                                            checked={field.value?.includes(value)}
                                                            onCheckedChange={(checked) => {
                                                                const fieldValue = field.value || []
                                                                return checked
                                                                    ? field.onChange([...fieldValue, value])
                                                                    : field.onChange(fieldValue.filter((v: string) => v !== value))
                                                            }}
                                                        />
                                                    </FormControl>
                                                    <FormLabel className="!mt-0 font-normal text-gray-700 cursor-pointer">
                                                        {label}
                                                    </FormLabel>
                                                </FormItem>
                                            )}
                                        />
                                    ))}
                                </div>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <div className="border-t pt-6">
                    <FormField
                        control={control}
                        name="landAmenities.additionalFeatures"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-lg font-semibold">3. More About Land Amenities</FormLabel>
                                <FormControl>
                                    <Textarea
                                        {...field}
                                        placeholder="Mention any additional land features, amenities, or special characteristics..."
                                        rows={4}
                                        maxLength={400}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
            </CardContent>
        </Card>
    )
}
