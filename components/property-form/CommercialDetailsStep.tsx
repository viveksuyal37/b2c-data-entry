'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import SearchSelect from '@/components/ui/simple-search-select'
import { Textarea } from '@/components/ui/textarea'
import {
    AreaUnit,
    BrokerageOption,
    BusinessHub,
    CommercialHub,
    CommercialPropertyType,
    IndustrialHub,
    InstitutionalHub,
    ITHub,
    OtherHub,
    ParkingType,
    PropertyAge,
    RegistrationOption,
    SezHub,
    VehicleType,
    YesNo,
    Zone,
} from '@/enums'
import { getEnumEntries } from '@/lib/helpers/enumLabel'
import { useGetProjectsQuery } from '@/rtk/services/projectService'
import { UseFormReturn, useWatch } from 'react-hook-form'

interface CommercialDetailsStepProps {
    form: UseFormReturn<any>;
    setFallBackProjectName: (value: string) => void;
    isOptionalFieldsHidden?: boolean;
}

// Helper function to get location hub options based on zone
const getLocationHubOptions = (zone: Zone) => {
    switch (zone) {
        case Zone.INDUSTRIAL:
            return getEnumEntries(IndustrialHub)
        case Zone.COMMERCIAL:
            return getEnumEntries(CommercialHub)
        case Zone.INSTITUTIONAL:
            return getEnumEntries(InstitutionalHub)
        case Zone.SPECIAL_ECONOMIC_ZONE:
            return getEnumEntries(SezHub)
        case Zone.IT:
            return getEnumEntries(ITHub)
        case Zone.BUSINESS:
            return getEnumEntries(BusinessHub)
        case Zone.OTHERS:
            return getEnumEntries(OtherHub)
        default:
            return []
    }
}

