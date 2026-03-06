// Property Category Enum
export enum PropertyCategory {
    RESIDENTIAL = 'residential',
    COMMERCIAL = 'commercial',
    LAND = 'land',
  }
  
  // Residential Property Types
  export enum ResidentialPropertyType {
    APARTMENT = 'apartment',
    VILLA = 'villa',
    INDEPENDENT_HOUSE = 'independent-house',
    PENTHOUSE = 'penthouse',
    STUDIO = 'studio',
 
  }
  
  // Commercial Property Types
  export enum CommercialPropertyType {
    OFFICE = 'office',
    RETAIL = 'retail',
    SHOWROOM = 'showroom',
    WAREHOUSE = 'warehouse',

  
  }
  
  // Listing Type
  export enum ListingType {
    SALE = 'sale',
    RENT = 'rent',
  }
  
  // Property Facing
  export enum PropertyFacing {
    NORTH = 'north',
    SOUTH = 'south',
    EAST = 'east',
    WEST = 'west',
    NORTH_EAST = 'north-east',
    NORTH_WEST = 'north-west',
    SOUTH_EAST = 'south-east',
    SOUTH_WEST = 'south-west',
  }
  
  // Furnishing Status
  export enum FurnishingStatus {
    FULLY_FURNISHED = 'fully-furnished',
    SEMI_FURNISHED = 'semi-furnished',
    UNFURNISHED = 'unfurnished',
  }
  
  // Parking Type Enum
  export enum ParkingType {
    COVERED = 'covered',
    OPEN = 'open',
    STILT = 'stilt',
    BASEMENT = 'basement',
  }

  // Vehicle Type Enum
  export enum VehicleType {
    TWO_WHEELER = 'two-wheeler',
    FOUR_WHEELER = 'four-wheeler',
    HEAVY_VEHICLE = 'heavy-vehicle',
  }

  // BHK Enum
  export enum BHKType {
    ONE_RK = '1-rk',
    ONE_BHK = '1-bhk',
    TWO_BHK = '2-bhk',
    THREE_BHK = '3-bhk',
    FOUR_BHK = '4-bhk',
    FIVE_BHK = '5-bhk',
    FIVE_PLUS_BHK = '5plus-bhk',
  }

  // Society Amenities Enum
export enum SocietyAmenity {
  SWIMMING_POOL = 'swimming-pool',
  GYM = 'gym',
  CLUB_HOUSE = 'club-house',
  GARDEN = 'garden',
  KIDS_PLAY_AREA = 'kids-play-area',
  SECURITY = 'security',
  POWER_BACKUP = 'power-backup',
  LIFT = 'lift',
  INTERCOM = 'intercom',
  GAS_PIPELINE = 'gas-pipeline',
  VISITOR_PARKING = 'visitor-parking',
  WATER_STORAGE = 'water-storage',
}

// Property Features Enum
export enum PropertyFeature {
  AIR_CONDITIONING = 'air-conditioning',
  MODULAR_KITCHEN = 'modular-kitchen',
  SERVANT_ROOM = 'servant-room',
  STUDY_ROOM = 'study-room',
  POOJA_ROOM = 'pooja-room',
  STORE_ROOM = 'store-room',
  PRIVATE_TERRACE = 'private-terrace',
  PRIVATE_GARDEN = 'private-garden',
  WIFI = 'wifi',
  INTERCOM_FACILITY = 'intercom-facility',
}

// Power Backup Options Enum
export enum PowerBackupOption {
  FULL_BACKUP = 'full-backup',
  PARTIAL_BACKUP = 'partial-backup',
  DG_BACKUP = 'dg-backup',
  INVERTER = 'inverter',
  SOLAR = 'solar',
  NONE = 'none',
}

// Water Availability Enum
export enum WaterAvailability {
  MUNICIPAL_CORPORATION = 'municipal-corporation',
  BOREWELL = 'borewell',
  HOURS_24 = '24-hours',
  HOURS_12 = '12-hours',
  HOURS_6 = '6-hours',
  LIMITED = 'limited',
}

// Ownership Type Enum
export enum OwnershipType {
  FREEHOLD = 'freehold',
  LEASEHOLD = 'leasehold',
}

// Possession Status Enum
export enum PossessionStatus {
  READY_TO_MOVE = 'ready-to-move',
  UNDER_CONSTRUCTION = 'under-construction',
}

