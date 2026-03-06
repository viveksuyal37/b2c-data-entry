import { CompanyType } from '@/enums';
import { cinSchema, gstSchema, optionalString, panSchema, phoneRegex } from '@/zodSchemas/common';
import { z } from 'zod';


// Basic Details Schema (Step 1)
export const basicSchema = z.object({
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
  corporateOffice: z.string().optional(),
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
  // Contact Person Details
  contactPerson: z.string().min(1, 'Contact person name is required'),
  designation: z.string().min(1, 'Designation is required'),
  contactPersonEmail: z.string().email('Please enter a valid email address'),
  contactPersonPhone: z
    .string()
    .min(1, "Phone number is required")
    .regex(phoneRegex, "Enter a valid 10-digit phone number"),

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
  altEmail: z.string().email('Please enter a valid email address').optional().or(z.literal('')),
  website: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
}).refine(
  (data) => !data.altMobile || data.altMobile !== data.mobile,
  {
    message: "Alternate mobile must be different from mobile number",
    path: ["altMobile"],
  }
);

// Legal & Verification Schema (Step 2)
export const legalVerificationSchema = z.object({
  pan: panSchema,
  panUpload: optionalString(z.string()),
  gst: gstSchema,
  gstUpload: optionalString(z.string()),
  cin: cinSchema,
  cinUpload: optionalString(z.string()),
  signatory: optionalString(z.string()),
  signatoryId: optionalString(z.string()),
});


// Company Profile Schema (Step 3)
export const companyProfileSchema = z.object({
  logo: z.string().min(1, 'Company logo is required'),
  banner: z.string().optional(),
  about: z.string().min(1, 'Company overview is required'),
  mission: z.string().optional(),

  // Projects
  completed: z.coerce.number().min(0, 'Cannot be negative').optional(),
  ongoing: z.coerce.number().min(0, 'Cannot be negative').optional(),
  upcoming: z.coerce.number().min(0, 'Cannot be negative').optional(),

  highlights: z.string().optional(),
  awards: z.string().optional(),
  brochure: z.string().optional(),
});

// Social Media Schema (Step 4)
export const socialMediaSchema = z.object({
  facebook: z.string().url('Please enter a valid Facebook URL').optional().or(z.literal('')),
  instagram: z.string().url('Please enter a valid Instagram URL').optional().or(z.literal('')),
  linkedin: z.string().url('Please enter a valid LinkedIn URL').optional().or(z.literal('')),
  youtube: z.string().url('Please enter a valid YouTube URL').optional().or(z.literal('')),
  twitter: z.string().url('Please enter a valid Twitter URL').optional().or(z.literal('')),
});

// Complete Builder Schema
export const builderSchema = z.object({
  basicDetails: basicSchema,
  legalVerification: legalVerificationSchema,
  companyProfile: companyProfileSchema,
  socialMedia: socialMediaSchema,
});

// Individual step schemas for form validation
export const stepSchemas = [
  basicSchema,
  legalVerificationSchema,
  companyProfileSchema,
  socialMediaSchema,
];

// Type definitions
export type BasicFormData = z.infer<typeof basicSchema>;
export type LegalVerificationFormData = z.infer<typeof legalVerificationSchema>;
export type CompanyProfileFormData = z.infer<typeof companyProfileSchema>;
export type SocialMediaFormData = z.infer<typeof socialMediaSchema>;
export type BuilderFormData = z.infer<typeof builderSchema>;
