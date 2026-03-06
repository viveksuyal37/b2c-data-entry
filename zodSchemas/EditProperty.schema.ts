import {
    AreaUnit,
    BHKType,
    BrokerageOption,
    ComfortAmenity,
    CommercialPropertyType,
    FurnishingStatus,
    InfrastructureAmenity,
    LandApprovedBy,
    LandConnectivityAmenity,
    LandIrrigationAmenity,
    LandType,
    LengthUnit,
    ListingType,
    MaintenanceFrequency,
    OwnershipType,
    ParkingType,
    PossessionStatus,
    PostedBy,
    PowerBackupOption,
    PriceIncludesItem,
    PropertyAge,
    PropertyCategory,
    PropertyFacing,
    PropertyFeature,
    RegistrationOption,
    RenewalStatus,
    SecurityAmenity,
    SocietyAmenity,
    TechAmenity,
    VehicleType,
    WaterAvailability,
    YesNo,
    Zone
} from '@/enums';
import { z } from 'zod';

// Property Type Schema (Step 1)
export const EditPropertyTypeSchema = z.object({
    propertyCategory: z.nativeEnum(PropertyCategory, {
        message: 'Please select a property category',
    }),
    listingType: z.nativeEnum(ListingType, {
        message: 'Please select a listing type',
    }),

    localityMetadata: z.object({
        lat: z.coerce.number()
            .min(-90, { message: "Latitude must be >= -90" })
            .max(90, { message: "Latitude must be <= 90" }),
        long: z.coerce.number()
            .min(-180, { message: "Longitude must be >= -180" })
            .max(180, { message: "Longitude must be <= 180" }),
        name: z.string().min(1, 'Name is required'),
        placeId: z.string().min(1, 'Place ID is required'),
        placeType: z.array(z.string()).optional(),
        formattedAddress: z.string().min(1, 'Formatted address is required'),
    }).optional(),
    city: z
        .object({
            id: z.string().optional(),
            name: z.string().optional(),
        })
        .superRefine((val, ctx) => {
            if (!val?.id || !val?.name) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "City is required",
                });
            }
        }),
})

// Parking Details Schema
const parkingDetailSchema = z.object({
    isFreeParking: z.nativeEnum(YesNo, {
        message: 'Please select if parking is free',
    }),
    numberOfVehicles: z.coerce.number().min(1, 'Number of vehicles must be at least 1'),
    parkingType: z.nativeEnum(ParkingType, {
        message: 'Please select parking type',
    }),
    vehicleType: z.nativeEnum(VehicleType, {
        message: 'Please select vehicle type',
    }),
});

// Property Details Schema (Step 2)
export const EditPropertyDetailsSchema = z.object({
    propertyTitle: z.string().min(1, 'Property title is required'),
    description: z.string().min(1, 'Property description is required'),
    propertySubType: z.string().min(1, 'Property sub type is required'),
    project: z.string().optional(),
    nearbyLandmark: z.string().optional(),
    bhk: z.nativeEnum(BHKType).optional(),
    bedrooms: z.coerce.number().min(0, 'Bedrooms cannot be negative').optional(),
    bathrooms: z.coerce.number().min(0, 'Bathrooms cannot be negative').optional(),
    balconies: z.coerce.number().min(0, 'Balconies cannot be negative').optional(),
    ageOfProperty: z.coerce.number().min(0, 'Age of property cannot be negative').optional(),
    carpetArea: z.coerce.number().min(1, 'Carpet area is required'),
    saleableArea: z.coerce.number().min(1, 'Saleable area is required'),
    builtupArea: z.coerce.number().min(0, 'Built-up area cannot be negative').optional(),
    facing: z.nativeEnum(PropertyFacing).optional(),
    flatNo: z.string().optional(),
    floorNo: z.string().optional(),
    totalFloors: z.coerce.number().min(0, 'Total floors cannot be negative').optional(),
    yearBuilt: z.preprocess(
        (val) => (val === '' || val === null ? undefined : val),
        z.coerce.number()
            .min(1900, 'Year must be after 1900')
            .max(new Date().getFullYear() + 5)
            .optional()
    ),
    passengerLifts: z.coerce.number().min(0, 'Passenger lifts cannot be negative').optional(),
    serviceLifts: z.coerce.number().min(0, 'Service lifts cannot be negative').optional(),
    numberOfStaircase: z.coerce.number().min(0, 'Number of staircase cannot be negative').optional(),
    hasServantRoom: z.nativeEnum(YesNo, {
        message: 'Please select if servant room is available',
    }),
    furnishingStatus: z.nativeEnum(FurnishingStatus, {
        message: 'Please select furnishing status',
    }),
    isParkingAvailable: z.nativeEnum(YesNo, {
        message: 'Please select if parking is available',
    }),
    parkingDetails: z.array(parkingDetailSchema).optional(),
});

