export enum UploadField {
    RERA = "RERA",
    PAN_DOCUMENT = "PAN_DOCUMENT",
    GST_CERTIFICATE = "GST_CERTIFICATE",
    AADHAAR_DOCUMENT = "AADHAAR_DOCUMENT",
    AGENCY_REGISTRATION = "AGENCY_REGISTRATION",
    SIGNATORY_ID = "SIGNATORY_ID",
    PROFILE_PICTURE = "PROFILE_PICTURE",
    CIN_CERTIFICATE = "CIN_CERTIFICATE",
    COMPANY_BROCHURE = "COMPANY_BROCHURE",

    // PROJECT FIELDS
    PROJECT_COVER_IMAGE = "PROJECT_COVER_IMAGE",
    PROJECT_GALLERY = "PROJECT_GALLERY",
    PROJECT_BROCHURE = "PROJECT_BROCHURE",
    PROJECT_RERA_CERTIFICATE = "PROJECT_RERA_CERTIFICATE",
    PROJECT_BUILDING_PLAN = "PROJECT_BUILDING_PLAN",
    PROJECT_OCCUPANCY_CERTIFICATE = "PROJECT_OCCUPANCY_CERTIFICATE",
    PROJECT_ENV_CLEARANCE = "PROJECT_ENV_CLEARANCE",

    // PROPERTY FIELDS
    PROPERTY_IMAGES = "PROPERTY_IMAGES",
    PROPERTY_VIDEO = "PROPERTY_VIDEO",
}

export type EntityType = "broker" | "builder" | "project";

export const UploadFieldConfig: Record<
    UploadField,
    {
        mimeTypes: string[];
        accept: string;
        s3Location: Record<EntityType, string>;
        maxSizeMB: number;
        required?: boolean;
    }
> = {
    [UploadField.RERA]: {
        mimeTypes: ["application/pdf"],
        accept: ".pdf",
        s3Location: {
            broker: "brokers/documents/rera",
            builder: "builders/documents/rera",
            project: "",
        },
        maxSizeMB: 2,
        required: false,
    },
    [UploadField.PAN_DOCUMENT]: {
        mimeTypes: ["application/pdf", "image/jpeg", "image/jpg", "image/png"],
        accept: ".pdf,.jpg,.jpeg,.png",
        s3Location: {
            broker: "brokers/documents/pan",
            builder: "builders/documents/pan",
            project: "",
        },
        maxSizeMB: 2,
        required: false,
    },
    [UploadField.GST_CERTIFICATE]: {
        mimeTypes: ["application/pdf", "image/jpeg", "image/jpg", "image/png"],
        accept: ".pdf,.jpg,.jpeg,.png",
        s3Location: {
            broker: "brokers/documents/gst",
            builder: "builders/documents/gst",
            project: "",
        },
        maxSizeMB: 2,
        required: false,
    },
    [UploadField.AADHAAR_DOCUMENT]: {
        mimeTypes: ["application/pdf", "image/jpeg", "image/jpg", "image/png"],
        accept: ".pdf,.jpg,.jpeg,.png",
        s3Location: {
            broker: "brokers/documents/aadhaar",
            builder: "builders/documents/aadhaar",
            project: "",
        },
        maxSizeMB: 2,
        required: false,
    },
    [UploadField.AGENCY_REGISTRATION]: {
        mimeTypes: ["application/pdf", "image/jpeg", "image/jpg", "image/png"],
        accept: ".pdf,.jpg,.jpeg,.png",
        s3Location: {
            broker: "brokers/documents/agency-registration",
            builder: "builders/documents/agency-registration",
            project: "",
        },
        maxSizeMB: 2,
        required: false,
    },
    [UploadField.SIGNATORY_ID]: {
        mimeTypes: ["application/pdf", "image/jpeg", "image/jpg", "image/png"],
        accept: ".pdf,.jpg,.jpeg,.png",
        s3Location: {
            broker: "brokers/documents/signatory-id",
            builder: "builders/documents/signatory-id",
            project: "",
        },
        maxSizeMB: 2,
        required: false,
    },
    [UploadField.PROFILE_PICTURE]: {
        mimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/svg+xml"],
        accept: ".jpg,.jpeg,.png,.svg",
        s3Location: {
            broker: "brokers/media",
            builder: "builders/media",
            project: "",
        },
        maxSizeMB: 2,
        required: false,
    },
    [UploadField.CIN_CERTIFICATE]: {
        mimeTypes: ["application/pdf", "image/jpeg", "image/jpg", "image/png"],
        accept: ".pdf,.jpg,.jpeg,.png",
        s3Location: {
            builder: "builders/documents/cin",
            broker: "brokers/documents/cin",
            project: "",
        },
        maxSizeMB: 2,
        required: false,
    },
    [UploadField.COMPANY_BROCHURE]: {
        mimeTypes: [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ],
        accept: ".pdf,.doc,.docx",
        s3Location: {
            builder: "builders/documents/brochure",
            broker: "brokers/documents/brochure",
            project: "",
        },
        maxSizeMB: 5,
        required: false,
    },
    [UploadField.PROJECT_COVER_IMAGE]: {
        mimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
        accept: ".jpg,.jpeg,.png,.webp",
        s3Location: {
            broker: "",
            builder: "",
            project: "projects/media",
        },
        maxSizeMB: 2,
    },

    [UploadField.PROJECT_GALLERY]: {
        mimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
        accept: ".jpg,.jpeg,.png,.webp",
        s3Location: {
            broker: "",
            builder: "",
            project: "projects/gallery",
        },
        maxSizeMB: 3,
    },

    [UploadField.PROJECT_BROCHURE]: {
        mimeTypes: ["application/pdf"],
        accept: ".pdf",
        s3Location: {
            broker: "",
            builder: "",
            project: "projects/documents",
        },
        maxSizeMB: 5,
    },

    [UploadField.PROJECT_RERA_CERTIFICATE]: {
        mimeTypes: ["application/pdf"],
        accept: ".pdf",
        s3Location: {
            broker: "",
            builder: "",
            project: "projects/legal",
        },
        maxSizeMB: 5,
    },

    [UploadField.PROJECT_BUILDING_PLAN]: {
        mimeTypes: ["application/pdf"],
        accept: ".pdf",
        s3Location: {
            broker: "",
            builder: "",
            project: "projects/legal",
        },
        maxSizeMB: 5,
    },

    [UploadField.PROJECT_OCCUPANCY_CERTIFICATE]: {
        mimeTypes: ["application/pdf"],
        accept: ".pdf",
        s3Location: {
            broker: "",
            builder: "",
            project: "projects/legal",
        },
        maxSizeMB: 5,
    },

    [UploadField.PROJECT_ENV_CLEARANCE]: {
        mimeTypes: ["application/pdf"],
        accept: ".pdf",
        s3Location: {
            broker: "",
            builder: "",
            project: "projects/legal",
        },
        maxSizeMB: 5,
    },
    [UploadField.PROPERTY_IMAGES]: {
        mimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
        accept: ".jpg,.jpeg,.png,.webp",
        s3Location: {
            broker: "",
            builder: "",
            project: "",
        },
        maxSizeMB: 3,
    },

    [UploadField.PROPERTY_VIDEO]: {
        mimeTypes: ["video/mp4", "video/webm", "video/ogg", "video/mov"],
        accept: ".mp4,.webm,.ogg,.mov",
        s3Location: {
            broker: "",
            builder: "",
            project: "",
        },
        maxSizeMB: 50,
    },

};
