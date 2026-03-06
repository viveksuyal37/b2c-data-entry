'use client';

import propertyMain from "@/assets/fallback.jpg";
import { PropertyCategory } from "@/enums";
import { appendS3Base } from "@/lib/helpers/appendS3Base";
import { useGetCommercialPropertiesQuery } from "@/rtk/services/commercialService";
import { useGetLandPropertiesQuery } from "@/rtk/services/landService";
import { useGetResidentialPropertiesQuery } from "@/rtk/services/residentialService";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface SimilarPropertiesProps {
    title?: string;
    propertyTypes?: any; // Better: use enum directly
    visibleCount?: number;
    city?: string;
    currentPropertyId?: string;
}

interface PropertyUI {
    id: string;
    title: string;
    category: PropertyCategory;
    image: {
        src: string | null;
        width: number;
        height: number;
        blurDataURL?: string;
    };
    location: string;
    price: string;
}

export const SimilarProperties = ({
    title = "Similar Properties",
    propertyTypes = [
        PropertyCategory.RESIDENTIAL,
        PropertyCategory.COMMERCIAL,
        PropertyCategory.LAND,
    ],
    visibleCount = 4,
    city,
    currentPropertyId
}: SimilarPropertiesProps) => {
    const router = useRouter();
    const [currentIndex, setCurrentIndex] = useState(0);

    const pagination = { currentPage: 1, pageSize: 12 };

    const {
        data: residentialData,
        isLoading: residentialLoading,
        error: residentialError,
    } = useGetResidentialPropertiesQuery(
        { page: pagination.currentPage, limit: pagination.pageSize, cityId: city },
        { skip: !propertyTypes.includes(PropertyCategory.RESIDENTIAL) }
    );

    const {
        data: commercialData,
        isLoading: commercialLoading,
        error: commercialError,
    } = useGetCommercialPropertiesQuery(
        { page: pagination.currentPage, limit: pagination.pageSize, cityId: city },
        { skip: !propertyTypes.includes(PropertyCategory.COMMERCIAL) }
    );

    const {
        data: landData,
        isLoading: landLoading,
        error: landError,
    } = useGetLandPropertiesQuery(
        { page: pagination.currentPage, limit: pagination.pageSize, cityId: city },
        { skip: !propertyTypes.includes(PropertyCategory.LAND) }
    );

    // Map each property with its correct category
    const mapToUI = (property: any, category: PropertyCategory): PropertyUI => {
        const uiTitle =
            property.propertyTitle ||
            property.projectName ||
            `${property.propertySubType || property.landType || "Property"} in ${property.locality?.name || "Location"}`;

        const uiLocation = property.locality?.name || "Unknown Location";

        const uiImageSrc = property.images?.[0] || null;

        let price = property.expectedPrice || property.monthlyRent || property.price || "0";
        if (typeof price === "number") price = price.toLocaleString("en-IN");
        const uiPrice = `₹ ${price}`;

        return {
            id: property.id || property._id,
            title: uiTitle,
            category,
            location: uiLocation,
            price: uiPrice,
            image: {
                src: uiImageSrc,
                width: 400,
                height: 240,
                blurDataURL: property.images?.[0]?.blurDataURL,
            },
        };
    };

    const properties: PropertyUI[] = [
        ...(residentialData?.data || []).map((p) =>
            mapToUI(p, PropertyCategory.RESIDENTIAL)
        ),
        ...(commercialData?.data || []).map((p) =>
            mapToUI(p, PropertyCategory.COMMERCIAL)
        ),
        ...(landData?.data || []).map((p) => mapToUI(p, PropertyCategory.LAND)),
    ].filter((property) => property.id !== currentPropertyId);
    // Navigation handlers
    const handlePrev = () => {
        setCurrentIndex((prev) => Math.max(0, prev - 1));
    };

    const handleNext = () => {
        setCurrentIndex((prev) =>
            Math.min(properties.length - visibleCount, prev + 1)
        );
    };

    const handleView = (propertyId: string, category: PropertyCategory) => {
        const basePath = category.toLowerCase(); // RESIDENTIAL → residential
        router.push(`/properties/${basePath}/${propertyId}`);
    };

    const isLoading = residentialLoading || commercialLoading || landLoading;
    const hasError = residentialError || commercialError || landError;

    if (hasError) {
        return (
            <section className="py-8 border-t border-border">
                <p className="text-muted-foreground">Failed to load similar properties.</p>
            </section>
        );
    }

    if (isLoading || properties.length === 0) {
        return (
            <section className="py-8 border-t border-border">
                <div className="space-y-4">
                    <div className="h-8 w-64 bg-muted animate-pulse rounded"></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="bg-card rounded-xl overflow-hidden shadow-card">
                                <div className="h-40 bg-muted animate-pulse"></div>
                                <div className="p-4 space-y-3">
                                    <div className="h-5 w-3/4 bg-muted animate-pulse rounded"></div>
                                    <div className="h-4 w-1/2 bg-muted animate-pulse rounded"></div>
                                    <div className="h-6 w-32 bg-muted animate-pulse rounded"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    const visibleProperties = properties.slice(currentIndex, currentIndex + visibleCount);

    if (visibleProperties?.length === 0 || properties?.length === 0) {
        return null;
    }
    return (
        <section className="py-8 border-t border-border">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold font-display">{title}</h2>

                {properties.length > visibleCount && (
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handlePrev}
                            disabled={currentIndex === 0}
                            className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                            aria-label="Previous properties"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                            onClick={handleNext}
                            disabled={currentIndex >= properties.length - visibleCount}
                            className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                            aria-label="Next properties"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                )}
            </div>

            {/* Responsive Carousel Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleProperties.map((property) => (
                    <div
                        key={property.id}
                        onClick={() => handleView(property.id, property.category)}
                        className="bg-card rounded-xl overflow-hidden shadow-card hover:shadow-lg transition-all duration-300 cursor-pointer group"
                    >
                        <div className="relative h-48 overflow-hidden">
                            <Image
                                alt={property.title}
                                src={
                                    property.image.src
                                        ? appendS3Base(property.image.src)
                                        : propertyMain
                                }
                                fill
                                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                className="object-cover group-hover:scale-110 transition-transform duration-500"
                                placeholder={property.image.blurDataURL ? "blur" : "empty"}
                                blurDataURL={property.image.blurDataURL}
                            />
                        </div>

                        <div className="p-5">
                            <h3 className="font-semibold text-foreground line-clamp-2 mb-2">
                                {property.title}
                            </h3>
                            <p className="text-sm text-muted-foreground flex items-center gap-1 mb-3">
                                <MapPin className="w-4 h-4 text-primary" />
                                {property.location}
                            </p>
                            <div className="flex items-baseline gap-2">
                                <span className="text-xl font-bold text-primary">
                                    {property.price}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Optional: Show indicators */}
            {properties.length > visibleCount && (
                <div className="flex justify-center mt-6 gap-2">
                    {Array.from({ length: properties.length - visibleCount + 1 }).map((_, idx) => (
                        <button
                            key={idx}
                            onClick={() => setCurrentIndex(idx)}
                            className={`w-2 h-2 rounded-full transition-all ${idx === currentIndex
                                ? "bg-primary w-8"
                                : "bg-muted hover:bg-primary/50"
                                }`}
                            aria-label={`Go to slide ${idx + 1}`}
                        />
                    ))}
                </div>
            )}
        </section>
    );
};