// Land Details Schema (Step 2 for Land)
export const EditLandDetailsSchema = z.object({
    propertyTitle: z.string().min(1, 'Property title is required'),
    landType: z.nativeEnum(LandType, {
        message: 'Please select land type',
    }),
    area: z.coerce.number().min(1, 'Area is required'),
    areaUnit: z.nativeEnum(AreaUnit, {
        message: 'Please select area unit',
    }),
    length: z.coerce.number().min(0, 'Length cannot be negative').optional(),
    lengthUnit: z.nativeEnum(LengthUnit).optional(),
    breadth: z.coerce.number().min(0, 'Breadth cannot be negative').optional(),
    breadthUnit: z.nativeEnum(LengthUnit).optional(),
    facing: z.nativeEnum(PropertyFacing).optional(),
    landPlotNumber: z.string().optional(),
    roadWidth: z.coerce.number().min(0, 'Road width cannot be negative').optional(),
    boundaryWall: z.nativeEnum(YesNo, {
        message: 'Please select if boundary wall exists',
    }),
    waterConnection: z.nativeEnum(YesNo, {
        message: 'Please select if water connection exists',
    }),
    electricityConnection: z.nativeEnum(YesNo, {
        message: 'Please select if electricity connection exists',
    }),
    approvedBy: z.nativeEnum(LandApprovedBy, {
        message: 'Please select approved by',
    }),
    nearbyLandmark: z.string().optional(),
    address: z.string().min(1, 'Address is required'),
    description: z.string().min(1, 'Description is required'),
    brokerage: z.coerce.number().min(0, 'Brokerage cannot be negative').optional(),
    registrationOffers: z.string().optional(),
});

