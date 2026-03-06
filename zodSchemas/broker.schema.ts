import { FirmType, PropertySpecialization } from '@/enums';
import { aadhaarSchema, gstSchema, panSchema, phoneRegex } from '@/zodSchemas/common';

import { z } from 'zod';
// Basic Details Schema (Step 1)
export const brokerBasicDetailsSchema = z.object({
  agencyName: z.string().min(1, 'Agency name is required'),
  contactPerson: z.string().min(1, 'Contact person name is required'),
  contactPersonEmail: z.string().email('Please enter a valid email address'),
  contactPersonPhone: z.string().min(1, 'Phone number is required'),
  firmType: z.nativeEnum(FirmType, {
    message: 'Please select a firm type',
  }),
  yearEstablished: z.coerce
    .number()
    .min(1900, 'Year must be after 1900')
    .max(new Date().getFullYear(), 'Year cannot be in the future'),
  mobile: z
    .string()
    .min(1, "Mobile number is required")
    .regex(phoneRegex, "Enter a valid 10-digit mobile number"),

  altMobile: z
    .string()
    .optional()
    .refine(
      (val) => !val || phoneRegex.test(val),
      "Enter a valid 10-digit alternate mobile number"
    ),
  emailId: z.string().email('Please enter a valid email address'),
  altEmail: z.string().email('Please enter a valid email address').optional().or(z.literal('')),

  // Address Details
  address1: z.string().min(1, 'Address line 1 is required'),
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
  address2: z.string().optional(),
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
  pincode: z.string().min(6, 'Pincode must be at least 6 characters').max(6, 'Pincode must be 6 characters'),
  website: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
}).refine((data) => !data.altMobile || data.altMobile !== data.mobile, {
  path: ["altMobile"],
  message: "Alternate mobile must be different from mobile number",
});

// Legal & Verification Schema (Step 2)
export const brokerLegalVerificationSchema = z
  .object({
    rera: z.string().optional().or(z.literal('')),
    pan: panSchema.optional().or(z.literal('')),
    gst: gstSchema.optional().or(z.literal('')),
    aadhaar: aadhaarSchema.optional().or(z.literal('')),
    agencyReg: z.string().optional().or(z.literal('')),
    reraUpload: z.string().optional().or(z.literal('')),
    panUpload: z.string().optional().or(z.literal('')),
    gstUpload: z.string().optional().or(z.literal('')),
    aadhaarUpload: z.string().optional().or(z.literal('')),
    signatory: z.string().optional().or(z.literal('')),
    signatoryId: z.string().optional().or(z.literal('')),
  })
  .superRefine((data, ctx) => {
    const conditionalPairs = [
      { value: data.rera, upload: data.reraUpload, path: 'reraUpload', label: 'RERA certificate', relation: 'RERA Number' },
      { value: data.pan, upload: data.panUpload, path: 'panUpload', label: 'PAN document', relation: 'PAN Number' },
      { value: data.gst, upload: data.gstUpload, path: 'gstUpload', label: 'GST certificate', relation: 'GST Number' },
      { value: data.aadhaar, upload: data.aadhaarUpload, path: 'aadhaarUpload', label: 'Aadhaar document', relation: 'Aadhaar Number' },
      { value: data.signatory, upload: data.signatoryId, path: 'signatoryId', label: 'Signatory ID', relation: 'Signatory Name' },

    ];

    conditionalPairs.forEach(({ value, upload, path, label, relation }) => {
      if (value && value.trim() !== '' && (!upload || upload.trim() === '')) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [path],
          message: `${label} is required when ${relation} is provided`,
        });
      }
    });
  });


// Professional Profile Schema (Step 3)
export const brokerProfessionalProfileSchema = z.object({
  picture: z.string().min(1, 'Picture/Logo is required'),
  bio: z.string().min(1, 'About/Bio is required'),
  experience: z.coerce.number().min(0, 'Experience cannot be negative'),
  license: z.string().optional(),
  specialization: z.array(z.nativeEnum(PropertySpecialization)).min(1, 'Please select at least one specialization'),
  locations: z.array(z.object({
    _id: z.string().min(1),
    name: z.string().min(1),
  })).min(1, 'Operating locations are required'),
  propertiesListed: z.coerce.number().min(0, 'Cannot be negative').optional(),
  languages: z.string().optional(),
});

// Company Details Schema (Step 4)
export const brokerCompanyDetailsSchema = z.object({
  teamSize: z.coerce.number().min(0, 'Team size cannot be negative').optional(),
  branches: z.coerce.number().min(0, 'Number of branches cannot be negative').optional(),
  branchDetails: z.string().optional(),
  teamDetails: z.string().optional(),
});

// Social Media Schema (Step 5)
export const brokerSocialMediaSchema = z.object({
  facebook: z.string().url('Please enter a valid Facebook URL').optional().or(z.literal('')),
  instagram: z.string().url('Please enter a valid Instagram URL').optional().or(z.literal('')),
  linkedin: z.string().url('Please enter a valid LinkedIn URL').optional().or(z.literal('')),
  youtube: z.string().url('Please enter a valid YouTube URL').optional().or(z.literal('')),
});

// Complete Broker Schema
export const brokerSchema = z.object({
  basicDetails: brokerBasicDetailsSchema,
  legalVerification: brokerLegalVerificationSchema,
  professionalProfile: brokerProfessionalProfileSchema,
  companyDetails: brokerCompanyDetailsSchema,
  socialMedia: brokerSocialMediaSchema,
});

// Individual step schemas for form validation
export const brokerStepSchemas = [
  brokerBasicDetailsSchema,
  brokerLegalVerificationSchema,
  brokerProfessionalProfileSchema,
  brokerCompanyDetailsSchema,
  brokerSocialMediaSchema,
];

// Type definitions
export type BrokerBasicDetailsFormData = z.infer<typeof brokerBasicDetailsSchema>;
export type BrokerLegalVerificationFormData = z.infer<typeof brokerLegalVerificationSchema>;
export type BrokerProfessionalProfileFormData = z.infer<typeof brokerProfessionalProfileSchema>;
export type BrokerCompanyDetailsFormData = z.infer<typeof brokerCompanyDetailsSchema>;
export type BrokerSocialMediaFormData = z.infer<typeof brokerSocialMediaSchema>;
export type BrokerFormData = z.infer<typeof brokerSchema>;