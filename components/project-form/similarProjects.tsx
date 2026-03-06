'use client'

import { appendS3Base } from "@/lib/helpers/appendS3Base";
import { useGetProjectsQuery } from "@/rtk/services/projectService";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

export const SimilarProjects = ({ city, currentProjectId }: { city: string, currentProjectId: string }) => {
    const router = useRouter()
    const { data: projectsData, isLoading, error } = useGetProjectsQuery({
        page: 1,
        limit: 10,
        cityId: city
    });

    const filteredProjects = projectsData?.projects?.filter(
        (project) => project.id !== currentProjectId
    ) || [];

    const [currentIndex, setCurrentIndex] = useState(0);
    const visibleCount = 4;
    const handleView = (projectId: string) => {
        router.push(`/projects/${projectId}`)
    }
    const handlePrev = () => setCurrentIndex(Math.max(0, currentIndex - 1));
    const handleNext = () =>
        setCurrentIndex(
            Math.min(
                (filteredProjects?.length || 0) - visibleCount,
                currentIndex + 1
            )
        );


    if (isLoading) return <p>Loading projects...</p>;
    if (error) return <p>Error loading projects.</p>;
    if (filteredProjects?.length === 0 || !filteredProjects) return null;
    return (
        <section className="py-8 border-t border-border animate-fade-in">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold font-display">Similar Projects</h2>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handlePrev}
                        disabled={currentIndex === 0}
                        className="w-8 h-8 rounded-full border border-border flex items-center justify-center hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                        onClick={handleNext}
                        disabled={
                            currentIndex >= (filteredProjects?.length || 0) - visibleCount
                        }
                        className="w-8 h-8 rounded-full border border-border flex items-center justify-center hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProjects
                    ?.slice(currentIndex, currentIndex + visibleCount)
                    .map((project) => (
                        <div
                            key={project.id}
                            onClick={() => handleView(project.id)}
                            className="bg-card rounded-xl overflow-hidden shadow-card border hover:shadow-card-hover transition-shadow cursor-pointer"
                        >
                            {/* Project Image */}
                            <div className="h-40 relative w-full">
                                <Image
                                    alt={project.tagline || project.projectName}
                                    src={appendS3Base((project.coverImage || project.galleryImages[0]))}
                                    fill
                                    className="object-cover hover:scale-105 transition-transform"
                                />
                            </div>

                            <div className="p-4 space-y-2">
                                {/* Project Name & Tagline */}
                                <h3 className="font-semibold text-foreground text-lg">
                                    {project.projectName}
                                </h3>
                                <p className="text-sm text-muted-foreground">{project.tagline}</p>

                                {/* Location */}
                                <p className="text-sm text-muted-foreground flex items-center gap-1">
                                    <MapPin className="w-3 h-3 text-primary" />
                                    {project.projectAddress}, {project.city?.name}
                                </p>

                                {/* Essential Project Info */}
                                <div className="text-sm text-muted-foreground space-y-1">
                                    <p>
                                        <strong>Type:</strong> {project.projectType}
                                    </p>
                                    <p>
                                        <strong>Status:</strong> {project.projectStatus}
                                    </p>
                                    {/* <p>
                                        <strong>Launch Date:</strong> {project.launchDate}
                                    </p>
                                    <p>
                                        <strong>Possession Date:</strong> {project.possessionDate}
                                    </p> */}
                                </div>

                                {/* Unit Configs */}
                                {project.unitConfigs && (
                                    <div className="flex items-center gap-2 flex-wrap mt-2">
                                        {Object.entries(project.unitConfigs).map(
                                            ([type, config]) =>
                                                config.enabled && (
                                                    <span
                                                        key={type}
                                                        className="text-xs bg-muted px-2 py-1 rounded"
                                                    >
                                                        {type.toUpperCase()}: {config.units} units
                                                    </span>
                                                )
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
            </div>
        </section>
    );
};
