# API Documentation

This document describes the API endpoints for the B2C Entry system, including Builder and Location APIs.

## Authentication

All endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### 1. Create Builder
**POST** `/api/builders`

Creates a new builder with complete information.

**Request Body:**
```json
{
  "builderName": "ABC Constructions",
  "brandName": "ABC Homes",
  "companyType": "pvt-ltd",
  "yearEstablished": 2010,
  "headOffice": "123 Main Street, Business District",
  "corporateOffice": "456 Corporate Ave",
  "state": "Maharashtra",
  "city": "Mumbai",
  "contactPerson": "John Doe",
  "designation": "Managing Director",
  "email": "contact@abchomes.com",
  "phone": "022-12345678",
  "mobile": "9876543210",
  "altMobile": "9876543211",
  "altEmail": "info@abchomes.com",
  "website": "https://www.abchomes.com",
  "pan": "ABCDE1234F",
  "panUpload": "https://s3.amazonaws.com/bucket/pan-document.pdf",
  "gst": "27ABCDE1234F1Z5",
  "gstUpload": "https://s3.amazonaws.com/bucket/gst-certificate.pdf",
  "cin": "U45201MH2010PTC123456",
  "cinUpload": "https://s3.amazonaws.com/bucket/cin-certificate.pdf",
  "signatory": "John Doe",
  "signatoryId": "https://s3.amazonaws.com/bucket/signatory-id.pdf",
  "logo": "https://s3.amazonaws.com/bucket/company-logo.png",
  "banner": "https://s3.amazonaws.com/bucket/company-banner.jpg",
  "about": "ABC Constructions is a leading real estate developer...",
  "mission": "To build quality homes for everyone",
  "completed": 25,
  "ongoing": 5,
  "upcoming": 3,
  "highlights": "Award-winning projects, RERA certified",
  "awards": "Best Developer 2023, Green Building Award",
  "brochure": "https://s3.amazonaws.com/bucket/company-brochure.pdf",
  "facebook": "https://facebook.com/abchomes",
  "instagram": "https://instagram.com/abchomes",
  "linkedin": "https://linkedin.com/company/abchomes",
  "youtube": "https://youtube.com/abchomes",
  "twitter": "https://twitter.com/abchomes"
}
```

**Response (201 Created):**
```json
{
  "id": "uuid-string",
  "builderName": "ABC Constructions",
  "brandName": "ABC Homes",
  // ... all other fields
  "createdBy": "user-uuid",
  "updatedBy": "user-uuid",
  "createdAt": "2025-11-17T10:30:00.000Z",
  "updatedAt": "2025-11-17T10:30:00.000Z"
}
```

### 2. Get All Builders
**GET** `/api/builders`

Retrieves all builders with pagination and optional search.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `search` (optional): Search term for builder name, brand name, or email

**Example:** `/api/builders?page=1&limit=10&search=ABC`

**Response (200 OK):**
```json
{
  "builders": [
    {
      "id": "uuid-string",
      "builderName": "ABC Constructions",
      // ... all fields including relations
    }
  ],
  "total": 25,
  "page": 1,
  "totalPages": 3
}
```

### 3. Get Builder by ID
**GET** `/api/builders/{id}`

Retrieves a specific builder by ID.

**Response (200 OK):**
```json
{
  "id": "uuid-string",
  "builderName": "ABC Constructions",
  // ... all fields including relations
  "createdByUser": {
    "id": "user-uuid",
    "name": "Admin User",
    "email": "admin@example.com"
  },
  "updatedByUser": {
    "id": "user-uuid",
    "name": "Admin User",
    "email": "admin@example.com"
  }
}
```

### 4. Update Builder
**PUT** `/api/builders/{id}`

Updates an existing builder. All fields are optional.

**Request Body:** (Same as create, but all fields optional)
```json
{
  "builderName": "Updated Builder Name",
  "email": "newemail@example.com"
}
```

**Response (200 OK):** Updated builder object

### 5. Delete Builder
**DELETE** `/api/builders/{id}`

Deletes a builder by ID.

**Response (200 OK):**
```json
{
  "message": "Builder deleted successfully"
}
```

### 6. Search Builders by Location
**GET** `/api/builders/search`

Search builders by state and/or city.

**Query Parameters:**
- `state` (optional): State name
- `city` (optional): City name

**Example:** `/api/builders/search?state=Maharashtra&city=Mumbai`

**Response (200 OK):**
```json
{
  "builders": [
    {
      "id": "uuid-string",
      "builderName": "ABC Constructions",
      // ... all fields
    }
  ]
}
```

### 7. Get Builder Summary
**GET** `/api/builders/{id}/summary`

Get basic builder information (summary view).

**Response (200 OK):**
```json
{
  "id": "uuid-string",
  "builderName": "ABC Constructions",
  "brandName": "ABC Homes",
  "companyType": "pvt-ltd",
  "email": "contact@abchomes.com",
  "phone": "022-12345678",
  "mobile": "9876543210",
  "state": "Maharashtra",
  "city": "Mumbai",
  "createdBy": "user-uuid",
  "updatedBy": "user-uuid",
  "createdAt": "2025-11-17T10:30:00.000Z",
  "updatedAt": "2025-11-17T10:30:00.000Z"
}
```

## Error Responses

