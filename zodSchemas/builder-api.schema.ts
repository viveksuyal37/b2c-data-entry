import { CompanyType, ContactPersonDesignation } from '@/enums';
import { cinSchema, gstSchema, optionalString, panSchema, uuidSchema } from '@/zodSchemas/common';
import { z } from 'zod';


// API Schema for Basic Details (Step 1) - FileList replaced with string
export const apiBasicDetailsSchema = z.object({
  builderName: z.string().min(1, 'Builder name is required'),
  brandName: z.string().min(1, 'Brand/Display name is required'),
  companyType: z.nativeEnum(CompanyType, {
    message: 'Please select a company type',
  }),
  yearEstablished: z.coerce
    .number()
    .min(1900, 'Year must be after 1900')
    .max(new Date().getFullYear(), 'Year cannot be in the future'),
  headOffice: z.string().min(1, 'Head office address is required'),
  lat: z.coerce.number()
    .min(-90, { message: "Latitude must be >= -90" })
    .max(90, { message: "Latitude must be <= 90" }),
  long: z.coerce.number()
    .min(-180, { message: "Longitude must be >= -180" })
    .max(180, { message: "Longitude must be <= 180" }),
  corporateOffice: z.string().optional(),
  city: uuidSchema,

  // Contact Person Details
  contactPerson: z.string().min(1, 'Contact person name is required'),
  designation: z.nativeEnum(ContactPersonDesignation, {
    message: 'Please select a designation',
  }),
  contactPersonEmail: z.string().email('Please enter a valid contact person email address'),
  contactPersonPhone: z.string().min(1, 'Phone number is required'),
  mobile: z.string().min(1, 'Mobile number is required'),
  altMobile: z.string().optional(),
  altEmail: z.string().email('Please enter a valid email address').optional().or(z.literal('')),
  website: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
});

// API Schema for Legal & Verification (Step 2) - FileList replaced with string URLs
export const apiLegalVerificationSchema = z.object({
  pan: panSchema,
  panUpload: z.string().url('PAN document URL is required'),
  gst: gstSchema,
  gstUpload: z.string().url('GST certificate URL is required'),
  cin: cinSchema,
  cinUpload: z.string().url('Company registration certificate URL is required'),

  // Authorized Signatory
  signatory: z.string().optional().or(z.literal('')),
  signatoryId: z.string().optional().or(z.literal('')),
});

// API Schema for Company Profile (Step 3) - FileList replaced with string URLs
export const apiCompanyProfileSchema = z.object({
  logo: z.string().url('Company logo URL is required'),
  banner: z.string().url('Banner URL').optional().or(z.literal('')),
  about: z.string().min(1, 'Company overview is required'),
  mission: z.string().optional(),

  // Projects
  completed: z.coerce.number().min(0, 'Cannot be negative').optional(),
  ongoing: z.coerce.number().min(0, 'Cannot be negative').optional(),
  upcoming: z.coerce.number().min(0, 'Cannot be negative').optional(),

  highlights: z.string().optional(),
  awards: z.string().optional(),
  brochure: z.string().url('Brochure URL').optional().or(z.literal('')),
});

// API Schema for Social Media (Step 4) - No changes needed
export const apiSocialMediaSchema = z.object({
  facebook: z.string().url('Please enter a valid Facebook URL').optional().or(z.literal('')),
  instagram: z.string().url('Please enter a valid Instagram URL').optional().or(z.literal('')),
  linkedin: z.string().url('Please enter a valid LinkedIn URL').optional().or(z.literal('')),
  youtube: z.string().url('Please enter a valid YouTube URL').optional().or(z.literal('')),
  twitter: z.string().url('Please enter a valid Twitter URL').optional().or(z.literal('')),
});

// Complete API Builder Schema
export const apiBuilderSchema = z.object({
  basicDetails: apiBasicDetailsSchema,
  legalVerification: apiLegalVerificationSchema,
  companyProfile: apiCompanyProfileSchema,
  socialMedia: apiSocialMediaSchema,
});

