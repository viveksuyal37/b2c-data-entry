import { formatDate } from "@/components/common/Additional";
import { AboutProject } from "@/components/property-form/view/aboutProject";
import { ActionButtons } from "@/components/property-form/view/actionButton";
import { ContactForm } from "@/components/property-form/view/contactForm";
import { FAQSection } from "@/components/property-form/view/faqSection";
import { FloorPlansSection, transformToFloorPlans } from "@/components/property-form/view/floorPlanSection";
import { ImageGallery } from "@/components/property-form/view/imageGallery";
import { PhotosVideosSection } from "@/components/property-form/view/photoVedioSection";
import { PropertyBadge } from "@/components/property-form/view/propertyBadge";
import { PropertySpecs } from "@/components/property-form/view/propertySpecs";
import { SimilarProperties } from "@/components/property-form/view/similarProperties";
import { UtilitiesSection } from "@/components/property-form/view/utilitiesSection";
import { PropertyCategory } from "@/enums";
import { getCategoryWiseAmenities } from "@/utilis/amenties";
import { Building, Calendar, Check, MapPin, Star } from "lucide-react";

const formatAmenityName = (amenity: string): string => {
    return amenity
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
};

const formatPropertyType = (subType: string): string => {
    return subType
        ?.split('-')
        ?.map(word => word.charAt(0).toUpperCase() + word.slice(1))
        ?.join(' ') || 'Property';
};


interface PropertyViewProps {
    propertyData: any;
    propertyType: string
}

