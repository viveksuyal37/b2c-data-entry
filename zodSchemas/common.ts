import { z } from 'zod';

export const optionalString = (schema: z.ZodString) =>
    z.preprocess(
        (val) => (val === '' || val === undefined ? undefined : val),
        schema.optional()
    );

// Create a UUID validation schema
const uuidSchema = z.string().uuid('Please provide a valid UUID');

const panSchema = optionalString(
    z.string().length(10, 'PAN must be exactly 10 characters').regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN number')
);


const gstSchema = optionalString(
    z.string().length(15, 'GST must be exactly 15 characters').regex(
        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
        'Invalid GST number'
    )
);


const cinSchema = optionalString(
    z.string().length(21, 'CIN must be exactly 21 characters').regex(
        /^[UL][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/,
        'Please enter a valid CIN number'
    )
);


const aadhaarSchema = optionalString(
    z.string().length(12, 'Aadhaar must be exactly 12 digits').regex(/^[0-9]{12}$/, 'Please enter a valid Aadhaar number')
);

const phoneRegex = /^[6-9]\d{9}$/

const pincodeSchema = z.string()
    .min(6, 'Pincode must be 6 digits')
    .max(6, 'Pincode must be 6 digits')
    .regex(/^\d{6}$/, 'Please enter a valid pincode')

export { aadhaarSchema, cinSchema, gstSchema, panSchema, phoneRegex, pincodeSchema, uuidSchema };