// Renewal Status Enum
export enum RenewalStatus {
  RENEWABLE = 'renewable',
  NON_RENEWABLE = 'non-renewable',
}

// Posted By Enum
export enum PostedBy {
  OWNER = 'owner',
  BROKER = 'broker',
}

// Yes/No Enum
export enum YesNo {
  YES = 'yes',
  NO = 'no',
}

// Maintenance Frequency Enum
export enum MaintenanceFrequency {
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  HALF_YEARLY = 'half-yearly',
  YEARLY = 'yearly',
}

// Price Includes Items Enum
export enum PriceIncludesItem {
  PLC = 'plc',
  CAR_PARKING = 'car-parking',
  GYM = 'gym',
  SWIMMING_POOL = 'swimming-pool',
  CLUB = 'club',
}

// Land Type Enum
export enum LandType {
  AGRICULTURAL = 'agricultural',
  RESIDENTIAL = 'residential',
  COMMERCIAL = 'commercial',
  INDUSTRIAL = 'industrial',
  PLOT = 'plot',
}

// Area Unit Enum
export enum AreaUnit {
  SQ_FT = 'sq-ft',
  SQ_METER = 'sq-meter',
  ACRE = 'acre',
  HECTARE = 'hectare',
  BIGHA = 'bigha',
  KATHA = 'katha',
}

// Length Unit Enum
export enum LengthUnit {
  FEET = 'feet',
  METER = 'meter',
  YARD = 'yard',
}

// Land Approved By Enum
export enum LandApprovedBy {
  MUNICIPAL_CORPORATION = 'municipal-corporation',
  GRAM_PANCHAYAT = 'gram-panchayat',
  DEVELOPMENT_AUTHORITY = 'development-authority',
  CITY_PLANNING = 'city-planning',
  REVENUE_DEPARTMENT = 'revenue-department',
  NOT_APPROVED = 'not-approved',
}

// Land Connectivity Amenities
export enum LandConnectivityAmenity {
  MAIN_ROAD_ACCESS = 'main-road-access',
  TRANSPORTATION_FACILITY = 'transportation-facility',
}

// Land Irrigation Amenities
export enum LandIrrigationAmenity {
  BOREWELL_OPEN_WELL = 'borewell-open-well',
  NEARBY_CANAL = 'nearby-canal',
  NEARBY_RIVER = 'nearby-river',
  NEARBY_LAKE = 'nearby-lake',
  IRRIGATION_PUMP_SET = 'irrigation-pump-set',
  RAINWATER_HARVESTING = 'rainwater-harvesting',
}

export enum Zone {
  INDUSTRIAL = "Industrial",
  COMMERCIAL = "Commercial",
  INSTITUTIONAL = "Institutional",
  SPECIAL_ECONOMIC_ZONE = "Special Economic Zone",
  IT = "IT",
  BUSINESS = "Business",
  OTHERS = "Others"
}


// commercial property location hub enum for all zones

export enum IndustrialHub {
  INDUSTRIAL_AREA = "Industrial Area",
  INDUSTRIAL_ESTATE = "Industrial Estate",
  INDUSTRIAL_PARK = "Industrial Park",
  MANUFACTURING_HUB = "Manufacturing Hub",
  LOGISTICS_HUB = "Logistics Hub",
  WAREHOUSE_CLUSTER = "Warehouse Cluster",
  EXPORT_PROCESSING_ZONE = "Export Processing Zone",
  FREIGHT_TRANSPORT_HUB = "Freight & Transport Hub",
  WHOLESALE_MARKET_HUB = "Wholesale Market Hub"
}

export enum CommercialHub {
  BUSINESS_DISTRICT = "Business District",
  CENTRAL_BUSINESS_DISTRICT = "Central Business District",
  HIGH_STREET_MARKET = "High Street Market",
  SHOPPING_RETAIL_HUB = "Shopping & Retail Hub",
  FINANCIAL_DISTRICT = "Financial District",
  FOOD_COURT_HUB = "Food Court / Restaurant Hub",
  MEDIA_ADVERTISING_HUB = "Media / Advertising Hub",
  COMMERCIAL_COMPLEX = "Commercial Complex",
  COMMERCIAL_CORRIDOR = "Commercial Corridor"
}