// Commercial Details Schema (Step 2 for Commercial)
export const EditCommercialDetailsSchema = z.object({
    propertySubType: z.nativeEnum(CommercialPropertyType, {
        message: 'Please select property subtype',
    }),
    project: z.string().optional(),
    propertyTitle: z.string().min(1, 'Property title is required'),
    availableFrom: z.string().min(1, 'Available from date is required'),
    ageOfProperty: z.nativeEnum(PropertyAge, {
        message: 'Please select age of property',
    }),
    zone: z.nativeEnum(Zone, {
        message: 'Please select zone',
    }),
    locationHub: z.string().min(1, 'Please select location hub'),
    sellableArea: z.coerce.number().min(1, 'Sellable area is required'),
    sellableAreaUnit: z.nativeEnum(AreaUnit, {
        message: 'Please select sellable area unit',
    }),
    carpetArea: z.coerce.number().min(1, 'Carpet area is required'),
    carpetAreaUnit: z.nativeEnum(AreaUnit, {
        message: 'Please select carpet area unit',
    }),
    totalFloors: z.coerce.number().min(1, 'Total floors is required'),
    yourFloor: z.coerce.number().min(1, 'Your floor is required'),
    numberOfStaircase: z.coerce.number().min(0, 'Number of staircase cannot be negative').optional(),
    serviceLifts: z.coerce.number().min(0, 'Service lifts cannot be negative').optional(),
    passengerLifts: z.coerce.number().min(0, 'Passenger lifts cannot be negative').optional(),
    conferenceRooms: z.coerce.number().min(0, 'Conference rooms cannot be negative').optional(),
    isParkingAvailable: z.nativeEnum(YesNo, {
        message: 'Please select if parking is available',
    }),
    parkingDetails: z.array(z.object({
        isFreeParking: z.nativeEnum(YesNo, {
            message: 'Please select if parking is free',
        }),
        numberOfVehicles: z.coerce.number().min(1, 'Number of vehicles must be at least 1'),
        parkingType: z.nativeEnum(ParkingType, {
            message: 'Please select parking type',
        }),
        vehicleType: z.nativeEnum(VehicleType, {
            message: 'Please select vehicle type',
        }),
    })).optional(),
    numberOfSeats: z.coerce.number().min(0, 'Number of seats cannot be negative').optional(),
    numberOfCabins: z.coerce.number().min(0, 'Number of cabins cannot be negative').optional(),
    numberOfMeetingRooms: z.coerce.number().min(0, 'Number of meeting rooms cannot be negative').optional(),
    privateWashrooms: z.coerce.number().min(0, 'Private washrooms cannot be negative').optional(),
    publicWashrooms: z.coerce.number().min(0, 'Public washrooms cannot be negative').optional(),
    nearbyLandmark: z.string().optional(),
    address: z.string().min(1, 'Address is required'),
    description: z.string().min(1, 'Property description is required'),
    brokerageOption: z.nativeEnum(BrokerageOption).optional(),
    registrationOption: z.nativeEnum(RegistrationOption).optional(),
});

// Commercial Amenities Schema (Step 3 for Commercial)
export const EditCommercialAmenitiesSchema = z.object({
    amenities: z.array(
        z.string().refine(
            (val) => [
                ...Object.values(InfrastructureAmenity),
                ...Object.values(SecurityAmenity),
                ...Object.values(TechAmenity),
                ...Object.values(ComfortAmenity),
            ].includes(val as any),
            { message: 'Invalid commercial amenity' }
        )
    ).default([]),
    powerBackupOption: z.nativeEnum(PowerBackupOption, {
        message: 'Please select power backup option',
    }),
    waterAvailability: z.nativeEnum(WaterAvailability, {
        message: 'Please select water availability',
    }),
    additionalFeatures: z.string().optional(),
});

// Land Amenities Schema (Step 3 for Land)
export const EditLandAmenitiesSchema = z.object({
    amenities: z.array(
        z.string().refine(
            (val) => [
                ...Object.values(LandConnectivityAmenity),
                ...Object.values(LandIrrigationAmenity)
            ].includes(val as any),
            { message: 'Invalid land amenity' }
        )
    ).default([]),
    additionalFeatures: z.string().optional(),
});

// Residential Amenities Schema (Step 3)
export const EditAmenitiesSchemaForProperty = z.object({
    amenities: z.array(
        z.string().refine(
            (val) => [
                ...Object.values(SocietyAmenity),
                ...Object.values(PropertyFeature),
            ].includes(val as any),
            { message: 'Invalid residential amenity' }
        )
    ).default([]),

    powerBackupOption: z.nativeEnum(PowerBackupOption, {
        message: 'Please select power backup option',
    }),
    waterAvailability: z.nativeEnum(WaterAvailability, {
        message: 'Please select water availability',
    }),
    additionalFeatures: z.string().optional(),
});

