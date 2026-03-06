"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { appendS3Base } from "@/lib/helpers/appendS3Base";
import { ProjectInfo } from "@/rtk/services/projectService";
import {
    ArrowRightLeft,
    Camera,
    Check,
    ChevronLeft,
    ChevronRight,
    Edit,
    Eye,
    Heart,
    Home,
    ImageIcon,
    Layers,
    MapPin,
    Maximize2,
    Play,
    Share2,
    Trash,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";

interface ProjectCardProps {
    project: ProjectInfo;
    onView?: () => void;
    onPreview?: () => void;
    onEdit?: () => void;
    onDelete?: () => void;
}

const ProjectCard = ({ project, onDelete, onEdit, onPreview, onView }: ProjectCardProps) => {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [isLiked, setIsLiked] = useState(false);
    const [showShare, setShowShare] = useState(false);

    const allImages = [project.coverImage, ...project.galleryImages].filter(Boolean);
    const thumbnails = allImages.slice(0, 4);

    const getEnabledBHKs = () => {
        const bhks: string[] = [];
        Object.entries(project.unitConfigs).forEach(([key, config]) => {
            if (config.enabled && config.units > 0) {
                bhks.push(key.toUpperCase());
            }
        });
        return bhks.slice(0, 2).join(" / ") || "N/A";
    };

    const getPriceRange = () => {
        let minPrice = Infinity;
        let maxPrice = 0;
        Object.values(project.unitConfigs).forEach((config) => {
            if (config.enabled) {
                const from = parseFloat(config.priceRangeFrom) || 0;
                const to = parseFloat(config.priceRangeTo) || 0;
                if (from > 0 && from < minPrice) minPrice = from;
                if (to > maxPrice) maxPrice = to;
            }
        });
        if (minPrice === Infinity) return "Price on Request";
        return `₹ ${minPrice} L - ${maxPrice} L`;
    };

    const getReadyYear = () => {
        const date = new Date(project.possessionDate);
        return date.getFullYear();
    };

    const nextImage = () => {
        setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
    };

    const prevImage = () => {
        setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
    };

    const getProjectTypeLabel = () => {
        const types: { [key: string]: string } = {
            residential: "Apartment Type",
            commercial: "Commercial Type",
            industrial: "Industrial Type",
        };
        return types[project.projectType] || "Property Type";
    };

    return (
        <div className="project-card">
            {/* Thumbnail Strip */}
            <div className="flex gap-2 mb-3">
                {thumbnails.map((img, idx) => (
                    <div
                        key={idx}
                        className="w-20 h-14 relative rounded-lg overflow-hidden cursor-pointer border-2 border-transparent hover:border-primary transition-all"
                        onClick={() => setCurrentImageIndex(idx)}
                    >
                        <Image
                            src={appendS3Base(img)}
                            alt={`Thumbnail ${idx + 1}`}
                            fill
                            className="object-cover"
                        // unoptimized
                        />
                    </div>

                ))}
            </div>

            {/* Main Card */}
            <div className="bg-card rounded-2xl overflow-hidden shadow-card">
                {/* Image Section */}
                <div className="relative h-72 bg-gradient-to-b from-card-header to-card-header/80">
                    {/* Builder Header */}
                    <div className="absolute top-4 left-4 z-10 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center text-primary text-xs font-bold shadow-sm">
                            {project.builder.builderName.substring(0, 2).toUpperCase()}
                        </div>
                        <span className="text-white font-semibold text-lg drop-shadow-md">
                            {project.builder.builderName}
                        </span>
                    </div>

                    {/* Main Image */}
                    <div className="relative w-full h-[290px] rounded-t-xl overflow-hidden">
                        <Image
                            key={currentImageIndex}              // Ensures proper re-render when switching images
                            src={appendS3Base(allImages?.[currentImageIndex])}
                            alt={project.projectName}
                            fill
                            // unoptimized
                            className="object-cover"
                        />
                    </div>



                    {/* Left Side Icons */}
                    <div className="absolute left-4 -bottom-16 -translate-y-1/2 flex flex-col gap-2">
                        <button className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-colors">
                            <MapPin size={18} />
                        </button>
                        <button className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-white transition-colors">
                            <Camera size={18} />
                        </button>
                        <button className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-white transition-colors">
                            <Play size={18} />
                        </button>
                        <button className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-white transition-colors">
                            <ImageIcon size={18} />
                        </button>
                    </div>
                    <div className="absolute right-4 bottom-0 -translate-y-1/2 flex flex-col gap-2">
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

                    {/* Navigation Arrows */}
                    {allImages.length > 1 && (
                        <>
                            <button
                                onClick={prevImage}
                                className="absolute left-1/4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center hover:bg-white transition-colors"
                            >
                                <ChevronLeft size={20} />
                            </button>
                            <button
                                onClick={nextImage}
                                className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center hover:bg-white transition-colors"
                            >
                                <ChevronRight size={20} />
                            </button>
                        </>
                    )}

                    {/* Carousel Dots */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {allImages.slice(0, 4).map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentImageIndex(idx)}
                                className={`w-2 h-2 rounded-full transition-colors ${idx === currentImageIndex ? "bg-primary" : "bg-white/60"
                                    }`}
                            />
                        ))}
                    </div>
                </div>

                {/* Content Section */}
                <div className="p-4 bg-white">
                    {/* Tags Row */}
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex gap-2">
                            <Badge className="badge-featured">
                                <span className="mr-1">⭐</span> Featured
                            </Badge>
                            <Badge variant="outline" className="badge-featured-outline">
                                FEATURED
                            </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>READY IN</span>
                            <Badge variant="secondary" className="bg-muted text-foreground">
                                <Home size={12} className="mr-1" />
                                {getReadyYear()}
                            </Badge>
                        </div>
                    </div>

                    {/* Project Name */}
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                            {project.projectName}
                            <Check size={18} className="text-primary bg-primary/10 rounded-full p-0.5" />
                        </h3>
                        <button className="text-muted-foreground hover:text-foreground">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <circle cx="12" cy="5" r="2" />
                                <circle cx="12" cy="12" r="2" />
                                <circle cx="12" cy="19" r="2" />
                            </svg>
                        </button>
                    </div>

                    {/* Location */}
                    <div className="flex items-center gap-1 text-muted-foreground text-sm mb-4">
                        <MapPin size={14} className="text-primary" />
                        <span>{project?.locality?.name}, {project.city.name}</span>
                    </div>

                    {/* Property Details */}
                    <div className="flex items-start justify-between">
                        <div className="space-y-2">
                            <div className="flex items-center gap-3">
                                <Home size={16} className="text-muted-foreground" />
                                <span className="text-sm text-muted-foreground w-24">Type</span>
                                <span className="text-sm font-medium">{getProjectTypeLabel()}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Layers size={16} className="text-muted-foreground" />
                                <span className="text-sm text-muted-foreground w-24">Property</span>
                                <span className="text-sm font-medium">{getEnabledBHKs()}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Maximize2 size={16} className="text-muted-foreground" />
                                <span className="text-sm text-muted-foreground w-24">Saleable Area</span>
                                <span className="text-sm font-medium">{project.totalArea} sq.ft.</span>
                            </div>
                        </div>

                        {/* Price Section */}
                        <div className="text-right">
                            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Starting From</p>
                            <p className="text-lg font-bold text-primary">{getPriceRange()}</p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                        <div className="flex gap-2 relative">
                            <button
                                onClick={() => setIsLiked(!isLiked)}
                                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${isLiked ? "bg-destructive/10 border-destructive text-destructive" : "border-border text-muted-foreground hover:border-destructive hover:text-destructive"
                                    }`}
                            >
                                <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
                            </button>
                            <button
                                onClick={() => setShowShare(!showShare)}
                                className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                            >
                                <Share2 size={18} />
                            </button>
                            <button className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-colors">
                                <ArrowRightLeft size={18} />
                            </button>

                            {/* Share Popup */}
                            {showShare && (
                                <div className="absolute bottom-12 left-8 bg-white rounded-xl shadow-lg p-2 flex gap-2 z-20 border border-border">
                                    <button className="w-9 h-9 rounded-full bg-[#1877F2] flex items-center justify-center text-white hover:opacity-80 transition-opacity">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                        </svg>
                                    </button>
                                    <button className="w-9 h-9 rounded-full bg-[#25D366] flex items-center justify-center text-white hover:opacity-80 transition-opacity">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                        </svg>
                                    </button>
                                    <button className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-foreground hover:bg-muted/80 transition-colors">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                                            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                                        </svg>
                                    </button>
                                </div>
                            )}
                        </div>

                        <Button onClick={() => onView?.()} className="btn-explore">
                            Explore
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectCard;