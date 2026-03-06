import { ProjectStatus, ProjectType } from '@/enums';
import { phoneRegex } from '@/zodSchemas/common';

import { z } from 'zod';

// Basic Details Schema (Step 1)
export const basicDetailsSchema = z.object({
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
export const locationBuilderSchema = z.object({
  builder: z.string().min(1, 'Builder selection is required'),
  projectAddress: z.string().min(1, 'Project address is required'),
  lat: z
    .preprocess(
      (val) => (val === '' || val === null ? undefined : Number(val)),
      z
        .number({
          error: 'Latitude is required',
        })
        .min(-90, { message: 'Latitude must be >= -90' })
        .max(90, { message: 'Latitude must be <= 90' })
    ),

  long: z
    .preprocess(
      (val) => (val === '' || val === null ? undefined : Number(val)),
      z
        .number({
          error: 'Longitude is required',
        })
        .min(-180, { message: 'Longitude must be >= -180' })
        .max(180, { message: 'Longitude must be <= 180' })
    ),

  landmark: z.string().optional(),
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
  }),
  cityId: z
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
  pincode: z.string()
    .min(6, 'Pincode must be 6 digits')
    .max(6, 'Pincode must be 6 digits')
    .regex(/^\d{6}$/, 'Please enter a valid pincode'),
});

// Unit Configuration Schema
export const unitConfigSchema = z.object({
  enabled: z.boolean().default(false),
  units: z.coerce.number().min(0, 'Units cannot be negative').optional(),
  size: z.coerce.number().min(0, 'Size cannot be negative').optional(),
  priceRangeTo: z.string().optional(),
  priceRangeFrom: z.string().optional(),
}).superRefine((data, ctx) => {
  if (!data.enabled) return;

  if (data.priceRangeFrom && data.priceRangeTo) {
    const from = Number(data.priceRangeFrom);
    const to = Number(data.priceRangeTo);

    if (isNaN(from) || isNaN(to)) return;

    if (from >= to) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["priceRangeFrom"],
        message: "Starting price must be less than ending price",
      });

      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["priceRangeTo"],
        message: "Ending price must be greater than starting price",
      });
    }
  }
});

// Project Specifications Schema (Step 3)
export const projectSpecsSchema = z.object({
  totalArea: z.coerce.number().min(0.1, 'Total area must be greater than 0'),
  totalUnits: z.coerce.number().min(1, 'Total units must be at least 1'),
  totalTowers: z.coerce.number().min(1, 'Number of towers must be at least 1'),
  floorsPerTower: z.coerce.number().min(1, 'Floors per tower must be at least 1'),

  // Unit configurations
  unitConfigs: z.object({
    '1bhk': unitConfigSchema,
    '2bhk': unitConfigSchema,
    '3bhk': unitConfigSchema,
    '4bhk': unitConfigSchema,
    'penthouse': unitConfigSchema,
  }),

  openSpace: z.coerce.number().min(0).max(100, 'Open space percentage cannot exceed 100').optional(),
  parkingSpaces: z.coerce.number().min(0, 'Parking spaces cannot be negative').optional(),
});

// Amenities Schema (Step 4)
export const amenitiesSchema = z.object({
  amenities: z.array(z.string()).default([]),
  additionalAmenities: z.string().optional(),
  // Proximity
  airportDistance: z.coerce.number().min(0, 'Distance cannot be negative').optional(),
  railwayDistance: z.coerce.number().min(0, 'Distance cannot be negative').optional(),
  schoolsNearby: z.string().optional(),
  hospitalsNearby: z.string().optional(),
});

// Pricing & Media Schema (Step 5)
export const pricingMediaSchema = z.object({
  paymentPlan: z.string().optional(),
  // Media files (these would be file paths/URLs after upload)
  coverImage: z.string().min(1, 'Cover image is required'),
  galleryImages: z.array(z.string()).default([]),
  videoUrl: z.string().url('Please enter a valid YouTube URL').optional().or(z.literal('')),
  virtualTour: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  projectBrochure: z.string().optional(),
});

// Legal & Approvals Schema (Step 6)
export const legalApprovalsSchema = z.object({
  reraDoc: z.string().optional().or(z.literal('')),
  approvalDoc: z.string().optional().or(z.literal('')),
  occupancyCert: z.string().optional(),
  environmentClearance: z.string().optional(),
  // Contact Information
  salesPerson: z.string().min(1, 'Sales contact person is required'),
  salesNumber: z
    .string()
    .min(1, "Mobile number is required")
    .regex(phoneRegex, "Enter a valid 10-digit mobile number"),
  salesEmail: z.string().email('Please enter a valid email address'),
});

// Complete Project Schema
export const projectSchema = z.object({
  basicDetails: basicDetailsSchema,
  locationBuilder: locationBuilderSchema,
  projectSpecs: projectSpecsSchema,
  amenities: amenitiesSchema,
  pricingMedia: pricingMediaSchema,
  legalApprovals: legalApprovalsSchema,
});

// Individual step schemas for form validation
export const projectStepSchemas = [
  basicDetailsSchema,
  locationBuilderSchema,
  projectSpecsSchema,
  amenitiesSchema,
  pricingMediaSchema,
  legalApprovalsSchema,
];

// Type definitions
export type BasicDetailsFormData = z.infer<typeof basicDetailsSchema>;
export type LocationBuilderFormData = z.infer<typeof locationBuilderSchema>;
export type ProjectSpecsFormData = z.infer<typeof projectSpecsSchema>;
export type AmenitiesFormData = z.infer<typeof amenitiesSchema>;
export type PricingMediaFormData = z.infer<typeof pricingMediaSchema>;
export type LegalApprovalsFormData = z.infer<typeof legalApprovalsSchema>;
export type ProjectFormData = z.infer<typeof projectSchema>;

// Default values for the form
export const defaultProjectFormData: ProjectFormData = {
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
    lat: 0,
    long: 0,
    landmark: '',
    cityId: {
      id: "",
      name: "",
    },
    pincode: '',
    localityMetadata: {
      lat: 0,
      long: 0,
      name: '',
      placeId: '',
      placeType: [],
      formattedAddress: '',
    }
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
