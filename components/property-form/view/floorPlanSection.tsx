'use client'
import floorPlanImage from "@/assets/3dFloor.png";
import { ImageData } from "@/components/property-form/view/imageGallery";
import { cn } from "@/components/ui/utils";
import Image from "next/image";
import { useState } from "react";

interface FloorPlan {
    id: string;
    name: string;
    type: string;
    area: string;
    price: string;
    image: ImageData;
}

interface FloorPlansSectionProps {
    plans: FloorPlan[];
}

export const FloorPlansSection = ({ plans }: FloorPlansSectionProps) => {
    const [selectedPlan, setSelectedPlan] = useState(plans[0]);
    return (
        <section className="py-8 border-t border-border animate-fade-in">
            <h2 className="text-xl font-semibold font-display mb-6">FLOOR PLANS & UNITS</h2>

            {/* Plan Tabs */}
            <div className="flex gap-3 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                {plans.map((plan) => (
                    <button
                        key={plan.id}
                        onClick={() => setSelectedPlan(plan)}
                        className={cn(
                            "flex-shrink-0 px-4 py-3 rounded-xl border-2 transition-all",
                            selectedPlan.id === plan.id
                                ? "border-primary bg-primary/5"
                                : "border-border hover:border-primary/40"
                        )}
                    >
                        <p className="font-semibold text-foreground">{plan.name}</p>
                        <p className="text-xs text-muted-foreground">{plan.type}</p>
                    </button>
                ))}
            </div>

            {/* Selected Plan Details */}
            <div className="flex items-center gap-4 mb-4">
                <div className="text-sm">
                    <span className="text-muted-foreground">Price: </span>
                    <span className="font-semibold text-primary">{selectedPlan.price}</span>
                </div>
                <div className="text-sm">
                    <span className="text-muted-foreground">Area: </span>
                    <span className="font-semibold text-foreground">{selectedPlan.area}</span>
                </div>
            </div>

            {/* Floor Plan Image */}
            <div className="bg-muted/30 rounded-xl p-8 flex items-center justify-center">
                <Image
                    alt={selectedPlan?.name ?? "Floor Plan"}
                    src={floorPlanImage}
                    width={700}
                    height={700}
                    className="object-contain"
                />

            </div>
        </section>
    );
};


// Correct transformation based on your API data
export const transformToFloorPlans = (propertyData: any) => {
    const {
        id,
        bhk,
        bedrooms,
        carpetArea,
        saleableArea,
        builtupArea,
        expectedPrice,
        propertyTitle,
        propertySubType,
    } = propertyData;

    // Handle BHK/RK display properly
    let unitName = '';

    if (bhk) {
        // Convert "1-rk" to "1 RK" or "2-bhk" to "2 BHK"
        if (bhk.includes('-rk')) {
            const number = bhk.split('-')[0];
            unitName = `${number} RK`;
        } else if (bhk.includes('-bhk')) {
            const number = bhk.split('-')[0];
            unitName = `${number} BHK`;
        } else {
            unitName = bhk.toUpperCase();
        }
    } else if (bedrooms) {
        // Use bedrooms count if bhk is not provided
        unitName = `${bedrooms} BHK`;
    }

    // Handle property subtype
    let unitType = '';
    if (propertySubType) {
        // Convert "studio" to "Studio", "apartment" to "Apartment", etc.
        unitType = propertySubType.charAt(0).toUpperCase() + propertySubType.slice(1);
    }

    // Create the floor plan name
    const planName = `${unitName} ${unitType}`.trim();

    // Format the area - use the first available area measurement
    let areaDisplay = '';
    if (carpetArea) {
        areaDisplay = `${carpetArea} sq.ft (Carpet)`;
    } else if (builtupArea) {
        areaDisplay = `${builtupArea} sq.ft (Built-up)`;
    } else if (saleableArea) {
        areaDisplay = `${saleableArea} sq.ft (Saleable)`;
    }

    // Format the price
    let priceDisplay = 'Price on Request';
    if (expectedPrice && expectedPrice !== "0.00") {
        priceDisplay = `₹${expectedPrice} L`;
    }

    // Create the base floor plan
    const basePlan = {
        id: id,
        name: planName || propertyTitle || 'Property Unit',
        type: unitType || 'Standard',
        area: areaDisplay,
        price: priceDisplay,
        image: floorPlanImage, // Use your image import
        details: {
            bedrooms: bedrooms,
            bathrooms: propertyData.bathrooms || 0,
            balconies: propertyData.balconies || 0,
            carpetArea: carpetArea,
            builtupArea: builtupArea,
            saleableArea: saleableArea,
            facing: propertyData.facing
        }
    };

    return [basePlan];
};