// Ownership Details Schema (Step 5) - Leasehold
const leaseholdOwnershipSchema = z.object({
    ownershipType: z.literal(OwnershipType.LEASEHOLD),
    possessionStatus: z.nativeEnum(PossessionStatus, {
        message: 'Please select possession status',
    }),
    ageOfOwnership: z.coerce.number().min(0, 'Age of ownership cannot be negative'),
    renewalStatus: z.nativeEnum(RenewalStatus, {
        message: 'Please select renewal status',
    }),
    leaseholdExpiryDate: z.string().min(1, 'Leasehold expiry date is required'),
    leaseDuration: z.coerce.number().min(1, 'Lease duration is required'),
    postedBy: z.nativeEnum(PostedBy, {
        message: 'Please select who is posting',
    }),
    isTransferChargesApplicable: z.nativeEnum(YesNo, {
        message: 'Please select if transfer charges are applicable',
    }),
    occupancyCertificate: z.nativeEnum(YesNo, {
        message: 'Please select if occupancy certificate is available',
    }),
    isPreRentedOrLeased: z.nativeEnum(YesNo, {
        message: 'Please select if property is pre-rented or pre-leased',
    }),
});

// Ownership Details Schema (Step 5) - Freehold
const freeholdOwnershipSchema = z.object({
    ownershipType: z.literal(OwnershipType.FREEHOLD),
    name: z.string().min(1, 'Name is required'),
    address: z.string().min(1, 'Address is required'),
    possessionStatus: z.nativeEnum(PossessionStatus, {
        message: 'Please select possession status',
    }),
    ageOfOwnership: z.coerce.number().min(0, 'Age of ownership cannot be negative'),
    postedBy: z.nativeEnum(PostedBy, {
        message: 'Please select who is posting',
    }),
    isTransferChargesApplicable: z.nativeEnum(YesNo, {
        message: 'Please select if transfer charges are applicable',
    }),
    occupancyCertificate: z.nativeEnum(YesNo, {
        message: 'Please select if occupancy certificate is available',
    }),
    isPreRentedOrLeased: z.nativeEnum(YesNo, {
        message: 'Please select if property is pre-rented or pre-leased',
    }),
});

// Ownership Details Schema (Step 5) - For Rent (only freehold fields without ownershipType, occupancyCertificate, and isPreRentedOrLeased)
const rentOwnershipSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    address: z.string().min(1, 'Address is required'),
    possessionStatus: z.nativeEnum(PossessionStatus, {
        message: 'Please select possession status',
    }),
    ageOfOwnership: z.coerce.number().min(0, 'Age of ownership cannot be negative'),
    postedBy: z.nativeEnum(PostedBy, {
        message: 'Please select who is posting',
    }),
    isTransferChargesApplicable: z.nativeEnum(YesNo, {
        message: 'Please select if transfer charges are applicable',
    }),
});

// Combined Ownership Details Schema
export const EditOwnershipDetailsSchema = z.discriminatedUnion('ownershipType', [
    leaseholdOwnershipSchema,
    freeholdOwnershipSchema,
    // rentOwnershipSchema
]);

// Pricing Schema (Step 6) - For Sale with Maintenance
const salePricingWithMaintenanceSchema = z.object({
    listingType: z.literal(ListingType.SALE),
    expectedPrice: z.coerce.number().min(1, 'Expected price is required'),
    bookingAmount: z.coerce.number().min(0, 'Booking amount cannot be negative').optional(),
    brokerage: z.coerce.number().min(0, 'Brokerage cannot be negative').optional(),
    isMaintenanceChargesIncluded: z.literal(YesNo.YES),
    maintenanceCharge: z.coerce.number().min(1, 'Maintenance charge is required'),
    maintenanceFrequency: z.nativeEnum(MaintenanceFrequency, {
        message: 'Please select maintenance frequency',
    }),
    consentOfBrokers: z.nativeEnum(YesNo, {
        message: 'Please select consent of brokers',
    }),
    taxAndGovChargesIncluded: z.nativeEnum(YesNo, {
        message: 'Please select if tax and gov charges are included',
    }),
    stampDutyAndRegistrationExpense: z.nativeEnum(YesNo, {
        message: 'Please select if stamp duty and registration expense is included',
    }),
    upsInverterChargesIncluded: z.nativeEnum(YesNo, {
        message: 'Please select if UPS/inverter charges are included',
    }),
    isPriceNegotiable: z.nativeEnum(YesNo, {
        message: 'Please select if price is negotiable',
    }),
    priceIncludes: z.array(z.nativeEnum(PriceIncludesItem)).default([]),
});

