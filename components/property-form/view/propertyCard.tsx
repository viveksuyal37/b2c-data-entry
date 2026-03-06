import SamplePropertyPhoto from "@/assets/fallback.jpg";
import { BadgeVariant, PropertyBadge } from "@/components/property-form/view/propertyBadge";
import { Button } from "@/components/ui/button";
import { appendS3Base } from "@/lib/helpers/appendS3Base";
import { Building, CheckCircle, Edit, Eye, Home, LandPlot, Layers, MapPin, Maximize2, Share2, Star, Trash } from "lucide-react";
import Image from "next/image";

interface PropertyCardProps {
    properties: any;
    onView: () => void;
    onPreview: () => void;
    onEdit: () => void;
    onDelete: () => void;
}

const specIcons = {
    type: Home,
    floors: Layers,
    area: Maximize2,
    building: Building,
    land: LandPlot,
};
interface SpecItem {
    icon: keyof typeof specIcons;
    label: string;
    value: string | number;
}

export const PropertyCard = ({
    properties: p,
    onView,
    onPreview,
    onDelete,
    onEdit,
}: PropertyCardProps) => {
    // ────── Property Type Detection ──────
    const getPropertyType = () => {
        // Check for land properties first (they have landType field)
        if ('landType' in p) return 'land';

        // Check for commercial properties (they have propertySubType with commercial types)
        const commercialTypes = ['warehouse', 'retail', 'office', 'industrial', 'commercial-building', 'co-working', 'shop', 'showroom'];
        if (p.propertySubType && commercialTypes.includes(p.propertySubType)) {
            return 'commercial';
        }

        // Default to residential
        return 'residential';
    };

    const propertyType = getPropertyType();
    const isLand = propertyType === 'land';
    const isCommercial = propertyType === 'commercial';
    const isResidential = propertyType === 'residential';

    // ────── Safe Helpers ──────
    const formatPrice = () => {
        if (!p) return "Price on Request";

        // For land properties
        if (isLand) {
            if (p.listingType === "sale" && p.expectedPrice && parseFloat(p.expectedPrice) > 0) {
                const num = parseFloat(p.expectedPrice);
                if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
                if (num >= 100000) return `₹${(num / 100000).toFixed(2)} Lakh`;
                return `₹${num.toLocaleString("en-IN")}`;
            }
            if (p.listingType === "rent" && p.monthlyRent && parseFloat(p.monthlyRent) > 0) {
                return `₹${parseFloat(p.monthlyRent).toLocaleString("en-IN")}/month`;
            }
        }

        // For commercial properties
        if (isCommercial) {
            if (p.listingType === "sale" && p.expectedPrice && parseFloat(p.expectedPrice) > 0) {
                const num = parseFloat(p.expectedPrice);
                if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
                if (num >= 100000) return `₹${(num / 100000).toFixed(2)} Lakh`;
                return `₹${num.toLocaleString("en-IN")}`;
            }
            if (p.listingType === "rent" && p.monthlyRent && parseFloat(p.monthlyRent) > 0) {
                return `₹${parseFloat(p.monthlyRent).toLocaleString("en-IN")}/month`;
            }
        }

        // For residential properties
        if (p.listingType === "sale" && p.expectedPrice && parseFloat(p.expectedPrice) > 0) {
            const num = parseFloat(p.expectedPrice);
            if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
            if (num >= 100000) return `₹${(num / 100000).toFixed(2)} Lakh`;
            return `₹${num.toLocaleString("en-IN")}`;
        }
        if (p.listingType === "rent" && p.monthlyRent && parseFloat(p.monthlyRent) > 0) {
            return `₹${parseFloat(p.monthlyRent).toLocaleString("en-IN")}/month`;
        }
        return "Price on Request";
    };

    const getTitle = () => {
        if (isLand) {
            return p.propertyTitle || "Land Plot";
        }
        return p.propertyTitle || p.project?.projectName || p.projectName || "Untitled Property";
    };

    const getLocation = () => `${p?.locality?.name}, ${p.city?.name || "Unknown City"}`;
    const getAgentName = () => p.creator?.name || p.ownerName || "Agent";

    const getImageSrc = () => {
        if (!p.images || p.images.length === 0) {
            // Return different placeholder based on property type
            // if (isLand) return SamplePropertyPhoto;
            // if (isCommercial) return SampleCommercialPropertyPhoto;
            return SamplePropertyPhoto;
        }
        const firstImage = p.images[0];
        // If image is full URL (http/https) → use directly
        if (firstImage.startsWith("http")) return firstImage;
        // Else append S3 base
        return appendS3Base(firstImage);
    };

    const getReadyIn = () => {
        // For land properties
        if (isLand) {
            if (p.possessionStatus === "under-construction") return "Under Construction";
            if (p.possessionStatus === "ready-to-move") return "Ready";
            return undefined;
        }

        // For other properties
        if (p.possessionStatus === "under-construction" && p.project?.possessionDate) {
            return new Date(p.project.possessionDate).toLocaleDateString("en-IN", { month: "short", year: "numeric" });
        }
        if (p.possessionStatus === "ready-to-move") return "Ready to Move";
        return undefined;
    };

    const getBadges = () => {
        const badges: string[] = [];

        // Common badges
        if (p.postedBy === "owner") badges.push("owner");
        if (p.isPreRentedOrLeased === "yes") badges.push("pre-leased");
        if (p.possessionStatus === "ready-to-move") badges.push("ready-to-move");

        // Residential specific
        if (isResidential && p.furnishingStatus === "fully-furnished") {
            badges.push("fully-furnished");
        }

        // Commercial specific
        if (isCommercial && p.brokerageOption === "Zero brokerage") {
            badges.push("zero-brokerage");
        }

        // Land specific
        if (isLand) {
            if (p.approvedBy === "not-approved") badges.push("not-approved");
            if (p.waterConnection === "yes") badges.push("water-connection");
            if (p.electricityConnection === "yes") badges.push("electricity");
        }

        return badges;
    };

    const getSpecs = () => {
        if (isLand) {
            return [
                p.landType && {
                    icon: "land" as const,
                    label: "Land Type",
                    value: p.landType.charAt(0).toUpperCase() + p.landType.slice(1)
                },
                p.area && {
                    icon: "area" as const,
                    label: "Area",
                    value: `${p.area} ${p.areaUnit?.replace('-', ' ') || 'sq.ft'}`
                },
                p.facing && {
                    icon: "type" as const,
                    label: "Facing",
                    value: p.facing.charAt(0).toUpperCase() + p.facing.slice(1)
                },
            ].filter(Boolean);
        }

        if (isCommercial) {
            return [
                p.propertySubType && {
                    icon: "building" as const,
                    label: "Type",
                    value: p.propertySubType.replace(/-/g, ' ').toUpperCase()
                },
                p.carpetArea && {
                    icon: "area" as const,
                    label: "Carpet Area",
                    value: `${p.carpetArea} ${p.carpetAreaUnit?.replace('-', ' ') || 'sq.ft'}`
                },
                p.totalFloors && {
                    icon: "floors" as const,
                    label: "Floor",
                    value: `${p.yourFloor || "?"}/${p.totalFloors}`
                },
            ].filter(Boolean);
        }

        // Residential
        return [
            p.bhk && {
                icon: "type" as const,
                label: "Configuration",
                value: p.bhk.replace(/-/g, " ").toUpperCase()
            },
            p.carpetArea && {
                icon: "area" as const,
                label: "Carpet Area",
                value: `${p.carpetArea} sq.ft`
            },
            p.totalFloors && {
                icon: "floors" as const,
                label: "Floor",
                value: `${p.floorNo || "?"}/${p.totalFloors}`
            },
        ].filter(Boolean);
    };

    const specs = getSpecs() as SpecItem[];

    const formatBadgeLabel = (badge: string) => {
        const labels: Record<string, string> = {
            "owner": "Owner",
            "fully-furnished": "Fully Furnished",
            "pre-leased": "Pre-Leased",
            "ready-to-move": "Ready to Move",
            "zero-brokerage": "Zero Brokerage",
            "not-approved": "Not Approved",
            "water-connection": "Water Connection",
            "electricity": "Electricity",
        };
        return labels[badge] || badge.replace(/-/g, " ");
    };

    const getPropertyTypeVariant = () => {
        if (isLand) return "land";
        if (isCommercial) return "commercial";
        return "residential";
    };

    const getPropertyTypeLabel = () => {
        if (isLand) return "Land";
        if (isCommercial) return "Commercial";
        return "Residential";
    };

    // ────── Render (100% same UI) ──────
    return (
        <div className="bg-card rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl border border-border/50" style={{ boxShadow: '0 2px 20px rgba(0,0,0,0.06)' }}>
            <div className="flex flex-col md:flex-row">
                {/* Agent Sidebar */}
                <div className="hidden md:flex flex-col items-center py-5 px-3 bg-gradient-to-b from-secondary/60 via-secondary/30 to-background/50 border-r border-border/50 min-w-[72px]">
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary mb-1.5 shadow-sm bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                        {getAgentName().split(' ').map((n: any) => n[0]).join('')}
                    </div>
                    <p className="text-[10px] font-medium text-foreground text-center leading-tight mb-5 max-w-[64px]">{getAgentName()}</p>

                    <div className="flex flex-col gap-2.5 mt-auto">
                        <button onClick={onPreview} className="w-8 h-8 rounded-full bg-background border border-border/80 flex items-center justify-center hover:bg-primary/5 hover:border-primary/30 transition-all duration-200 shadow-sm">
                            <MapPin className="w-3.5 h-3.5 text-primary" />
                        </button>
                        <button className="w-8 h-8 rounded-full bg-background border border-border/80 flex items-center justify-center hover:bg-muted transition-all duration-200 shadow-sm">
                            <Share2 className="w-3.5 h-3.5 text-muted-foreground" />
                        </button>
                        <button className="w-8 h-8 rounded-full bg-background border border-border/80 flex items-center justify-center hover:bg-muted transition-all duration-200 shadow-sm">
                            <svg className="w-3.5 h-3.5 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polygon points="23 7 16 12 23 17 23 7" />
                                <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                            </svg>
                        </button>
                        <button className="w-8 h-8 rounded-full bg-background border border-border/80 flex items-center justify-center hover:bg-muted transition-all duration-200 shadow-sm">
                            <svg className="w-3.5 h-3.5 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                <circle cx="8.5" cy="8.5" r="1.5" />
                                <polyline points="21 15 16 10 5 21" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Image Section */}
                <div className="relative md:w-[280px] xl:w-[320px] h-52 md:h-auto">
                    <Image
                        alt={getTitle()}
                        className="w-full h-full object-cover"
                        src={getImageSrc()}
                        width={800}
                        height={600}
                        placeholder="blur"
                        blurDataURL="/placeholder-blur.jpg"
                    />

                    <div className="md:hidden absolute top-3 left-3 flex items-center gap-2 bg-white/95 backdrop-blur-sm rounded-full px-2 py-1 shadow-sm">
                        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold text-[8px]">
                            {getAgentName().split(' ').map((n: any) => n[0]).join('')}
                        </div>
                        <span className="text-[10px] font-medium text-foreground pr-1">{getAgentName()}</span>
                    </div>
                </div>

                {/* Content Section */}
                <div className="flex-1 p-4 md:p-5 flex flex-col relative">
                    {/* Top Row */}
                    <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                            {p.listingType === "rent" && (
                                <PropertyBadge variant="featured" icon={<Star className="w-3 h-3 fill-current" />}>
                                    For Rent
                                </PropertyBadge>
                            )}
                            <PropertyBadge variant={getPropertyTypeVariant() as BadgeVariant}>
                                <span className="flex items-center gap-1">
                                    <span className={`w-1.5 h-1.5 rounded-full ${isResidential ? "bg-primary" :
                                        isCommercial ? "bg-orange-500" :
                                            "bg-green-500"
                                        }`}></span>
                                    {getPropertyTypeLabel()}
                                </span>
                            </PropertyBadge>
                            {getBadges().map(badge => (
                                <PropertyBadge
                                    key={badge}
                                    variant={
                                        badge === "pre-leased" ? "preleased" :
                                            badge === "zero-brokerage" ? "featured" :
                                                badge === "not-approved" ? "warning" :
                                                    "default"
                                    }
                                >
                                    {formatBadgeLabel(badge)}
                                </PropertyBadge>
                            ))}
                        </div>

                        <div className="text-right flex-shrink-0">
                            {getReadyIn() && (
                                <div className="flex items-center gap-1.5 text-muted-foreground">
                                    <span className="text-[10px] uppercase tracking-wide">Ready in</span>
                                    <span className="flex items-center gap-1 text-xs font-semibold text-foreground">
                                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                                            <polyline points="9 22 9 12 15 12 15 22" />
                                        </svg>
                                        {getReadyIn()}
                                    </span>
                                </div>
                            )}
                            {p.facing && (
                                <p className="text-[11px] text-muted-foreground mt-1">
                                    {p.facing.charAt(0).toUpperCase() + p.facing.slice(1)} Facing
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Title & Location */}
                    <div className="mb-4">
                        <h3 className="text-lg font-semibold text-foreground flex items-center gap-2 leading-tight">
                            {getTitle()}
                            {(p.occupancyCertificate === "yes" || p.postedBy === "owner") && (
                                <CheckCircle className="w-[18px] h-[18px] text-primary fill-primary/20 flex-shrink-0" />
                            )}
                        </h3>
                        <div className="text-sm text-gray-500 truncate">
                            {p?.description?.substring(0, 50)}...
                        </div>
                        <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                            <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                            {getLocation()}
                        </p>
                    </div>

                    {/* Specs */}
                    {specs.length > 0 && (
                        <div className="space-y-1 mb-4">
                            {specs.map((spec, i) => {
                                const Icon = specIcons[spec!.icon];
                                return (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className="flex items-center gap-2 text-muted-foreground min-w-[120px]">
                                            <Icon className="w-4 h-4" />
                                            <span className="text-sm">{spec!.label}</span>
                                        </div>
                                        <span className="text-sm font-medium text-foreground">{spec!.value}</span>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Price */}
                    <div className="absolute bottom-16 right-4 md:static md:mb-4 text-right">
                        {p.isPriceNegotiable === "yes" && (
                            <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium block">Negotiable</span>
                        )}
                        <p className="text-xl font-bold text-primary flex items-center gap-1 justify-end">
                            {formatPrice()}
                            <button className="w-4 h-4 rounded-full bg-muted flex items-center justify-center ml-1">
                                <span className="text-[10px] text-muted-foreground">i</span>
                            </button>
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3 pt-3 border-t border-border/60 mt-auto">
                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onPreview?.();
                                    }}
                                    className="p-2 rounded-full bg-neutral-100 hover:bg-neutral-200 cursor-pointer"
                                >
                                    <Eye size={18} />
                                </button>

                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onEdit?.();
                                    }}
                                    className="p-2 rounded-full bg-neutral-100 hover:bg-neutral-200 cursor-pointer"
                                >
                                    <Edit size={18} />
                                </button>

                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete?.();
                                    }}
                                    className="p-2 rounded-full bg-neutral-100 hover:bg-neutral-200 text-red-600 cursor-pointer"
                                >
                                    <Trash size={18} />
                                </button>
                            </div>

                        </div>

                        <button className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-all duration-200 shadow-sm ml-auto">
                            <svg className="w-5 h-5 text-primary" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                            </svg>
                        </button>

                        <Button onClick={onView} className="btn-primary rounded-full px-5 h-10 font-semibold text-sm uppercase tracking-wide">
                            View Details
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};