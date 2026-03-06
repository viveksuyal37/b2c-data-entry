'use client'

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
import { Textarea } from '@/components/ui/textarea'
import {
    AreaUnit,
    LandApprovedBy,
    LandType,
    LengthUnit,
    PropertyFacing,
    YesNo,
} from '@/enums'
import { getEnumEntries } from '@/lib/helpers/enumLabel'
import { Control } from 'react-hook-form'

interface LandDetailsStepProps {
    control: Control<any>
    isOptionalFieldsHidden?: boolean
}

export function LandDetailsStep({ control, isOptionalFieldsHidden }: LandDetailsStepProps) {
    return (
        <Card className="border-gray-200">
            <CardHeader>
                <CardTitle>Land Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <FormField
                    control={control}
                    name="landDetails.propertyTitle"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Property Title *</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="e.g., 1000 sq ft Plot in Prime Location" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                        control={control}
                        name="landDetails.landType"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Land Type *</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select land type" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {getEnumEntries(LandType).map(({ value, label }) => (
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
                            name="landDetails.landPlotNumber"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Land / Plot Number</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder="e.g., Plot No. 123" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                        control={control}
                        name="landDetails.area"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Area *</FormLabel>
                                <FormControl>
                                    <Input {...field} type="number" placeholder="1000" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={control}
                        name="landDetails.areaUnit"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Area Unit *</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select area unit" />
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
                {!isOptionalFieldsHidden && (
                    <>
                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="grid gap-4 md:grid-cols-2">
                                <FormField
                                    control={control}
                                    name="landDetails.length"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Length</FormLabel>
                                            <FormControl>
                                                <Input {...field} type="number" placeholder="50" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={control}
                                    name="landDetails.lengthUnit"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Length Unit</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select unit" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {getEnumEntries(LengthUnit).map(({ value, label }) => (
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
                                    name="landDetails.breadth"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Breadth</FormLabel>
                                            <FormControl>
                                                <Input {...field} type="number" placeholder="20" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={control}
                                    name="landDetails.breadthUnit"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Breadth Unit</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select unit" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {getEnumEntries(LengthUnit).map(({ value, label }) => (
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
                                name="landDetails.facing"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Facing</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select facing" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {getEnumEntries(PropertyFacing).map(({ value, label }) => (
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
                                name="landDetails.roadWidth"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Road Width (feet)</FormLabel>
                                        <FormControl>
                                            <Input {...field} type="number" placeholder="20" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </>
                )}
                <div className="grid gap-6 md:grid-cols-3">
                    <FormField
                        control={control}
                        name="landDetails.boundaryWall"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Boundary Wall *</FormLabel>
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

                    <FormField
                        control={control}
                        name="landDetails.waterConnection"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Water Connection *</FormLabel>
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

                    <FormField
                        control={control}
                        name="landDetails.electricityConnection"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Electricity Connection *</FormLabel>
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
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                        control={control}
                        name="landDetails.approvedBy"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Approved By *</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select approval authority" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {getEnumEntries(LandApprovedBy).map(({ value, label }) => (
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
                            name="landDetails.nearbyLandmark"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nearby Landmark</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder="e.g., Near Highway, School" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}
                </div>

                <FormField
                    control={control}
                    name="landDetails.address"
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
                    name="landDetails.description"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Description *</FormLabel>
                            <FormControl>
                                <Textarea {...field} placeholder="Describe the land in detail..." rows={4} maxLength={400} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                {!isOptionalFieldsHidden && (
                    <div className="border-t pt-6">
                        <h4 className="mb-4 text-lg font-semibold">Optional Offers Section</h4>
                        <div className="grid gap-6 md:grid-cols-2">
                            <FormField
                                control={control}
                                name="landDetails.brokerage"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Brokerage</FormLabel>
                                        <FormControl>
                                            <Input {...field} type="number" placeholder="50000" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={control}
                                name="landDetails.registrationOffers"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Registration (Free registration / Discounts options)</FormLabel>
                                        <FormControl>
                                            <Input {...field} placeholder="e.g., Free registration, 10% discount" />
                                        </FormControl>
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
