import { ProjectStatus, ProjectType } from '@/enums';
import removeEmptyFields from '@/lib/helpers/removeEmptyFields';
import { pincodeSchema, uuidSchema } from '@/zodSchemas/common';
import { z } from 'zod';

// Basic Details Schema (Step 1)
export const basicDetailsSchemaForApi = z.object({
  projectName: z.string().min(1, 'Project name is required'),
  tagline: z.string().optional(),
  description: z.string().min(1, 'Project description is required'),
  projectType: z.nativeEnum(ProjectType, {
    message: 'Please select a project type',
  }),
  projectStatus: z.nativeEnum(ProjectStatus, {
    message: 'Please select a project status',
  }),
  launchDate: z.string().min(1, 'Launch date is required'),
  possessionDate: z.string().min(1, 'Expected possession date is required'),
  reraNumber: z.string().min(1, 'RERA registration number is required'),
});

// Location & Builder Schema (Step 2)
export const locationBuilderSchemaForApi = z.object({
  builder: z.string().min(1, 'Builder selection is required'),
  projectAddress: z.string().min(1, 'Project address is required'),
  lat: z.coerce.number()
    .min(-90, { message: "Latitude must be >= -90" })
    .max(90, { message: "Latitude must be <= 90" }),
  long: z.coerce.number()
    .min(-180, { message: "Longitude must be >= -180" })
    .max(180, { message: "Longitude must be <= 180" }),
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
  landmark: z.string().optional(),
  cityId: uuidSchema,
  pincode: pincodeSchema,
});

// Unit Configuration Schema
export const unitConfigSchemaForApi = z.object({
  enabled: z.boolean().default(false),
  units: z.coerce.number().min(0, 'Units cannot be negative').optional(),
  size: z.coerce.number().min(0, 'Size cannot be negative').optional(),
  priceRangeTo: z.string().optional(),
  priceRangeFrom: z.string().optional(),
});

// Project Specifications Schema (Step 3)
export const projectSpecsSchemaForApi = z.object({
  totalArea: z.coerce.number().min(0.1, 'Total area must be greater than 0'),
  totalUnits: z.coerce.number().min(1, 'Total units must be at least 1'),
  totalTowers: z.coerce.number().min(1, 'Number of towers must be at least 1'),
  floorsPerTower: z.coerce.number().min(1, 'Floors per tower must be at least 1'),

  // Unit configurations
  unitConfigs: z.object({
    '1bhk': unitConfigSchemaForApi,
    '2bhk': unitConfigSchemaForApi,
    '3bhk': unitConfigSchemaForApi,
    '4bhk': unitConfigSchemaForApi,
    'penthouse': unitConfigSchemaForApi,
  }),

  openSpace: z.coerce.number().min(0).max(100, 'Open space percentage cannot exceed 100').optional(),
  parkingSpaces: z.coerce.number().min(0, 'Parking spaces cannot be negative').optional(),
});

// Amenities Schema (Step 4)
export const amenitiesSchemaForApi = z.object({
  amenities: z.array(z.string()).default([]),
  additionalAmenities: z.string().optional(),

  // Proximity
  airportDistance: z.coerce.number().min(0, 'Distance cannot be negative').optional(),
  railwayDistance: z.coerce.number().min(0, 'Distance cannot be negative').optional(),
  schoolsNearby: z.string().optional(),
  hospitalsNearby: z.string().optional(),
});

// Pricing & Media Schema (Step 5)
export const pricingMediaSchemaForApi = z.object({
  avgPriceSqft: z.coerce.number().min(0, 'Price per sq.ft cannot be negative').optional(),
  paymentPlan: z.string().optional(),
  // Media files (these would be file paths/URLs after upload)
  coverImage: z.string().min(1, 'Cover image is required'),
  galleryImages: z.array(z.string()).default([]),
  videoUrl: z.string().url('Please enter a valid YouTube URL').optional().or(z.literal('')),
  virtualTour: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  projectBrochure: z.string().optional(),
});

