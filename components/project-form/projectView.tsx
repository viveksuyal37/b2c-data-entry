'use client'
import { ProjectFloorPlansSection } from "@/components/project-form/projectFloorPlanSection";
import ProjectImageGallery from "@/components/project-form/projectImageGallery";
import { ProjectPhotosVideosSection } from "@/components/project-form/projectPhotoVedioSection";
import { SimilarProjects } from "@/components/project-form/similarProjects";
import { AboutProject } from "@/components/property-form/view/aboutProject";
import { ActionButtons } from "@/components/property-form/view/actionButton";
import { ContactForm } from "@/components/property-form/view/contactForm";
import { FAQSection } from "@/components/property-form/view/faqSection";
import { BadgeVariant, PropertyBadge } from "@/components/property-form/view/propertyBadge";
import { Amenity } from "@/enums";
import { appendS3Base } from "@/lib/helpers/appendS3Base";
import { ProjectInfo, UnitConfigs } from "@/rtk/services/projectService";
import { Baby, Building, Building2, Calendar, Camera, Car, Check, DoorOpen, Droplets, Dumbbell, Flower2, Gamepad2, LucideIcon, MapPin, Mountain, PartyPopper, Shield, Star, Sun, Trees, Users, Zap } from "lucide-react";

const ProjectView = ({ project }: { project?: ProjectInfo }) => {
    if (!project) return null;

    const badges = [
        { type: "featured" as const, label: "Featured", icon: <Star className="w-3 h-3" /> },
        { type: project.projectType === "residential" ? "residential" : project.projectType === "commercial" ? "commercial" : "land" as const, label: project.projectType.toUpperCase() },
    ];

    const statusBadges = [
        { type: "rera" as const, label: "RERA Approved", icon: <Check className="w-3 h-3" /> },
        ...(project.projectStatus === "ready-to-move" || project.projectStatus === "completed"
            ? [{ type: "ready" as const, label: "Ready to Move", icon: <Building className="w-3 h-3" /> }]
            : project.projectStatus === "ongoing"
                ? [{ type: "under-construction" as const, label: "Under Construction", icon: <Building className="w-3 h-3" /> }]
                : []),
    ];

    const galleryImages = [
        ...(project.coverImage ? [appendS3Base(project.coverImage)] : []),
        ...(project.galleryImages?.map(img => appendS3Base(img)) || []),
    ];

    const specs = [
        { label: "Total Area", value: `${project.totalArea} Acres` },
        { label: "Total Units", value: project.totalUnits },
        { label: "Total Towers", value: project.totalTowers },
        { label: "Floors per Tower", value: project.floorsPerTower },
        { label: "Open Space", value: `${project.openSpace}%` },
        { label: "Parking Spaces", value: project.parkingSpaces },
    ];

    const floorPlans = Object.entries(project.unitConfigs || {})
        .filter(([_, config]) => config.enabled)
        .map(([type, config]) => ({
            id: type,
            name: `${type.toUpperCase().replace("BHK", " BHK")}`,
            type: type === "penthouse" ? "Penthouse" : `${type.toUpperCase()}`,
            area: `${config.size} sq.ft`,
            price: config.priceRangeFrom === config.priceRangeTo
                ? `₹${config.priceRangeFrom} L`
                : `₹${config.priceRangeFrom} - ₹${config.priceRangeTo} L`,
        }));

    const amenityIconMap: Record<Amenity, { icon: LucideIcon; label: string }> = {
        [Amenity.SWIMMING_POOL]: {
            icon: Droplets,
            label: "Swimming Pool",
        },
        [Amenity.GYM_FITNESS_CENTER]: {
            icon: Dumbbell,
            label: "Gym & Fitness Center",
        },
        [Amenity.CLUB_HOUSE]: {
            icon: Building2,
            label: "Club House",
        },
        [Amenity.LANDSCAPED_GARDENS]: {
            icon: Trees,
            label: "Landscaped Gardens",
        },
        [Amenity.KIDS_PLAY_AREA]: {
            icon: Baby,
            label: "Kids Play Area",
        },
        [Amenity.SECURITY_24X7]: {
            icon: Shield,
            label: "24x7 Security",
        },
        [Amenity.CCTV_SURVEILLANCE]: {
            icon: Camera,
            label: "CCTV Surveillance",
        },
        [Amenity.POWER_BACKUP]: {
            icon: Zap,
            label: "Power Backup",
        },
        [Amenity.ELEVATORS]: {
            icon: DoorOpen,
            label: "Elevators",
        },
        [Amenity.INTERCOM_FACILITY]: {
            icon: Users,
            label: "Intercom Facility",
        },
        [Amenity.VISITOR_PARKING]: {
            icon: Car,
            label: "Visitor Parking",
        },
        [Amenity.RAINWATER_HARVESTING]: {
            icon: Droplets,
            label: "Rainwater Harvesting",
        },
        [Amenity.SOLAR_PANELS]: {
            icon: Sun,
            label: "Solar Panels",
        },
        [Amenity.JOGGING_TRACK]: {
            icon: Mountain,
            label: "Jogging Track",
        },
        [Amenity.INDOOR_GAMES_ROOM]: {
            icon: Gamepad2,
            label: "Indoor Games Room",
        },
        [Amenity.PARTY_HALL]: {
            icon: PartyPopper,
            label: "Party Hall",
        },
        [Amenity.YOGA_MEDITATION_CENTER]: {
            icon: Flower2,
            label: "Yoga & Meditation Center",
        },
        [Amenity.AMPHITHEATER]: {
            icon: Building2,
            label: "Amphitheater",
        },
    };

    const normalize = (str: string) =>
        str.toLowerCase().replace(/[-_&]/g, "").replace(/\s+/g, "");

    const normalizedAmenityMap: Record<string, { icon: LucideIcon; label: string }> =
        Object.entries(amenityIconMap).reduce((acc, [enumKey, val]) => {
            acc[normalize(enumKey)] = val;
            return acc;
        }, {} as Record<string, { icon: LucideIcon; label: string }>);

    const utilities = project.amenities
        ?.map(a => normalizedAmenityMap[normalize(a)] || null)
        .filter(Boolean);


    const developerData = {
        name: project.builder?.builderName || "Builder",
        location: `${project.city?.name}, ${project.state?.name}`,
        isVerified: !!project.builder?.pan && !!project.builder?.gst,
    };

    const projectStats = [
        { label: "Total Projects", value: (project.builder?.completed || 0) + (project.builder?.ongoing || 0) + (project.builder?.upcoming || 0) },
        { label: "Ongoing", value: project.builder?.ongoing || 0 },
        { label: "Completed", value: project.builder?.completed || 0 },
        { label: "Years Experience", value: `${new Date().getFullYear() - (project.builder?.yearEstablished || 2000)}+` },
    ];

    const keys = Object.keys(project.unitConfigs ?? {}) as (keyof UnitConfigs)[];


    const faqs = [
        { question: "Is this project RERA approved?", answer: `Yes, RERA ID: ${project.reraNumber}` },
        { question: "When is possession expected?", answer: `Possession Date: ${project.possessionDate ? new Date(project.possessionDate).toLocaleDateString('en-IN') : 'Not specified'}` },
        { question: "Who is the builder?", answer: `${project.builder?.builderName || 'N/A'} (${project.builder?.yearEstablished ? `Est. ${project.builder.yearEstablished}` : ''})` },
        {
            question: "What configurations are available?", answer:
                keys.filter(k => project.unitConfigs?.[k]?.enabled)
                    .map(k => k.toUpperCase().replace("BHK", " BHK"))
                    .join(", ") || "Not specified"

        },
    ];

    return (
        <div className="min-h-screen bg-background w-full">
            <div className="w-full px-4 py-6">

                {/* Header Section */}
                <div className=" mb-6">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                        {badges.map((badge, index) => (
                            <PropertyBadge key={index} variant={badge.type as BadgeVariant} icon={badge.icon}>
                                {badge.label}
                            </PropertyBadge>
                        ))}
                        <div className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="w-4 h-4" />
                            <span>{project.projectStatus === "ongoing" ? "POSSESSION IN" : "READY BY"}</span>
                            <span className="font-semibold text-foreground">
                                {project.possessionDate
                                    ? new Date(project.possessionDate).toLocaleDateString("en-IN", {
                                        day: "2-digit",
                                        month: "short",
                                        year: "numeric",
                                    })
                                    : "N/A"}
                            </span>

                        </div>
                    </div>

                    <h1 className="text-2xl md:text-3xl font-bold font-display text-foreground mb-2">
                        {project.projectName}
                    </h1>

                    <div className="flex flex-wrap items-center gap-4">
                        <p className="text-muted-foreground flex items-center gap-1">
                            <MapPin className="w-4 h-4 text-primary" />
                            {project.projectAddress}, {project?.locality?.name}, {project.city?.name}, {project.state?.name} - {project.pincode}
                        </p>
                        <div className="flex items-center gap-2">
                            {statusBadges.map((badge, index) => (
                                <PropertyBadge key={index} variant={badge.type as BadgeVariant} icon={badge.icon}>
                                    {badge.label}
                                </PropertyBadge>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex flex-col md:flex-row gap-6 w-full">
                    {/* Left Section */}
                    <div className="flex flex-col w-fit">
                        <div className="relative">
                            <div className="absolute top-4 right-4 z-10">
                                <ActionButtons isFavorite={false} />
                            </div>
                            <ProjectImageGallery images={galleryImages} moreCount={galleryImages.length} />
                        </div>

                        <div className="flex items-center gap-8 py-4 border-t border-border">
                            {specs.map((spec, index) => (
                                <div key={index} className="text-center">
                                    <p className="text-sm text-muted-foreground mb-1">{spec.label}</p>
                                    <p className="text-lg font-semibold text-primary">{spec.value}</p>
                                </div>
                            ))}
                        </div>

                        <ProjectPhotosVideosSection
                            media={galleryImages.map(url => ({ type: "image" as const, url, category: "Project View" }))}
                            categories={["Project View", "Gallery"]}
                        />

                        <AboutProject
                            developer={developerData}
                            stats={projectStats}
                            description={project.description}
                        />

                        {floorPlans.length > 0 && <ProjectFloorPlansSection plans={floorPlans} />}

                        {utilities.length > 0 && (
                            <section className="py-8 border-t border-border animate-fade-in">
                                <h2 className="text-xl font-semibold font-display mb-6">UTILITIES</h2>

                                <div className="flex flex-wrap gap-4">
                                    {utilities.map((utility, index) => {
                                        const Icon = utility?.icon;
                                        if (!Icon) return null;
                                        return (
                                            <div
                                                key={index}
                                                className="flex items-center gap-3 px-4 py-3 bg-muted/50 rounded-xl"
                                            >
                                                <div className="w-10 h-10 bg-card rounded-lg flex items-center justify-center border border-border">
                                                    <Icon className="w-5 h-5 text-muted-foreground" />
                                                </div>
                                                <span className="text-sm font-medium text-foreground">{utility?.label}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                                <section className="py-6 border-t border-border">
                                    <h2 className="text-xl font-semibold mb-3">Additional Amenities</h2>

                                    <div className="bg-muted/50 p-4 rounded-xl text-sm text-foreground leading-6">
                                        {project?.additionalAmenities}
                                    </div>
                                </section>
                            </section>
                        )}

                        {/* You can fetch similar properties via API later */}
                        <SimilarProjects city={project?.cityId} currentProjectId={project?.id} />

                        <FAQSection faqs={faqs} />
                    </div>

                    {/* Right Sidebar - Contact Form */}
                    <div className="lg:w-[380px] flex-shrink-0">
                        <div className="sticky top-4">
                            <ContactForm
                                agent={{
                                    name: project.salesPerson || project.builder?.contactPerson || "Sales Team",
                                    location: `${project.city?.name}, ${project.state?.name}`,
                                }}
                                defaultName=""
                                defaultEmail=""
                                defaultPhone=""
                                defaultCity={`${project.city?.name}, ${project.state?.name}`}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectView;