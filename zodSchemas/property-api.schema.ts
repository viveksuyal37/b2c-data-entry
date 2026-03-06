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
  PropertyFacing,
  PropertyFeature,
  RegistrationOption,
  RenewalStatus,
  ResidentialPropertyType,
  SecurityAmenity,
  SocietyAmenity,
  TechAmenity,
  VehicleType,
  WaterAvailability,
  YesNo,
  Zone
} from '@/enums';
import removeEmptyFields from '@/lib/helpers/removeEmptyFields';
import { z } from 'zod';

// Common parking detail schema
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

// Base property creation schema (common fields)
const basePropertySchema = z.object({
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
  cityId: z.string().uuid('City ID must be a valid UUID'),
});

const createResidentialPropertySchemaBase = basePropertySchema.extend({
  // Property Details
  propertyTitle: z.string().min(1, 'Property title is required'),
  description: z.string().min(1, 'Property description is required'),
  propertySubType: z.nativeEnum(ResidentialPropertyType).optional(),
  projectName: z.string().optional().or(z.literal('')),
  projectId: z.string().uuid('Project ID must be a valid UUID').optional().or(z.literal('')),
  nearbyLandmark: z.string().optional(),

  // BHK and Room Details
  bhk: z.nativeEnum(BHKType).optional(),
  bedrooms: z.coerce.number().min(0, 'Bedrooms cannot be negative').optional(),
  bathrooms: z.coerce.number().min(0, 'Bathrooms cannot be negative').optional(),
  balconies: z.coerce.number().min(0, 'Balconies cannot be negative').optional(),
  ageOfProperty: z.coerce.number().min(0, 'Age of property cannot be negative').optional(),

  // Area Details
  carpetArea: z.coerce.number().min(1, 'Carpet area is required'),
  saleableArea: z.coerce.number().min(1, 'Saleable area is required'),
  builtupArea: z.coerce.number().min(0, 'Built-up area cannot be negative').optional(),

  // Floor and Building Details
  facing: z.nativeEnum(PropertyFacing).optional(),
  flatNo: z.string().optional(),
  floorNo: z.string().optional(),
  totalFloors: z.coerce.number().min(0, 'Total floors cannot be negative').optional(),
  yearBuilt: z.coerce.number()
    .min(1900, 'Year must be after 1900')
    .max(new Date().getFullYear() + 5, 'Year cannot be too far in the future')
    .optional(),
  passengerLifts: z.coerce.number().min(0, 'Passenger lifts cannot be negative').optional(),
  serviceLifts: z.coerce.number().min(0, 'Service lifts cannot be negative').optional(),
  numberOfStaircase: z.coerce.number().min(0, 'Number of staircase cannot be negative').optional(),

  // Property Features
  hasServantRoom: z.nativeEnum(YesNo, {
    message: 'Please select if servant room is available',
  }),
  furnishingStatus: z.nativeEnum(FurnishingStatus, {
    message: 'Please select furnishing status',
  }),

  // Parking Details
  isParkingAvailable: z.nativeEnum(YesNo, {
    message: 'Please select if parking is available',
  }),
  parkingDetails: z.array(parkingDetailSchema).optional(),

  // Amenities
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

  // Ownership Details
  ownershipType: z.nativeEnum(OwnershipType).optional(),
  ownerName: z.string().optional(),
  ownerAddress: z.string().optional(),
  possessionStatus: z.nativeEnum(PossessionStatus, {
    message: 'Please select possession status',
  }),
  ageOfOwnership: z.coerce.number().min(0, 'Age of ownership cannot be negative'),
  renewalStatus: z.nativeEnum(RenewalStatus).optional(),
  leaseholdExpiryDate: z.coerce.date().optional(),
  leaseDuration: z.coerce.number().min(0, 'Lease duration cannot be negative').optional(),
  postedBy: z.nativeEnum(PostedBy, {
    message: 'Please select who is posting',
  }),
  isTransferChargesApplicable: z.nativeEnum(YesNo, {
    message: 'Please select if transfer charges are applicable',
  }),
  occupancyCertificate: z.nativeEnum(YesNo).optional(),
  isPreRentedOrLeased: z.nativeEnum(YesNo).optional(),

  // Pricing Details
  expectedPrice: z.coerce.number().min(0, 'Expected price cannot be negative').optional(),
  monthlyRent: z.coerce.number().min(0, 'Monthly rent cannot be negative').optional(),
  bookingAmount: z.coerce.number().min(0, 'Booking amount cannot be negative').optional(),
  brokerage: z.coerce.number().min(0, 'Brokerage cannot be negative').optional(),
  securityAmount: z.coerce.number().min(0, 'Security amount cannot be negative').optional(),
  lockInPeriod: z.coerce.number().min(0, 'Lock-in period cannot be negative').optional(),
  isMaintenanceChargesIncluded: z.nativeEnum(YesNo, {
    message: 'Please select if maintenance charges are included',
  }),
  maintenanceCharge: z.coerce.number().min(0, 'Maintenance charge cannot be negative').optional(),
  maintenanceFrequency: z.nativeEnum(MaintenanceFrequency).optional(),
  consentOfBrokers: z.nativeEnum(YesNo, {
    message: 'Please select consent of brokers',
  }),
  taxAndGovChargesIncluded: z.nativeEnum(YesNo).optional(),
  stampDutyAndRegistrationExpense: z.nativeEnum(YesNo, {
    message: 'Please select if stamp duty and registration expense is included',
  }),
  upsInverterChargesIncluded: z.nativeEnum(YesNo).optional(),
  isPriceNegotiable: z.nativeEnum(YesNo, {
    message: 'Please select if price is negotiable',
  }),
  priceIncludes: z.array(z.nativeEnum(PriceIncludesItem)).default([]),

  // Media
  images: z.array(z.string()).default([]),
  videoUrl: z.string().optional().or(z.literal('')),
});

