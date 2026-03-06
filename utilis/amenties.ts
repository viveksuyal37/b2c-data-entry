import {
    Droplets, Dumbbell, Building2, Trees, Baby, Shield, Zap, DoorOpen, Users,
    Flame, Wifi, Car, Sun, MapPin,
    Camera
} from "lucide-react";

export type AmenityCategory =
    | "Society"
    | "Infrastructure"
    | "Security"
    | "Tech"
    | "Comfort"
    | "Land Connectivity"
    | "Land Irrigation";

// Single place for ALL amenity definitions
export const AmenityRegistry: Record<
    string,
    { category: AmenityCategory; label: string; icon: any }
> = {
    /* ---------------- SOCIETY AMENITIES ---------------- */
    "swimming-pool": { category: "Society", label: "Swimming Pool", icon: Droplets },
    "gym": { category: "Society", label: "Gym", icon: Dumbbell },
    "club-house": { category: "Society", label: "Club House", icon: Building2 },
    "garden": { category: "Society", label: "Garden", icon: Trees },
    "kids-play-area": { category: "Society", label: "Kids Play Area", icon: Baby },
    "security": { category: "Society", label: "Security", icon: Shield },
    "power-backup": { category: "Society", label: "Power Backup", icon: Zap },
    "lift": { category: "Society", label: "Lift", icon: DoorOpen },
    "intercom": { category: "Society", label: "Intercom", icon: Users },
    "gas-pipeline": { category: "Society", label: "Gas Pipeline", icon: Flame },
    "visitor-parking": { category: "Society", label: "Visitor Parking", icon: Car },
    "water-storage": { category: "Society", label: "Water Storage", icon: Droplets },

    /* --------------- INFRASTRUCTURE ------------------- */
    "dg-backup": { category: "Infrastructure", label: "DG Backup", icon: Zap },
    "ups-backup": { category: "Infrastructure", label: "UPS / Inverter Backup", icon: Zap },
    "24x7-water-supply": { category: "Infrastructure", label: "24x7 Water Supply", icon: Droplets },
    "high-speed-elevators": { category: "Infrastructure", label: "High-Speed Elevator", icon: DoorOpen },
    "service-elevator": { category: "Infrastructure", label: "Service/Freight Elevator", icon: DoorOpen },

    /* ---------------- SECURITY ------------------- */
    "cctv-surveillance": { category: "Security", label: "CCTV Surveillance", icon: Camera },
    "security-guards": { category: "Security", label: "24x7 Security", icon: Shield },
    "access-control": { category: "Security", label: "Access Control", icon: Shield },
    "fire-alarm-system": { category: "Security", label: "Fire Alarm System", icon: Flame },
    "fire-fighting-equipment": { category: "Security", label: "Fire Fighting Equipment", icon: Flame },

    /* ---------------- TECH ------------------- */
    "wifi": { category: "Tech", label: "Wi-Fi Enabled", icon: Wifi },
    "fiber-ready": { category: "Tech", label: "Fiber Ready", icon: Wifi },
    "high-speed-internet": { category: "Tech", label: "High Speed Internet", icon: Wifi },

    /* ---------------- COMFORT ------------------- */
    "air-conditioning": { category: "Comfort", label: "Air Conditioning", icon: Sun },
    "conference-room": { category: "Comfort", label: "Conference Room", icon: Building2 },
    "meeting-room": { category: "Comfort", label: "Meeting Room", icon: Building2 },
    "server-room": { category: "Comfort", label: "Server Room", icon: Building2 },

    /* ---------------- LAND CONNECTIVITY ------------------- */
    "main-road-access": { category: "Land Connectivity", label: "Main Road Access", icon: MapPin },
    "transportation-facility": { category: "Land Connectivity", label: "Transportation Facility", icon: Car },

    /* ---------------- LAND IRRIGATION ------------------- */
    "borewell-open-well": { category: "Land Irrigation", label: "Borewell / Open Well", icon: Droplets },
    "nearby-canal": { category: "Land Irrigation", label: "Nearby Canal", icon: Droplets },
    "nearby-river": { category: "Land Irrigation", label: "Nearby River", icon: Droplets },
    "nearby-lake": { category: "Land Irrigation", label: "Nearby Lake", icon: Droplets },
    "irrigation-pump-set": { category: "Land Irrigation", label: "Irrigation Pump Set", icon: Droplets },
    "rainwater-harvesting": { category: "Land Irrigation", label: "Rainwater Harvesting", icon: Droplets },
};


export const getCategoryWiseAmenities = (amenities: string[]) => {
    const grouped: Record<string, any[]> = {};

    amenities.forEach((a) => {
        const item = AmenityRegistry[a];

        if (!item) return; // ignore unknown amenities

        if (!grouped[item.category]) {
            grouped[item.category] = [];
        }

        grouped[item.category].push({
            icon: item.icon,
            label: item.label,
        });
    });

    return grouped;
};