// Flattened schema for direct API usage
export const createBuilderSchema = z.object({
  // Basic Details
  builderName: z.string().min(1, 'Builder name is required'),
  brandName: z.string().min(1, 'Brand/Display name is required'),
  companyType: z.nativeEnum(CompanyType, {
    message: 'Please select a company type',
  }),
  yearEstablished: z.coerce
    .number()
    .min(1900, 'Year must be after 1900')
    .max(new Date().getFullYear(), 'Year cannot be in the future'),
  headOffice: z.string().min(1, 'Head office address is required'),
  lat: z.coerce.number()
    .min(-90, { message: "Latitude must be >= -90" })
    .max(90, { message: "Latitude must be <= 90" }),
  long: z.coerce.number()
    .min(-180, { message: "Longitude must be >= -180" })
    .max(180, { message: "Longitude must be <= 180" }),
  corporateOffice: z.string().optional(),
  city: uuidSchema,


  // Contact Person Details
  contactPerson: z.string().min(1, 'Contact person name is required'),
  designation: z.string().min(1, 'Designation is required'),
  contactPersonEmail: z.string().email('Please enter a valid email address'),
  contactPersonPhone: z.string().min(1, 'Phone number is required'),
  mobile: z.string().min(1, 'Mobile number is required'),
  altMobile: z.string().optional(),
  altEmail: z.string().email('Please enter a valid email address').optional().or(z.literal('')),
  website: z.string().url('Please enter a valid URL').optional().or(z.literal('')),

  // Legal & Verification
  pan: panSchema,
  panUpload: optionalString(z.string()),
  gst: gstSchema,
  gstUpload: optionalString(z.string()),
  cin: cinSchema,
  cinUpload: optionalString(z.string()),
  signatory: optionalString(z.string()),
  signatoryId: optionalString(z.string()),

  // Company Profile
  logo: z.string().min(1, 'Company logo URL is required'),
  banner: z.string().min(1, 'Banner URL is required').optional().or(z.literal('')),
  about: z.string().min(1, 'Company overview is required'),
  mission: z.string().optional(),
  completed: z.coerce.number().min(0, 'Cannot be negative').optional(),
  ongoing: z.coerce.number().min(0, 'Cannot be negative').optional(),
  upcoming: z.coerce.number().min(0, 'Cannot be negative').optional(),
  highlights: z.string().optional(),
  awards: z.string().optional(),
  brochure: z.string().min(1, 'Brochure URL is required').optional().or(z.literal('')),

  // Social Media
  facebook: z.string().url('Please enter a valid Facebook URL').optional().or(z.literal('')),
  instagram: z.string().url('Please enter a valid Instagram URL').optional().or(z.literal('')),
  linkedin: z.string().url('Please enter a valid LinkedIn URL').optional().or(z.literal('')),
  youtube: z.string().url('Please enter a valid YouTube URL').optional().or(z.literal('')),
  twitter: z.string().url('Please enter a valid Twitter URL').optional().or(z.literal('')),
});

// Update schema for partial updates
export const updateBuilderSchema = createBuilderSchema.partial();

// Individual step schemas for API validation
export const apiStepSchemas = [
  apiBasicDetailsSchema,
  apiLegalVerificationSchema,
  apiCompanyProfileSchema,
  apiSocialMediaSchema,
];

// Type definitions for API
export type ApiBasicDetailsFormData = z.infer<typeof apiBasicDetailsSchema>;
export type ApiLegalVerificationFormData = z.infer<typeof apiLegalVerificationSchema>;
export type ApiCompanyProfileFormData = z.infer<typeof apiCompanyProfileSchema>;
export type ApiSocialMediaFormData = z.infer<typeof apiSocialMediaSchema>;
export type ApiBuilderFormData = z.infer<typeof apiBuilderSchema>;
export type CreateBuilderData = z.infer<typeof createBuilderSchema>;
export type UpdateBuilderData = z.infer<typeof updateBuilderSchema>;
