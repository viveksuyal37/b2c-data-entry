'use client'
import floorPlanImage from "@/assets/3dFloor.png";
import { cn } from "@/components/ui/utils";
import Image from "next/image";
import { useState } from "react";

interface FloorPlan {
    id: string;
    name: string;
    type: string;
    area: string;
    price: string;
}

interface FloorPlansSectionProps {
    plans: FloorPlan[];
}

export const ProjectFloorPlansSection = ({ plans }: FloorPlansSectionProps) => {
    const [selectedPlan, setSelectedPlan] = useState(plans[0]);
    console.log('selectedPlan', selectedPlan)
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