export function CommercialDetailsStep({ form, setFallBackProjectName, isOptionalFieldsHidden }: CommercialDetailsStepProps) {
    const { data: projectsData } = useGetProjectsQuery({})
    const { control } = form
    const selectedZone = useWatch({
        control,
        name: 'commercialDetails.zone',
    })

    const isParkingAvailable = useWatch({
        control,
        name: 'commercialDetails.isParkingAvailable',
    })

    const parkingDetails = useWatch({
        control,
        name: 'commercialDetails.parkingDetails',
    })

    return (
        <Card className="border-gray-200">
            <CardHeader>
                <CardTitle>Commercial Property Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                        control={form.control}
                        name="commercialDetails.propertyTitle"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Property Title *</FormLabel>
                                <FormControl>
                                    <Input {...field} placeholder="e.g., 1000 sq ft Office Space in Prime Location" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={control}
                        name="commercialDetails.propertySubType"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Property Subtype *</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select property subtype" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {getEnumEntries(CommercialPropertyType).map(({ value, label }) => (
                                            <SelectItem key={value} value={value}>{label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {!isOptionalFieldsHidden && (
                        <FormField
                            control={control}
                            name="commercialDetails.project"
                            render={({ field }) => (
                                <FormItem className="relative">
                                    <FormLabel>Project</FormLabel>
                                    <SearchSelect
                                        data={projectsData?.projects?.map(
                                            (item) => ({
                                                _id: item?.id,
                                                name: item?.projectName,
                                            })
                                        ) as any}
                                        value={field.value}
                                        placeholder="Select Project"
                                        emptyText="No Project found"
                                        onChangeSelect={val => {
                                            field.onChange(val);
                                        }}
                                        enableFallbackAdd
                                        onFallbackSelect={(searchValue) => {
                                            setFallBackProjectName(searchValue)
                                            console.log('setFallBackProjectName', searchValue)
                                        }}
                                    />
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                        control={control}
                        name="commercialDetails.availableFrom"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Available From *</FormLabel>
                                <FormControl>
                                    <Input {...field} type="date" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={control}
                        name="commercialDetails.ageOfProperty"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Age of Property *</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select age of property" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {getEnumEntries(PropertyAge).map(({ value, label }) => (
                                            <SelectItem key={value} value={value}>{label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                        control={control}
                        name="commercialDetails.zone"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Zone *</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select zone" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {getEnumEntries(Zone).map(({ value, label }) => (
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
                        name="commercialDetails.locationHub"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Location Hub *</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select location hub" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {getLocationHubOptions(selectedZone).map(({ value, label }) => (
                                            <SelectItem key={value} value={value}>{label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    <div className="grid gap-4 md:grid-cols-2">
                        <FormField
                            control={control}
                            name="commercialDetails.sellableArea"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Sellable Area *</FormLabel>
                                    <FormControl>
                                        <Input {...field} type="number" placeholder="1000" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={control}
                            name="commercialDetails.sellableAreaUnit"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Sellable Area Unit *</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select unit" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {getEnumEntries(AreaUnit).map(({ value, label }) => (
                                                <SelectItem key={value} value={value}>{label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <FormField
                            control={control}
                            name="commercialDetails.carpetArea"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Carpet Area *</FormLabel>
                                    <FormControl>
                                        <Input {...field} type="number" placeholder="800" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={control}
                            name="commercialDetails.carpetAreaUnit"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Carpet Area Unit *</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select unit" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {getEnumEntries(AreaUnit).map(({ value, label }) => (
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

                <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                        control={control}
                        name="commercialDetails.totalFloors"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Total Floors *</FormLabel>
                                <FormControl>
                                    <Input {...field} type="number" placeholder="10" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={control}
                        name="commercialDetails.yourFloor"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Your Floor *</FormLabel>
                                <FormControl>
                                    <Input {...field} type="number" placeholder="5" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                {!isOptionalFieldsHidden && (
                    <div className="border-t pt-6">
                        <h4 className="mb-4 text-lg font-semibold">Lifts & Staircase</h4>
                        <div className="grid gap-6 md:grid-cols-4">
                            <FormField
                                control={control}
                                name="commercialDetails.numberOfStaircase"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Number of Staircase</FormLabel>
                                        <FormControl>
                                            <Input {...field} type="number" placeholder="2" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={control}
                                name="commercialDetails.serviceLifts"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Service Lifts</FormLabel>
                                        <FormControl>
                                            <Input {...field} type="number" placeholder="1" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={control}
                                name="commercialDetails.passengerLifts"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Passenger Lifts</FormLabel>
                                        <FormControl>
                                            <Input {...field} type="number" placeholder="2" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={control}
                                name="commercialDetails.conferenceRooms"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Conference Rooms</FormLabel>
                                        <FormControl>
                                            <Input {...field} type="number" placeholder="1" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </div>
                )}
                <div className="border-t pt-6">
                    <h4 className="mb-4 text-lg font-semibold">Parking Details</h4>
                    <FormField
                        control={form.control}
                        name="commercialDetails.isParkingAvailable"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Is Parking Available? *</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select option" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {getEnumEntries(YesNo).map(({ value, label }) => (
                                            <SelectItem key={value} value={value}>{label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {isParkingAvailable === YesNo.YES && (
                        <div className="mt-6 space-y-4">
                            {parkingDetails && parkingDetails.length > 0 && parkingDetails.map((_: any, index: any) => (
                                <div key={index} className="rounded-lg border p-4">
                                    <div className="mb-3 flex items-center justify-between">
                                        <h5 className="font-medium">Parking Slot {index + 1}</h5>
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => {
                                                const current = form.getValues('commercialDetails.parkingDetails') || []
                                                form.setValue('commercialDetails.parkingDetails', current.filter((_: any, i: any) => i !== index))
                                            }}
                                        >
                                            Remove
                                        </Button>
                                    </div>
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <FormField
                                            control={form.control}
                                            name={`commercialDetails.parkingDetails.${index}.isFreeParking` as any}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Is Free Parking? *</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value as any}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select option" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            {getEnumEntries(YesNo).map(({ value, label }) => (
                                                                <SelectItem key={value} value={value}>{label}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name={`commercialDetails.parkingDetails.${index}.numberOfVehicles` as any}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>No. of Vehicles *</FormLabel>
                                                    <FormControl>
                                                        <Input {...field} type="number" placeholder="1" />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name={`commercialDetails.parkingDetails.${index}.parkingType` as any}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Type of Parking *</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value as any}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select parking type" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            {getEnumEntries(ParkingType).map(({ value, label }) => (
                                                                <SelectItem key={value} value={value}>{label}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name={`commercialDetails.parkingDetails.${index}.vehicleType` as any}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Type of Vehicle *</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value as any}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select vehicle type" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            {getEnumEntries(VehicleType).map(({ value, label }) => (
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
                            ))}
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    const current = form.getValues('commercialDetails.parkingDetails') || []
                                    form.setValue('commercialDetails.parkingDetails', [
                                        ...current,
                                        {
                                            isFreeParking: YesNo.NO,
                                            numberOfVehicles: 1,
                                            parkingType: ParkingType.COVERED,
                                            vehicleType: VehicleType.FOUR_WHEELER,
                                        },
                                    ])
                                }}
                            >
                                + Add Parking Slot
                            </Button>
                        </div>
                    )}
                </div>
                {!isOptionalFieldsHidden && (
                    <>
                        <div className="border-t pt-6">
                            <h4 className="mb-4 text-lg font-semibold">Facilities</h4>
                            <div className="grid gap-6 md:grid-cols-3">
                                <FormField
                                    control={control}
                                    name="commercialDetails.numberOfSeats"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>No. of Seats</FormLabel>
                                            <FormControl>
                                                <Input {...field} type="number" placeholder="50" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={control}
                                    name="commercialDetails.numberOfCabins"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>No. of Cabins</FormLabel>
                                            <FormControl>
                                                <Input {...field} type="number" placeholder="5" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={control}
                                    name="commercialDetails.numberOfMeetingRooms"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>No. of Meeting Rooms</FormLabel>
                                            <FormControl>
                                                <Input {...field} type="number" placeholder="2" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={control}
                                    name="commercialDetails.privateWashrooms"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Private Washrooms</FormLabel>
                                            <FormControl>
                                                <Input {...field} type="number" placeholder="2" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={control}
                                    name="commercialDetails.publicWashrooms"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Public Washrooms</FormLabel>
                                            <FormControl>
                                                <Input {...field} type="number" placeholder="4" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            <FormField
                                control={control}
                                name="commercialDetails.nearbyLandmark"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Nearby Landmark</FormLabel>
                                        <FormControl>
                                            <Input {...field} placeholder="e.g., Amrapali Circle" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </>
                )}
                <FormField
                    control={control}
                    name="commercialDetails.address"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Address *</FormLabel>
                            <FormControl>
                                <Textarea {...field} placeholder="Enter complete address..." rows={3} maxLength={400} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={control}
                    name="commercialDetails.description"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Property Description *</FormLabel>
                            <FormControl>
                                <Textarea {...field} placeholder="Describe the commercial property in detail..." rows={4} maxLength={400} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                {!isOptionalFieldsHidden && (
                    <div className="border-t pt-6">
                        <h4 className="mb-4 text-lg font-semibold">Offers (Optional)</h4>
                        <div className="grid gap-6 md:grid-cols-2">
                            <FormField
                                control={control}
                                name="commercialDetails.brokerageOption"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Brokerage & Loan</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select brokerage option" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {getEnumEntries(BrokerageOption).map(({ value, label }) => (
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
                                name="commercialDetails.registrationOption"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Registration</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select registration option" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {getEnumEntries(RegistrationOption).map(({ value, label }) => (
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
                )}
            </CardContent>
        </Card>
    )
}