// Pricing Schema (Step 6) - For Sale without Maintenance
const salePricingWithoutMaintenanceSchema = z.object({
    listingType: z.literal(ListingType.SALE),
    expectedPrice: z.coerce.number().min(1, 'Expected price is required'),
    bookingAmount: z.coerce.number().min(0, 'Booking amount cannot be negative').optional(),
    brokerage: z.coerce.number().min(0, 'Brokerage cannot be negative').optional(),
    isMaintenanceChargesIncluded: z.literal(YesNo.NO),
    consentOfBrokers: z.nativeEnum(YesNo, {
        message: 'Please select consent of brokers',
    }),
    taxAndGovChargesIncluded: z.nativeEnum(YesNo, {
        message: 'Please select if tax and gov charges are included',
    }),
    stampDutyAndRegistrationExpense: z.nativeEnum(YesNo, {
        message: 'Please select if stamp duty and registration expense is included',
    }),
    upsInverterChargesIncluded: z.nativeEnum(YesNo, {
        message: 'Please select if UPS/inverter charges are included',
    }),
    isPriceNegotiable: z.nativeEnum(YesNo, {
        message: 'Please select if price is negotiable',
    }),
    priceIncludes: z.array(z.nativeEnum(PriceIncludesItem)).default([]),
});

// Pricing Schema (Step 6) - For Rent with Maintenance
const EditRentPricingWithMaintenanceSchema = z.object({
    listingType: z.literal(ListingType.RENT),
    monthlyRent: z.coerce.number().min(1, 'Monthly rent is required'),
    securityAmount: z.coerce.number().min(0, 'Security amount cannot be negative').optional(),
    lockInPeriod: z.coerce.number().min(0, 'Lock-in period cannot be negative').optional(),
    isMaintenanceChargesIncluded: z.literal(YesNo.YES),
    maintenanceCharge: z.coerce.number().min(1, 'Maintenance charge is required'),
    maintenanceFrequency: z.nativeEnum(MaintenanceFrequency, {
        message: 'Please select maintenance frequency',
    }),
    consentOfBrokers: z.nativeEnum(YesNo, {
        message: 'Please select consent of brokers',
    }),
    stampDutyAndRegistrationExpense: z.nativeEnum(YesNo, {
        message: 'Please select if stamp duty and registration expense is included',
    }),
    isPriceNegotiable: z.nativeEnum(YesNo, {
        message: 'Please select if price is negotiable',
    }),
    priceIncludes: z.array(z.nativeEnum(PriceIncludesItem)).default([]),
});

// Pricing Schema (Step 6) - For Rent without Maintenance
const EditRentPricingWithoutMaintenanceSchema = z.object({
    listingType: z.literal(ListingType.RENT),
    monthlyRent: z.coerce.number().min(1, 'Monthly rent is required'),
    securityAmount: z.coerce.number().min(0, 'Security amount cannot be negative').optional(),
    lockInPeriod: z.coerce.number().min(0, 'Lock-in period cannot be negative').optional(),
    isMaintenanceChargesIncluded: z.literal(YesNo.NO),
    consentOfBrokers: z.nativeEnum(YesNo, {
        message: 'Please select consent of brokers',
    }),
    stampDutyAndRegistrationExpense: z.nativeEnum(YesNo, {
        message: 'Please select if stamp duty and registration expense is included',
    }),
    isPriceNegotiable: z.nativeEnum(YesNo, {
        message: 'Please select if price is negotiable',
    }),
    priceIncludes: z.array(z.nativeEnum(PriceIncludesItem)).default([]),
});

// Combined Pricing Schema
export const EditPricingSchema = z.discriminatedUnion(
    'listingType',
    [
        z.discriminatedUnion('isMaintenanceChargesIncluded', [
            salePricingWithMaintenanceSchema,
            salePricingWithoutMaintenanceSchema,
        ]),
        z.discriminatedUnion('isMaintenanceChargesIncluded', [
            EditRentPricingWithMaintenanceSchema,
            EditRentPricingWithoutMaintenanceSchema,
        ]),
    ]
);