// Legal & Approvals Schema (Step 6)
export const legalApprovalsSchemaForApi = z.object({
  reraDoc: z.string().optional().or(z.literal('')),
  approvalDoc: z.string().optional().or(z.literal('')),
  occupancyCert: z.string().optional(),
  environmentClearance: z.string().optional(),
  // Contact Information
  salesPerson: z.string().min(1, 'Sales contact person is required'),
  salesNumber: z.string()
    .min(10, 'Contact number must be at least 10 digits')
    .regex(/^\+?[\d\s-()]+$/, 'Please enter a valid contact number'),
  salesEmail: z.string().email('Please enter a valid email address'),
});

// Complete Project Schema
export const projectSchemaForApi = z.object({
  basicDetails: basicDetailsSchemaForApi,
  locationBuilder: locationBuilderSchemaForApi,
  projectSpecs: projectSpecsSchemaForApi,
  amenities: amenitiesSchemaForApi,
  pricingMedia: pricingMediaSchemaForApi,
  legalApprovals: legalApprovalsSchemaForApi,
})

export const createProjectSchemaForApi = projectSchemaForApi.transform(removeEmptyFields);

export const updateProjectSchemaForApi = projectSchemaForApi.partial().transform(removeEmptyFields);

// Individual step schemas for form validation
export const projectStepSchemasForApi = [
  basicDetailsSchemaForApi,
  locationBuilderSchemaForApi,
  projectSpecsSchemaForApi,
  amenitiesSchemaForApi,
  pricingMediaSchemaForApi,
  legalApprovalsSchemaForApi,
];

// Type definitions
export type BasicDetailsFormDataForApi = z.infer<typeof basicDetailsSchemaForApi>;
export type LocationBuilderFormDataForApi = z.infer<typeof locationBuilderSchemaForApi>;
export type ProjectSpecsFormDataForApi = z.infer<typeof projectSpecsSchemaForApi>;
export type AmenitiesFormDataForApi = z.infer<typeof amenitiesSchemaForApi>;
export type PricingMediaFormDataForApi = z.infer<typeof pricingMediaSchemaForApi>;
export type LegalApprovalsFormDataForApi = z.infer<typeof legalApprovalsSchemaForApi>;
export type ProjectFormDataForApi = z.infer<typeof createProjectSchemaForApi>;

// Default values for the form
export const defaultProjectFormDataForApi: ProjectFormDataForApi = {
  basicDetails: {
    projectName: '',
    tagline: '',
    description: '',
    projectType: ProjectType.RESIDENTIAL,
    projectStatus: ProjectStatus.UPCOMING,
    launchDate: '',
    possessionDate: '',
    reraNumber: '',
  },
  locationBuilder: {
    builder: '',
    projectAddress: '',
    localityMetadata: {
      lat: 0,
      long: 0,
      name: '',
      placeId: '',
      placeType: [],
      formattedAddress: '',
    },
    landmark: '',
    cityId: '',
    pincode: '',
  },
  projectSpecs: {
    totalArea: 0,
    totalUnits: 0,
    totalTowers: 0,
    floorsPerTower: 0,
    unitConfigs: {
      '1bhk': { enabled: false, units: 0, size: 0, priceRangeTo: '', priceRangeFrom: '' },
      '2bhk': { enabled: false, units: 0, size: 0, priceRangeTo: '', priceRangeFrom: '' },
      '3bhk': { enabled: false, units: 0, size: 0, priceRangeTo: '', priceRangeFrom: '' },
      '4bhk': { enabled: false, units: 0, size: 0, priceRangeTo: '', priceRangeFrom: '' },
      'penthouse': { enabled: false, units: 0, size: 0, priceRangeTo: '', priceRangeFrom: '' },
    },
    openSpace: 0,
    parkingSpaces: 0,
  },
  amenities: {
    amenities: [],
    additionalAmenities: '',
    airportDistance: 0,
    railwayDistance: 0,
    schoolsNearby: '',
    hospitalsNearby: '',
  },
  pricingMedia: {
    avgPriceSqft: 0,
    paymentPlan: '',
    coverImage: '',
    galleryImages: [],
    videoUrl: '',
    virtualTour: '',
    projectBrochure: '',
  },
  legalApprovals: {
    reraDoc: '',
    approvalDoc: '',
    occupancyCert: '',
    environmentClearance: '',
    salesPerson: '',
    salesNumber: '',
    salesEmail: '',
  },
};