### 400 Bad Request
```json
{
  "error": "Validation failed",
  "details": [
    {
      "code": "invalid_string",
      "message": "Builder name is required",
      "path": ["builderName"]
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "error": "Authentication required"
}
```

### 404 Not Found
```json
{
  "error": "Builder not found"
}
```

### 409 Conflict
```json
{
  "error": "Builder with this email already exists"
}
```

### 500 Internal Server Error
```json
{
  "error": "Failed to create builder"
}
```

## Company Types

Valid values for `companyType` field:
- `pvt-ltd` - Private Limited
- `public` - Public Limited
- `llp` - Limited Liability Partnership
- `partnership` - Partnership
- `proprietorship` - Proprietorship

## File Upload Fields

The following fields expect S3 URLs (strings) instead of file uploads:
- `panUpload` - PAN document URL
- `gstUpload` - GST certificate URL
- `cinUpload` - CIN certificate URL
- `signatoryId` - Signatory ID proof URL
- `logo` - Company logo URL
- `banner` - Company banner URL (optional)
- `brochure` - Company brochure URL (optional)

## Validation Rules

### Required Fields
- Basic details: `builderName`, `brandName`, `companyType`, `yearEstablished`, `headOffice`, `state`, `city`
- Contact: `contactPerson`, `designation`, `email`, `phone`, `mobile`
- Legal: `pan`, `panUpload`, `gst`, `gstUpload`, `cin`, `cinUpload`, `signatory`, `signatoryId`
- Profile: `logo`, `about`

### Format Validation
- **PAN**: 10 characters, format: `ABCDE1234F`
- **GST**: 15 characters, format: `27ABCDE1234F1Z5`
- **CIN**: 21 characters, format: `U45201MH2010PTC123456`
- **Email**: Valid email format
- **URLs**: Valid URL format for website and social media links
- **Year**: Between 1900 and current year

### Unique Constraints
- `email` - Must be unique across all builders
- `pan` - Must be unique across all builders
- `gst` - Must be unique across all builders
- `cin` - Must be unique across all builders

---

# Location API Documentation

This section describes the Location API endpoints for retrieving geographical data (states and cities) for India.

## Endpoints

### 1. Get India Location Data
**GET** `/api/locations`

Retrieves states and cities data for India with flexible query options.

**Query Parameters:**
- `type` (optional): Type of data to retrieve
  - `states` - Returns only states
  - `states-with-cities` - Returns states with their cities (default)
  - `cities` - Returns all cities with state information
- `stateId` (optional): UUID of specific state (only used with `type=cities`)

**Examples:**

#### Get all states with their cities (default)
```http
GET /api/locations
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-1",
      "name": "Maharashtra",
      "stateCode": "MH",
      "cities": [
        {
          "id": "city-uuid-1",
          "name": "Mumbai"
        },
        {
          "id": "city-uuid-2",
          "name": "Pune"
        }
      ]
    },
    {
      "id": "uuid-2",
      "name": "Karnataka",
      "stateCode": "KA",
      "cities": [
        {
          "id": "city-uuid-3",
          "name": "Bangalore"
        }
      ]
    }
  ],
  "message": "States-with-cities retrieved successfully"
}
```

#### Get only states
```http
GET /api/locations?type=states
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-1",
      "name": "Maharashtra",
      "stateCode": "MH"
    },
    {
      "id": "uuid-2",
      "name": "Karnataka",
      "stateCode": "KA"
    }
  ],
  "message": "States retrieved successfully"
}
```

#### Get all cities with state information
```http
GET /api/locations?type=cities
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "city-uuid-1",
      "name": "Mumbai",
      "state": {
        "id": "uuid-1",
        "name": "Maharashtra",
        "stateCode": "MH"
      }
    },
    {
      "id": "city-uuid-2",
      "name": "Pune",
      "state": {
        "id": "uuid-1",
        "name": "Maharashtra",
        "stateCode": "MH"
      }
    }
  ],
  "message": "Cities retrieved successfully"
}
```

#### Get cities for a specific state
```http
GET /api/locations?type=cities&stateId=uuid-1
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "city-uuid-1",
      "name": "Mumbai"
    },
    {
      "id": "city-uuid-2",
      "name": "Pune"
    }
  ],
  "message": "Cities retrieved successfully for state uuid-1"
}
```

## Location Data Features

- **Comprehensive Coverage**: Includes all states and cities of India
- **Hierarchical Structure**: States contain their respective cities
- **UUID Identifiers**: All entities use UUID for consistent identification
- **Status Filtering**: Only active (non-deleted) records are returned
- **Sorted Results**: Data is sorted alphabetically for better usability
- **Flexible Querying**: Multiple query options for different use cases

## Use Cases

1. **Dropdown Population**: Use `type=states` for state dropdowns, then `type=cities&stateId=X` for city dropdowns
2. **Search Functionality**: Use `type=cities` to get all cities with state context for search features
3. **Form Pre-population**: Use `type=states-with-cities` to cache all location data client-side
4. **Location Validation**: Verify state-city combinations using the hierarchical data structure

## Performance Notes

- The API returns only active records to ensure data quality
- Results are optimized with selective field loading
- Consider caching location data client-side as it changes infrequently
- Use specific queries (`type=states` or `type=cities&stateId=X`) for better performance when full data isn't needed