// Media Schema (Step 7)
export const EditMediaSchema = z.object({
    images: z.array(z.string()).default([]),
    videoUrl: z.string().optional().refine(
        (val) => !val || val === '' || z.string().safeParse(val).success,
        { message: 'Please enter a valid URL' }
    ),
});

// Complete Property Schema - Residential
export const EditResidentialPropertySchema = z.object({
    propertyType: EditPropertyTypeSchema,
    propertyDetails: EditPropertyDetailsSchema,
    amenities: EditAmenitiesSchemaForProperty,
    ownershipDetails: EditOwnershipDetailsSchema,
    pricing: EditPricingSchema,
    media: EditMediaSchema,
});

// Complete Property Schema - Commercial
export const EditCommercialPropertySchema = z.object({
    propertyType: EditPropertyTypeSchema,
    commercialDetails: EditCommercialDetailsSchema,
    commercialAmenities: EditCommercialAmenitiesSchema,
    ownershipDetails: EditOwnershipDetailsSchema,
    pricing: EditPricingSchema,
    media: EditMediaSchema,
});

// Complete Property Schema - Land
export const EditLandPropertySchema = z.object({
    propertyType: EditPropertyTypeSchema,
    landDetails: EditLandDetailsSchema,
    landAmenities: EditLandAmenitiesSchema,
    ownershipDetails: EditOwnershipDetailsSchema,
    pricing: EditPricingSchema,
    media: EditMediaSchema,
});

// Union of all property schemas
export const EditPropertySchema = z.discriminatedUnion(
    'propertyType.propertyCategory',
    [
        EditResidentialPropertySchema,
        EditCommercialPropertySchema,
        EditLandPropertySchema,
    ]
)


// Individual step schemas for form validation - Residential
export const EditResidentialStepSchemas = [
    EditPropertyTypeSchema,
    EditPropertyDetailsSchema,
    EditAmenitiesSchemaForProperty,
    EditOwnershipDetailsSchema,
    EditPricingSchema,
    EditMediaSchema,
];

// Individual step schemas for form validation - Commercial
export const EditCommercialStepSchemas = [
    EditPropertyTypeSchema,
    EditCommercialDetailsSchema,
    EditCommercialAmenitiesSchema,
    EditOwnershipDetailsSchema,
    EditPricingSchema,
    EditMediaSchema,
];

// Individual step schemas for form validation - Land
export const EditLandStepSchemas = [
    EditPropertyTypeSchema,
    EditLandDetailsSchema,
    EditLandAmenitiesSchema,
    EditOwnershipDetailsSchema,
    EditPricingSchema,
    EditMediaSchema,
];

// Function to get step schemas based on property category
export const EditGetStepSchemas = (propertyCategory: PropertyCategory) => {
    switch (propertyCategory) {
        case PropertyCategory.LAND:
            return EditLandStepSchemas;
        case PropertyCategory.COMMERCIAL:
            return EditCommercialStepSchemas;
        case PropertyCategory.RESIDENTIAL:
        default:
            return EditResidentialStepSchemas;
    }
};

// Legacy export for backward compatibility
export const editPropertyStepSchemas = EditResidentialStepSchemas;

// Type definitions
export type EditPropertyTypeFormData = z.infer<typeof EditPropertyTypeSchema>;
export type EditPropertyDetailsFormData = z.infer<typeof EditPropertyDetailsSchema>;
export type EditCommercialDetailsFormData = z.infer<typeof EditCommercialDetailsSchema>;
export type EditLandDetailsFormData = z.infer<typeof EditLandDetailsSchema>;
export type EditAmenitiesFormDataForProperty = z.infer<typeof EditAmenitiesSchemaForProperty>;
export type EditCommercialAmenitiesFormData = z.infer<typeof EditCommercialAmenitiesSchema>;
export type EditLandAmenitiesFormData = z.infer<typeof EditLandAmenitiesSchema>;
export type EditOwnershipDetailsFormData = z.infer<typeof EditOwnershipDetailsSchema>;
export type EditPricingFormData = z.infer<typeof EditPricingSchema>;
export type EditMediaFormData = z.infer<typeof EditMediaSchema>;
export type EditPropertyFormData = z.infer<typeof EditResidentialPropertySchema>;
export type EditCommercialPropertyFormData = z.infer<typeof EditCommercialPropertySchema>;
export type EditLandPropertyFormData = z.infer<typeof EditLandPropertySchema>;