export enum InstitutionalHub {
  EDUCATION_HUB = "Education Hub",
  UNIVERSITY_DISTRICT = "University District",
  COACHING_HUB = "Coaching Hub",
  GOVERNMENT_OFFICE_HUB = "Government Office Hub",
  HEALTHCARE_MEDICAL_HUB = "Healthcare & Medical Hub",
  RESEARCH_FACILITY_HUB = "Research Facility Hub",
  TRAINING_SKILL_CENTER = "Training & Skill Center"
}


export enum SezHub {
  SEZ_IT_PARK = "SEZ IT Park",
  SEZ_BUSINESS_PARK = "SEZ Business Park",
  EXPORT_PROMOTION_ZONE = "Export Promotion Zone",
  GLOBAL_TRADE_HUB = "Global Trade Hub",
  MULTI_PRODUCT_SEZ = "Multi-Product SEZ",
  TECH_PARK_SEZ = "Tech Park SEZ",
  ECONOMIC_ACTIVITY_ZONE = "Economic Activity Zone"
}

export enum ITHub {
  IT_PARK = "IT Park",
  TECH_PARK = "Tech Park",
  SOFTWARE_HUB = "Software Hub",
  STARTUP_HUB = "Start-Up Hub",
  CO_WORKING_HUB = "Co-working Hub",
  DATA_CENTER_CLUSTER = "Data Center Cluster",
  BPO_KPO_HUB = "BPO / KPO Hub",
  TECHNOLOGY_CORRIDOR = "Technology Corridor"
}

export enum BusinessHub {
  CORPORATE_PARK = "Corporate Park",
  BUSINESS_PARK = "Business Park",
  ENTERPRISE_HUB = "Enterprise Hub",
  CONSULTING_HUB = "Consulting Hub",
  COMMERCIAL_TOWER = "Commercial Tower",
  OFFICE_HUB = "Office Hub",
  STARTUP_ECOSYSTEM = "Startup Ecosystem Zone",
  FINANCE_LEGAL_HUB = "Finance & Legal Hub"
}

export enum OtherHub {
  MIXED_USE_HUB = "Mixed-Use Hub",
  MARKET_YARD = "Market Yard",
  TRANSIT_ORIENTED_HUB = "Transit-Oriented Hub",
  HIGHWAY_FACING_CLUSTER = "Highway-Facing Cluster",
  SUBURBAN_BUSINESS_HUB = "Suburban Business Hub",
  LOCAL_COMMERCIAL_CENTER = "Local Commercial Center",
  TOWN_CENTER = "Town Center"
}


//commercial amenties
export enum InfrastructureAmenity {
  DG_BACKUP = "DG (Diesel Generator) Backup",
  UPS_BACKUP = "UPS / Inverter Backup",
  WATER_SUPPLY_24x7 = "24x7 Water Supply",
  HIGH_SPEED_ELEVATORS = "High-Speed Elevators",
  SERVICE_ELEVATOR = "Service / Freight Elevator"
}

export enum SecurityAmenity {
  CCTV_SURVEILLANCE = "CCTV Surveillance",
  SECURITY_24x7 = "24x7 Security / Guards",
  ACCESS_CONTROL = "Access Control / RFID Entry",
  FIRE_ALARM_SYSTEM = "Fire Alarm System",
  FIRE_FIGHTING_EQUIPMENT = "Fire Fighting Equipment / Sprinklers"
}

export enum TechAmenity {
  HIGH_SPEED_INTERNET = "High Speed Internet",
  FIBER_READY = "Fiber/Lease Line Ready",
  WIFI_ENABLED = "Wi-Fi Enabled"
}

export enum ComfortAmenity {
  AIR_CONDITIONING = "Air Conditioning (Central / Split / VRV/VRF)",
  CONFERENCE_ROOM = "Conference Room",
  MEETING_ROOM = "Meeting Room",
  SERVER_ROOM = "Server Room / Data Center Ready"
}

// Age of Property Enum
export enum PropertyAge {
  ZERO_TO_ONE = "0–1 years",
  ONE_TO_TWO = "1–2 years",
  TWO_TO_THREE = "2–3 years",
  THREE_TO_FIVE = "3–5 years",
  FIVE_TO_TEN = "5–10 years",
  TEN_PLUS = "10+ years"
}

// Brokerage Options
export enum BrokerageOption {
  ZERO_BROKERAGE = "Zero brokerage"
}

// Registration Options
export enum RegistrationOption {
  FREE_REGISTRATION = "Free registration",
  FIFTY_PERCENT_OFF = "50% off on registration fee",
  TEN_PERCENT_OFF = "10% off on registration fee"
}