// Residential Property Schemas
export const createResidentialPropertySchema = createResidentialPropertySchemaBase.transform(removeEmptyFields);


const createCommercialPropertySchemaBase = basePropertySchema.extend({
  // Commercial Details
  propertyTitle: z.string().min(1, 'Property title is required'),
  propertySubType: z.nativeEnum(CommercialPropertyType, {
    message: 'Please select property subtype',
  }),
  projectName: z.string().optional().or(z.literal('')),
  projectId: z.string().uuid('Project ID must be a valid UUID').optional().or(z.literal('')),
  availableFrom: z.coerce.date('Available from date is required'),
  ageOfProperty: z.nativeEnum(PropertyAge, {
    message: 'Please select age of property',
  }),
  zone: z.nativeEnum(Zone, {
    message: 'Please select zone',
  }),
  locationHub: z.string().min(1, 'Please select location hub'),

  // Area Details
  sellableArea: z.coerce.number().min(1, 'Sellable area is required'),
  sellableAreaUnit: z.nativeEnum(AreaUnit, {
    message: 'Please select sellable area unit',
  }),
  carpetArea: z.coerce.number().min(1, 'Carpet area is required'),
  carpetAreaUnit: z.nativeEnum(AreaUnit, {
    message: 'Please select carpet area unit',
  }),

  // Building Details
  totalFloors: z.coerce.number().min(1, 'Total floors is required'),
  yourFloor: z.coerce.number().min(1, 'Your floor is required'),
  numberOfStaircase: z.coerce.number().min(0, 'Number of staircase cannot be negative').optional(),
  serviceLifts: z.coerce.number().min(0, 'Service lifts cannot be negative').optional(),
  passengerLifts: z.coerce.number().min(0, 'Passenger lifts cannot be negative').optional(),
  conferenceRooms: z.coerce.number().min(0, 'Conference rooms cannot be negative').optional(),

  // Parking Details
  isParkingAvailable: z.nativeEnum(YesNo, {
    message: 'Please select if parking is available',
  }),
  parkingDetails: z.array(parkingDetailSchema).optional(),

  // Office Details
  numberOfSeats: z.coerce.number().min(0, 'Number of seats cannot be negative').optional(),
  numberOfCabins: z.coerce.number().min(0, 'Number of cabins cannot be negative').optional(),
  numberOfMeetingRooms: z.coerce.number().min(0, 'Number of meeting rooms cannot be negative').optional(),
  privateWashrooms: z.coerce.number().min(0, 'Private washrooms cannot be negative').optional(),
  publicWashrooms: z.coerce.number().min(0, 'Public washrooms cannot be negative').optional(),

  // Location Details
  nearbyLandmark: z.string().optional(),
  address: z.string().min(1, 'Address is required'),
  description: z.string().min(1, 'Property description is required'),
  brokerageOption: z.nativeEnum(BrokerageOption).optional(),
  registrationOption: z.nativeEnum(RegistrationOption).optional(),

  // Commercial Amenities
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

  // Ownership Details
  ownershipType: z.nativeEnum(OwnershipType).optional(),
  ownerName: z.string().optional(),
  ownerAddress: z.string().optional(),
  possessionStatus: z.nativeEnum(PossessionStatus, {
    message: 'Please select possession status',
  }),
  ageOfOwnership: z.coerce.number().min(0, 'Age of ownership cannot be negative'),
  renewalStatus: z.nativeEnum(RenewalStatus).optional(),
  leaseholdExpiryDate: z.coerce.date().optional(),
  leaseDuration: z.coerce.number().min(0, 'Lease duration cannot be negative').optional(),
  postedBy: z.nativeEnum(PostedBy, {
    message: 'Please select who is posting',
  }),
  isTransferChargesApplicable: z.nativeEnum(YesNo, {
    message: 'Please select if transfer charges are applicable',
  }),
  occupancyCertificate: z.nativeEnum(YesNo).optional(),
  isPreRentedOrLeased: z.nativeEnum(YesNo).optional(),

  // Pricing Details
  expectedPrice: z.coerce.number().min(0, 'Expected price cannot be negative').optional(),
  monthlyRent: z.coerce.number().min(0, 'Monthly rent cannot be negative').optional(),
  bookingAmount: z.coerce.number().min(0, 'Booking amount cannot be negative').optional(),
  brokerage: z.coerce.number().min(0, 'Brokerage cannot be negative').optional(),
  securityAmount: z.coerce.number().min(0, 'Security amount cannot be negative').optional(),
  lockInPeriod: z.coerce.number().min(0, 'Lock-in period cannot be negative').optional(),
  isMaintenanceChargesIncluded: z.nativeEnum(YesNo, {
    message: 'Please select if maintenance charges are included',
  }),
  maintenanceCharge: z.coerce.number().min(0, 'Maintenance charge cannot be negative').optional(),
  maintenanceFrequency: z.nativeEnum(MaintenanceFrequency).optional(),
  consentOfBrokers: z.nativeEnum(YesNo, {
    message: 'Please select consent of brokers',
  }),
  taxAndGovChargesIncluded: z.nativeEnum(YesNo).optional(),
  stampDutyAndRegistrationExpense: z.nativeEnum(YesNo, {
    message: 'Please select if stamp duty and registration expense is included',
  }),
  upsInverterChargesIncluded: z.nativeEnum(YesNo).optional(),
  isPriceNegotiable: z.nativeEnum(YesNo, {
    message: 'Please select if price is negotiable',
  }),
  priceIncludes: z.array(z.nativeEnum(PriceIncludesItem)).default([]),

  // Media
  images: z.array(z.string()).default([]),
  videoUrl: z.string().optional().or(z.literal('')),
})