// Default values for commercial properties
export const EditDefaultCommercialPropertyFormData: EditCommercialPropertyFormData = {
    propertyType: {
        propertyCategory: PropertyCategory.COMMERCIAL,
        listingType: ListingType.SALE,
        city: {
            id: "",
            name: "",
        },
        localityMetadata: {
            lat: 0,
            long: 0,
            name: '',
            placeId: '',
            formattedAddress: '',
        },
    },
    commercialDetails: {
        propertySubType: CommercialPropertyType.OFFICE,
        project: '',
        propertyTitle: '',
        availableFrom: '',
        ageOfProperty: PropertyAge.ZERO_TO_ONE,
        zone: Zone.COMMERCIAL,
        locationHub: '',
        sellableArea: 0,
        sellableAreaUnit: AreaUnit.SQ_FT,
        carpetArea: 0,
        carpetAreaUnit: AreaUnit.SQ_FT,
        totalFloors: 0,
        yourFloor: 0,
        numberOfStaircase: undefined,
        serviceLifts: undefined,
        passengerLifts: undefined,
        conferenceRooms: undefined,
        isParkingAvailable: YesNo.NO,
        parkingDetails: [],
        numberOfSeats: undefined,
        numberOfCabins: undefined,
        numberOfMeetingRooms: undefined,
        privateWashrooms: undefined,
        publicWashrooms: undefined,
        nearbyLandmark: '',
        address: '',
        description: '',
        brokerageOption: undefined,
        registrationOption: undefined,
    },
    commercialAmenities: {
        amenities: [],
        powerBackupOption: PowerBackupOption.NONE,
        waterAvailability: WaterAvailability.MUNICIPAL_CORPORATION,
        additionalFeatures: '',
    },
    ownershipDetails: {
        ownershipType: OwnershipType.FREEHOLD,
        name: '',
        address: '',
        possessionStatus: PossessionStatus.READY_TO_MOVE,
        ageOfOwnership: 0,
        postedBy: PostedBy.OWNER,
        isTransferChargesApplicable: YesNo.NO,
        occupancyCertificate: YesNo.YES,
        isPreRentedOrLeased: YesNo.NO,
    },
    pricing: {
        listingType: ListingType.SALE,
        expectedPrice: 0,
        bookingAmount: undefined,
        brokerage: undefined,
        isMaintenanceChargesIncluded: YesNo.NO,
        consentOfBrokers: YesNo.NO,
        taxAndGovChargesIncluded: YesNo.NO,
        stampDutyAndRegistrationExpense: YesNo.NO,
        upsInverterChargesIncluded: YesNo.NO,
        isPriceNegotiable: YesNo.NO,
        priceIncludes: [],
    },
    media: {
        images: [],
        videoUrl: '',
    },
};

