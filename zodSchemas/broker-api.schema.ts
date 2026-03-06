import { FirmType, PropertySpecialization } from '@/enums';
import removeEmptyFields from '@/lib/helpers/removeEmptyFields';
import { aadhaarSchema, gstSchema, panSchema, uuidSchema } from '@/zodSchemas/common';
import { z } from 'zod';

// Flattened schema for direct API usage
export const createBrokerSchema = z.object({
  // Basic Details
  agencyName: z.string().min(1, 'Agency name is required'),
  contactPerson: z.string().min(1, 'Contact person name is required'),
  contactPersonEmail: z.string().email('Please enter a valid contact person email address'),
  contactPersonPhone: z.string().min(1, 'Contact person phone number is required'),
  firmType: z.nativeEnum(FirmType, {
    message: 'Please select a firm type',
  }),
  yearEstablished: z.coerce
    .number()
    .min(1900, 'Year must be after 1900')
    .max(new Date().getFullYear(), 'Year cannot be in the future'),
  mobile: z.string().min(1, 'Mobile number is required'),
  emailId: z.string().email('Please enter a valid email address'),
  altMobile: z.string().optional().or(z.literal('')),
  altEmail: z.string().email('Please enter a valid email address').optional().or(z.literal('')),

  // Address Details
  address1: z.string().min(1, 'Address line 1 is required'),
  lat: z.coerce.number()
    .min(-90, { message: "Latitude must be >= -90" })
    .max(90, { message: "Latitude must be <= 90" }),
  long: z.coerce.number()
    .min(-180, { message: "Longitude must be >= -180" })
    .max(180, { message: "Longitude must be <= 180" }),
  address2: z.string().optional(),
  cityId: uuidSchema,
  pincode: z.string().min(6, 'Pincode must be at least 6 characters').max(6, 'Pincode must be 6 characters'),
  website: z.string().optional().or(z.literal('')),

  // Legal & Verification
  rera: z.string().optional().or(z.literal('')),
  reraUpload: z.string().optional().or(z.literal('')),
  pan: panSchema.optional().or(z.literal('')),
  panUpload: z.string().optional().or(z.literal('')),
  gst: gstSchema
    .optional()
    .or(z.literal('')),
  gstUpload: z.string().optional().or(z.literal('')),
  aadhaar: aadhaarSchema,
  aadhaarUpload: z.string().optional().or(z.literal('')),
  agencyReg: z.string().optional().or(z.literal('')),

  // Authorized Signatory
  signatory: z.string().optional().or(z.literal('')),
  signatoryId: z.string().optional().or(z.literal('')),

  // Professional Profile
  picture: z.string().min(1, 'Picture/Logo URL is required'),
  bio: z.string().min(1, 'About/Bio is required'),
  experience: z.coerce.number().min(0, 'Experience cannot be negative'),
  license: z.string().optional(),
  specialization: z.array(z.nativeEnum(PropertySpecialization)).min(1, 'Please select at least one specialization'),
  locations: z.array(z.string().min(1, 'Operating locations are required')),
  propertiesListed: z.coerce.number().min(0, 'Cannot be negative').optional(),
  languages: z.string().optional(),

  // Company Details
  teamSize: z.coerce.number().min(0, 'Team size cannot be negative').optional(),
  branches: z.coerce.number().min(0, 'Number of branches cannot be negative').optional(),
  branchDetails: z.string().optional(),
  teamDetails: z.string().optional(),

  // Social Media
  facebook: z.string().url('Please enter a valid Facebook URL').optional().or(z.literal('')),
  instagram: z.string().url('Please enter a valid Instagram URL').optional().or(z.literal('')),
  linkedin: z.string().url('Please enter a valid LinkedIn URL').optional().or(z.literal('')),
  youtube: z.string().url('Please enter a valid YouTube URL').optional().or(z.literal('')),
});

// Update schema for partial updates
export const updateBrokerSchema = createBrokerSchema.partial().transform(removeEmptyFields);

// Type definitions for API
export type CreateBrokerData = z.infer<typeof createBrokerSchema>;
export type UpdateBrokerData = z.infer<typeof updateBrokerSchema>;