// Commercial Property Schemas
export const createCommercialPropertySchema = createCommercialPropertySchemaBase.transform(removeEmptyFields);


const createLandPropertySchemaBase = basePropertySchema.extend({
  // Land Details
  propertyTitle: z.string().min(1, 'Property title is required'),
  landType: z.nativeEnum(LandType, {
    message: 'Please select land type',
  }),

  // Area Details
  area: z.coerce.number().min(1, 'Area is required'),
  areaUnit: z.nativeEnum(AreaUnit, {
    message: 'Please select area unit',
  }),
  length: z.coerce.number().min(0, 'Length cannot be negative').optional(),
  lengthUnit: z.nativeEnum(LengthUnit).optional(),
  breadth: z.coerce.number().min(0, 'Breadth cannot be negative').optional(),
  breadthUnit: z.nativeEnum(LengthUnit).optional(),

  // Land Features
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

  // Location Details
  nearbyLandmark: z.string().optional(),
  address: z.string().min(1, 'Address is required'),
  description: z.string().min(1, 'Description is required'),
  brokerage: z.coerce.number().min(0, 'Brokerage cannot be negative').optional(),
  registrationOffers: z.string().optional(),

  // Land Amenities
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

  // Ownership Details
  ownershipType: z.nativeEnum(OwnershipType).optional(),
  ownerName: z.string().optional(),
  ownerAddress: z.string().optional(),
  possessionStatus: z.nativeEnum(PossessionStatus, {
    message: 'Please select possession status',
  }),
  ageOfOwnership: z.coerce.number().min(0, 'Age of ownership cannot be negative'),
  renewalStatus: z.nativeEnum(RenewalStatus).optional(),
  leaseholdExpiryDate: z.coerce.date().optional(),
  leaseDuration: z.coerce.number().min(0, 'Lease duration cannot be negative').optional(),
  postedBy: z.nativeEnum(PostedBy, {
    message: 'Please select who is posting',
  }),
  isTransferChargesApplicable: z.nativeEnum(YesNo, {
    message: 'Please select if transfer charges are applicable',
  }),
  occupancyCertificate: z.nativeEnum(YesNo).optional(),
  isPreRentedOrLeased: z.nativeEnum(YesNo).optional(),

  // Pricing Details
  expectedPrice: z.coerce.number().min(0, 'Expected price cannot be negative').optional(),
  monthlyRent: z.coerce.number().min(0, 'Monthly rent cannot be negative').optional(),
  bookingAmount: z.coerce.number().min(0, 'Booking amount cannot be negative').optional(),
  securityAmount: z.coerce.number().min(0, 'Security amount cannot be negative').optional(),
  lockInPeriod: z.coerce.number().min(0, 'Lock-in period cannot be negative').optional(),
  isMaintenanceChargesIncluded: z.nativeEnum(YesNo, {
    message: 'Please select if maintenance charges are included',
  }),
  maintenanceCharge: z.coerce.number().min(0, 'Maintenance charge cannot be negative').optional(),
  maintenanceFrequency: z.nativeEnum(MaintenanceFrequency).optional(),
  consentOfBrokers: z.nativeEnum(YesNo, {
    message: 'Please select consent of brokers',
  }),
  taxAndGovChargesIncluded: z.nativeEnum(YesNo).optional(),
  stampDutyAndRegistrationExpense: z.nativeEnum(YesNo, {
    message: 'Please select if stamp duty and registration expense is included',
  }),
  upsInverterChargesIncluded: z.nativeEnum(YesNo).optional(),
  isPriceNegotiable: z.nativeEnum(YesNo, {
    message: 'Please select if price is negotiable',
  }),
  priceIncludes: z.array(z.nativeEnum(PriceIncludesItem)).default([]),

  // Media
  images: z.array(z.string()).default([]),
  videoUrl: z.string().optional().or(z.literal('')),
});

// Land Property Schemas
export const createLandPropertySchema = createLandPropertySchemaBase.transform(removeEmptyFields);

// Update schemas (all fields optional except required ones)
export const updateResidentialPropertySchema = createResidentialPropertySchemaBase.partial();
export const updateCommercialPropertySchema = createCommercialPropertySchemaBase.partial();
export const updateLandPropertySchema = createLandPropertySchemaBase.partial();

// Type exports
export type CreateResidentialPropertyData = z.infer<typeof createResidentialPropertySchema>;
export type UpdateResidentialPropertyData = z.infer<typeof updateResidentialPropertySchema>;
export type CreateCommercialPropertyData = z.infer<typeof createCommercialPropertySchema>;
export type UpdateCommercialPropertyData = z.infer<typeof updateCommercialPropertySchema>;
export type CreateLandPropertyData = z.infer<typeof createLandPropertySchema>;
export type UpdateLandPropertyData = z.infer<typeof updateLandPropertySchema>;
