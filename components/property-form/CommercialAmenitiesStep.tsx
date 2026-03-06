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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  ComfortAmenity,
  InfrastructureAmenity,
  PowerBackupOption,
  SecurityAmenity,
  TechAmenity,
  WaterAvailability,
} from '@/enums'
import { getEnumEntries } from '@/lib/helpers/enumLabel'
import { Control } from 'react-hook-form'

interface CommercialAmenitiesStepProps {
  control: Control<any>
  isOptionalFieldsHidden?: boolean
}

export function CommercialAmenitiesStep({ control, isOptionalFieldsHidden }: CommercialAmenitiesStepProps) {
  return (
    <Card className="border-gray-200">
      <CardHeader>
        <CardTitle>Commercial Amenities</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {!isOptionalFieldsHidden && (
          <>
            <FormField
              control={control}
              name="commercialAmenities.amenities"
              render={() => (
                <FormItem>
                  <FormLabel className="mb-4 block text-lg font-semibold">Infrastructure Amenities</FormLabel>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {getEnumEntries(InfrastructureAmenity).map(({ value, label }) => (
                      <FormField
                        key={value}
                        control={control}
                        name="commercialAmenities.amenities"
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
                name="commercialAmenities.amenities"
                render={() => (
                  <FormItem>
                    <FormLabel className="mb-4 block text-lg font-semibold">Security Amenities</FormLabel>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {getEnumEntries(SecurityAmenity).map(({ value, label }) => (
                        <FormField
                          key={value}
                          control={control}
                          name="commercialAmenities.amenities"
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
                name="commercialAmenities.amenities"
                render={() => (
                  <FormItem>
                    <FormLabel className="mb-4 block text-lg font-semibold">Technology Amenities</FormLabel>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {getEnumEntries(TechAmenity).map(({ value, label }) => (
                        <FormField
                          key={value}
                          control={control}
                          name="commercialAmenities.amenities"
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
                name="commercialAmenities.amenities"
                render={() => (
                  <FormItem>
                    <FormLabel className="mb-4 block text-lg font-semibold">Comfort Amenities</FormLabel>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {getEnumEntries(ComfortAmenity).map(({ value, label }) => (
                        <FormField
                          key={value}
                          control={control}
                          name="commercialAmenities.amenities"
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
          </>
        )}
        <div className="border-t pt-6">
          <div className="grid gap-6 md:grid-cols-2">
            <FormField
              control={control}
              name="commercialAmenities.powerBackupOption"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Power Backup Options *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select power backup option" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {getEnumEntries(PowerBackupOption).map(({ value, label }) => (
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
              name="commercialAmenities.waterAvailability"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Water Availability *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select water availability" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {getEnumEntries(WaterAvailability).map(({ value, label }) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        {!isOptionalFieldsHidden && (
          <div className="border-t pt-6">
            <FormField
              control={control}
              name="commercialAmenities.additionalFeatures"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg font-semibold">Additional Features</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Mention any additional commercial features, amenities, or special characteristics..."
                      rows={4}
                      maxLength={400}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