const PropertyView = ({ propertyData, propertyType }: PropertyViewProps) => {
    // Get property type
    const isCommercial = propertyType === PropertyCategory.COMMERCIAL;
    const isLand = propertyType === PropertyCategory.LAND;
    const isResidential = propertyType === PropertyCategory.RESIDENTIAL;
    // Badges based on property type
    const badges = [
        { type: "featured" as const, label: "Featured", icon: <Star className="w-3 h-3" /> },
        {
            type: isLand ? "land" as const :
                isCommercial ? "commercial" as const : "land" as const,
            label: isLand ? "LAND" :
                isCommercial ? (propertyData?.propertySubType ? formatPropertyType(propertyData.propertySubType).toUpperCase() : "COMMERCIAL") :
                    (propertyData?.propertySubType ? formatPropertyType(propertyData.propertySubType).toUpperCase() : "RESIDENTIAL")
        },
    ];

    // Status badges
    const statusBadges = [
        {
            type: "rera" as const,
            label: propertyData?.occupancyCertificate === "yes" ? "Occupancy Certificate" :
                propertyData?.approvedBy === "approved" ? "Approved" :
                    "Under Construction",
            icon: <Check className="w-3 h-3" />
        },
        {
            type: "ready" as const,
            label: propertyData?.possessionStatus === "ready-to-move" ? "Ready to move" :
                propertyData?.possessionStatus ?
                    propertyData.possessionStatus.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') :
                    "Available",
            icon: <Building className="w-3 h-3" />
        },
    ];

    // Property specs based on type
    const getSpecs = () => {
        if (isLand) {
            return [
                { label: "Area", value: `${propertyData?.area || "0"} ${propertyData?.areaUnit || "sq-ft"}` },
                { label: "Length", value: `${propertyData?.length || "0"} ${propertyData?.lengthUnit || "feet"}` },
                { label: "Breadth", value: `${propertyData?.breadth || "0"} ${propertyData?.breadthUnit || "feet"}` },
                { label: "Road Width", value: `${propertyData?.roadWidth || "0"} ft` },
                { label: "Facing", value: propertyData?.facing ? propertyData.facing.toUpperCase() : "N/A" },
                { label: "Plot Number", value: propertyData?.landPlotNumber || "N/A" },
                { label: "Boundary Wall", value: propertyData?.boundaryWall === "yes" ? "Yes" : "No" },
                { label: "Water Connection", value: propertyData?.waterConnection === "yes" ? "Yes" : "No" },
                { label: "Electricity", value: propertyData?.electricityConnection === "yes" ? "Yes" : "No" },
                { label: "Approved By", value: propertyData?.approvedBy ? formatPropertyType(propertyData.approvedBy) : "N/A" },
            ].filter(spec => spec.value !== "0" && spec.value !== "N/A");
        }

        if (isCommercial) {
            return [
                { label: "Property Type", value: propertyData?.propertySubType ? formatPropertyType(propertyData.propertySubType) : "Commercial" },
                { label: "Zone", value: propertyData?.zone || "N/A" },
                { label: "Location Hub", value: propertyData?.locationHub || "N/A" },
                { label: "Sellable Area", value: `${propertyData?.sellableArea || "0"} ${propertyData?.sellableAreaUnit || "sq-ft"}` },
                { label: "Carpet Area", value: `${propertyData?.carpetArea || "0"} ${propertyData?.carpetAreaUnit || "sq-ft"}` },
                { label: "Total Floors", value: propertyData?.totalFloors?.toString() || "N/A" },
                { label: "Your Floor", value: propertyData?.yourFloor?.toString() || "N/A" },
                { label: "Conference Rooms", value: propertyData?.conferenceRooms?.toString() || "0" },
                { label: "Number of Seats", value: propertyData?.numberOfSeats?.toString() || "0" },
                { label: "Number of Cabins", value: propertyData?.numberOfCabins?.toString() || "0" },
                { label: "Meeting Rooms", value: propertyData?.numberOfMeetingRooms?.toString() || "0" },
                { label: "Available From", value: propertyData?.availableFrom ? formatDate(propertyData.availableFrom) : "Immediate" },
            ].filter(spec => spec.value !== "0" && spec.value !== "N/A");
        }

        // Residential specs
        return [
            { label: "Carpet Area", value: `${propertyData?.carpetArea || "0"} SQ. FT.` },
            { label: "Built-up Area", value: `${propertyData?.builtupArea || "0"} SQ. FT.` },
            { label: "Saleable Area", value: `${propertyData?.saleableArea || "0"} SQ. FT.` },
            { label: "BHK", value: propertyData?.bhk ? propertyData.bhk.replace('-bhk', ' BHK').toUpperCase() : "N/A" },
            { label: "Bedrooms", value: propertyData?.bedrooms?.toString() || "0" },
            { label: "Bathrooms", value: propertyData?.bathrooms?.toString() || "0" },
            { label: "Balconies", value: propertyData?.balconies?.toString() || "0" },
            { label: "Total Floors", value: propertyData?.totalFloors?.toString() || "0" },
            { label: "Floor No", value: propertyData?.floorNo || "N/A" },
            { label: "Facing", value: propertyData?.facing ? propertyData.facing.toUpperCase() : "N/A" },
        ].filter(spec => spec.value !== "0" && spec.value !== "N/A");
    };

    // Prepare images
    const propertyImages = [
        ...(propertyData?.images?.slice(0, 7) || []).map((img: string) => img)
    ];

    // Prepare agent data
    const agent = {
        name: propertyData?.creator?.name || propertyData?.ownerName || "Property Owner",
        location: propertyData?.locality?.name || propertyData?.city?.name || "Location",
        isBroker: propertyData?.postedBy === "broker",
    };

    const media =
        propertyData?.images?.map((url: string, index: number) => {
            const half = Math.floor((propertyData.images?.length || 0) / 2);
            const category = index < half ? "Project View" : "Gallery";

            return {
                type: "image" as const,
                url,
                category,
            };
        }) || [];
    // Developer/Project data
    const developerData = {
        name: propertyData?.projectName || propertyData?.propertyTitle || "Property",
        location: `${propertyData?.locality?.name}, ${propertyData?.city?.name}` || "Location",
        isVerified: true,
    };

    // Utilities/Amenities
    const categoryAmenities = getCategoryWiseAmenities(propertyData.amenities || []);

    // Get price display
    const getPriceDisplay = () => {
        if (propertyData?.listingType === 'rent') {
            return propertyData?.monthlyRent ? `₹${propertyData.monthlyRent}/month` : "Contact for rent";
        }

        return propertyData?.expectedPrice ? `₹${propertyData.expectedPrice} Lacs` : "Contact for price";
    };

    // Get price details
    const getPriceDetails = () => {
        const details = [];

        if (propertyData?.bookingAmount && propertyData.bookingAmount !== "0.00") {
            details.push(`Booking: ₹${propertyData.bookingAmount} Lacs`);
        }

        if (propertyData?.securityAmount && propertyData.securityAmount !== "0.00") {
            details.push(`Security: ₹${propertyData.securityAmount}`);
        }

        if (propertyData?.maintenanceCharge && propertyData.maintenanceCharge !== "0.00") {
            details.push(`Maintenance: ₹${propertyData.maintenanceCharge}/${propertyData.maintenanceFrequency}`);
        }

        if (propertyData?.brokerage && propertyData.brokerage !== "0.00") {
            details.push(`Brokerage: ${propertyData.brokerage}%`);
        }

        return details;
    };

    function getPropertyTypeLabel() {
        if (isLand) return "LAND";
        if (isCommercial) return propertyData?.propertySubType ? formatPropertyType(propertyData.propertySubType).toUpperCase() : "COMMERCIAL";
        return "RESIDENTIAL";
    }


    // Sample data for sections without API data
    const getProjectStats = () => {
        const stats = [];

        if (propertyData?.yearBuilt) {
            stats.push({ label: "Year Built", value: propertyData.yearBuilt });
        }

        if (propertyData?.ageOfProperty) {
            stats.push({ label: "Age of Property", value: propertyData.ageOfProperty });
        }

        if (propertyData?.ageOfOwnership) {
            stats.push({ label: "Ownership Age", value: `${propertyData.ageOfOwnership} years` });
        }

        if (propertyData?.totalFloors) {
            stats.push({ label: "Total Floors", value: propertyData.totalFloors });
        }

        return stats.length > 0 ? stats : [
            { label: "Property Type", value: getPropertyTypeLabel() },
            { label: "Status", value: propertyData?.possessionStatus || "Available" },
            { label: "Ownership", value: propertyData?.ownershipType || "Freehold" },
        ];
    };

    const floorPlans = transformToFloorPlans(propertyData);

    const getFAQs = () => {
        const faqs = [
            {
                question: "How can I schedule a property visit?",
                answer: "You can schedule a visit by filling out the contact form on this page. Our agent will contact you within 24 hours to arrange a convenient time for viewing."
            },
            {
                question: "What documents are required for booking?",
                answer: "Typically required documents include identity proof, address proof, and advance payment. For specific requirements, please contact the agent directly."
            }
        ];

        if (propertyData?.listingType === 'rent') {
            faqs.push({
                question: "What is the security deposit?",
                answer: `Security deposit is ₹${propertyData.securityAmount || 'to be discussed'}. It is refundable at the end of the lease term subject to property condition.`
            });
        }

        if (isCommercial) {
            faqs.push({
                question: "Is this property suitable for my business?",
                answer: "This property is located in a business zone and suitable for offices, retail, or warehousing. Contact the agent to discuss specific business requirements."
            });
        }

        if (isLand) {
            faqs.push({
                question: "Is the land approved for construction?",
                answer: `This land is ${propertyData?.approvedBy === 'approved' ? 'approved' : 'pending approval'} for construction. Please verify with local authorities for specific building regulations.`
            });
        }

        return faqs;
    };

    return (
        <div className="min-h-screen bg-background w-full">
            <div className="w-full px-4 py-6">
                {/* Header Section */}
                <div className="mb-6">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                        {badges.map((badge, index) => (
                            <PropertyBadge key={index} variant={badge.type} icon={badge.icon}>
                                {badge.label}
                            </PropertyBadge>
                        ))}
                        <div className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="w-4 h-4" />
                            <span>AVAILABLE FROM</span>
                            <span className="font-semibold text-foreground">
                                {(() => {
                                    if (isCommercial && propertyData?.availableFrom) {
                                        return formatDate(propertyData.availableFrom);
                                    }
                                    if (propertyData?.possessionStatus === "ready-to-move") {
                                        return "Ready to Move";
                                    }
                                    if (propertyData?.possessionStatus === "under-construction") {
                                        return "Under Construction";
                                    }
                                    if (propertyData?.yearBuilt) {
                                        return `Built in ${propertyData.yearBuilt}`;
                                    }
                                    if (propertyData?.ageOfProperty && !isNaN(Number(propertyData.ageOfProperty))) {
                                        return `${propertyData.ageOfProperty} Years Old`;
                                    }
                                    return "Immediate Possession";
                                })()}
                            </span>
                        </div>
                    </div>

                    <h1 className="text-2xl md:text-3xl font-bold font-display text-foreground mb-2">
                        {propertyData?.propertyTitle || "PROPERTY TITLE"}
                    </h1>

                    <div className="flex flex-wrap items-center gap-4">
                        <p className="text-muted-foreground flex items-center gap-1">
                            <MapPin className="w-4 h-4 text-primary" />
                            {propertyData?.locality?.name ? `${propertyData.locality?.name}, ${propertyData.city?.name}` : "Location not specified"}
                            {propertyData?.nearbyLandmark && ` (Near ${propertyData.nearbyLandmark})`}
                        </p>
                        <div className="flex items-center gap-2">
                            {statusBadges.map((badge, index) => (
                                <PropertyBadge key={index} variant={badge.type} icon={badge.icon}>
                                    {badge.label}
                                </PropertyBadge>
                            ))}
                        </div>
                    </div>

                    {/* Price Section */}
                    <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                            <div>
                                <span className="text-sm text-muted-foreground">
                                    {propertyData?.listingType === 'rent' ? 'Monthly Rent' : 'Expected Price'}
                                </span>
                                <h2 className="text-2xl font-bold text-primary">
                                    {getPriceDisplay()}
                                </h2>
                            </div>
                            {propertyData?.isPriceNegotiable === "yes" && (
                                <PropertyBadge variant="default" icon={<Check className="w-3 h-3" />}>
                                    Price Negotiable
                                </PropertyBadge>
                            )}
                        </div>

                        {/* Additional price details */}
                        {getPriceDetails().length > 0 && (
                            <div className="flex flex-wrap gap-3 mt-2 text-sm text-muted-foreground">
                                {getPriceDetails().map((detail, index) => (
                                    <span key={index} className="px-2 py-1 bg-background rounded">
                                        {detail}
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* Price includes */}
                        {propertyData?.priceIncludes && propertyData.priceIncludes.length > 0 && (
                            <div className="mt-2">
                                <span className="text-sm font-medium">Price Includes: </span>
                                <span className="text-sm text-muted-foreground">
                                    {propertyData.priceIncludes.map((item: string) => formatAmenityName(item)).join(', ')}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex flex-col md:flex-row gap-6 w-full">
                    {/* Left Section - Gallery & Details */}
                    <div className="flex flex-col w-fit">
                        {/* Image Gallery with Action Buttons */}
                        <div className="relative">
                            <div className="absolute top-4 right-4 z-10">
                                <ActionButtons isFavorite />
                            </div>
                            <ImageGallery
                                images={propertyImages}
                                moreCount={propertyData?.images?.length || 12}
                            />
                        </div>

                        {/* Property Specs */}
                        <PropertySpecs specs={getSpecs()} />

                        {/* Photos & Videos Section */}
                        <PhotosVideosSection
                            media={media}
                            categories={["Project View", "Gallery"]}
                        />

                        {/* About Project */}
                        <AboutProject
                            developer={developerData}
                            stats={getProjectStats()}
                            description={propertyData?.description}
                        />

                        {/* Floor Plans (only for residential) */}
                        {isResidential && <FloorPlansSection plans={floorPlans} />}

                        {/* Utilities/Amenities */}
                        {Object.entries(categoryAmenities).map(([category, items]) => (
                            <section key={category} className="mb-8">
                                <h2 className="text-xl font-semibold font-display mb-6">{category} UTILITIES</h2>
                                <UtilitiesSection utilities={items} />
                            </section>
                        ))}


                        {/* Similar Properties */}
                        <SimilarProperties propertyTypes={[propertyType]} city={propertyData?.cityId} currentPropertyId={propertyData?.id} />

                        {/* FAQ Section */}
                        <FAQSection faqs={getFAQs()} />
                    </div>

                    {/* Right Section - Contact Form */}
                    <div className="lg:w-[380px] flex-shrink-0">
                        <div className="sticky -top-10">
                            <ContactForm
                                agent={agent}
                                defaultName="Nishant Agarwal"
                                defaultEmail="nishant009@gmail.com"
                                defaultPhone="7890 123 123"
                                defaultCity={propertyData?.city?.name || "Location"}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PropertyView;