// Default values for land properties
export const EditDefaultLandPropertyFormData: EditLandPropertyFormData = {
    propertyType: {
        propertyCategory: PropertyCategory.LAND,
        listingType: ListingType.SALE,
        city: {
            id: "",
            name: "",
        },
        localityMetadata: {
            lat: 0,
            long: 0,
            name: '',
            placeId: '',
            formattedAddress: '',
        },
    },
    landDetails: {
        propertyTitle: '',
        landType: LandType.PLOT,
        area: 0,
        areaUnit: AreaUnit.SQ_FT,
        length: undefined,
        lengthUnit: undefined,
        breadth: undefined,
        breadthUnit: undefined,
        facing: undefined,
        landPlotNumber: '',
        roadWidth: undefined,
        boundaryWall: YesNo.NO,
        waterConnection: YesNo.NO,
        electricityConnection: YesNo.NO,
        approvedBy: LandApprovedBy.NOT_APPROVED,
        nearbyLandmark: '',
        address: '',
        description: '',
        brokerage: undefined,
        registrationOffers: '',
    },
    landAmenities: {
        amenities: [],
        additionalFeatures: '',
    },
    ownershipDetails: {
        ownershipType: OwnershipType.FREEHOLD,
        name: '',
        address: '',
        possessionStatus: PossessionStatus.READY_TO_MOVE,
        ageOfOwnership: 0,
        postedBy: PostedBy.OWNER,
        isTransferChargesApplicable: YesNo.NO,
        occupancyCertificate: YesNo.YES,
        isPreRentedOrLeased: YesNo.NO,
    },
    pricing: {
        listingType: ListingType.SALE,
        expectedPrice: 0,
        bookingAmount: undefined,
        brokerage: undefined,
        isMaintenanceChargesIncluded: YesNo.NO,
        consentOfBrokers: YesNo.NO,
        taxAndGovChargesIncluded: YesNo.NO,
        stampDutyAndRegistrationExpense: YesNo.NO,
        upsInverterChargesIncluded: YesNo.NO,
        isPriceNegotiable: YesNo.NO,
        priceIncludes: [],
    },
    media: {
        images: [],
        videoUrl: '',
    },
};

// Default values for the form
export const EditDefaultPropertyFormData: EditPropertyFormData = {
    propertyType: {
        propertyCategory: PropertyCategory.RESIDENTIAL,
        listingType: ListingType.SALE,
        city: {
            id: "",
            name: "",
        },
        localityMetadata: {
            lat: 0,
            long: 0,
            name: '',
            placeId: '',
            formattedAddress: '',
        },
    },
    propertyDetails: {
        propertyTitle: '',
        description: '',
        propertySubType: '',
        project: '',
        nearbyLandmark: '',
        bhk: undefined,
        bedrooms: undefined,
        bathrooms: undefined,
        balconies: undefined,
        ageOfProperty: undefined,
        carpetArea: 0,
        saleableArea: 0,
        builtupArea: undefined,
        facing: undefined,
        flatNo: '',
        floorNo: '',
        totalFloors: undefined,
        yearBuilt: undefined,
        passengerLifts: undefined,
        serviceLifts: undefined,
        numberOfStaircase: undefined,
        hasServantRoom: YesNo.NO,
        furnishingStatus: FurnishingStatus.UNFURNISHED,
        isParkingAvailable: YesNo.NO,
        parkingDetails: [],
    },
    amenities: {
        amenities: [],
        powerBackupOption: PowerBackupOption.NONE,
        waterAvailability: WaterAvailability.MUNICIPAL_CORPORATION,
        additionalFeatures: '',
    },
    ownershipDetails: {
        ownershipType: OwnershipType.FREEHOLD,
        name: '',
        address: '',
        possessionStatus: PossessionStatus.READY_TO_MOVE,
        ageOfOwnership: 0,
        postedBy: PostedBy.OWNER,
        isTransferChargesApplicable: YesNo.NO,
        occupancyCertificate: YesNo.YES,
        isPreRentedOrLeased: YesNo.NO,
    },
    pricing: {
        listingType: ListingType.SALE,
        expectedPrice: 0,
        bookingAmount: undefined,
        brokerage: undefined,
        isMaintenanceChargesIncluded: YesNo.NO,
        consentOfBrokers: YesNo.NO,
        taxAndGovChargesIncluded: YesNo.NO,
        stampDutyAndRegistrationExpense: YesNo.NO,
        upsInverterChargesIncluded: YesNo.NO,
        isPriceNegotiable: YesNo.NO,
        priceIncludes: [],
    },
    media: {
        images: [],
        videoUrl: '',
    },
};
