'use client'
import { cn } from "@/components/ui/utils";
import { appendS3Base } from "@/lib/helpers/appendS3Base";
import Image from "next/image";
import { useState } from "react";

interface MediaItem {
    type: "image" | "video";
    url: string;
    category: string;
}

interface PhotosVideosSectionProps {
    media: MediaItem[];
    categories: string[];
}

export const PhotosVideosSection = ({ media, categories }: PhotosVideosSectionProps) => {

    const validCategories = categories.filter(category =>
        media.some(item => item.category === category)
    );

    const [activeCategory, setActiveCategory] = useState(validCategories[0]);

    const filteredMedia = media.filter((item) => item.category === activeCategory);

    if (media.length === 0 || validCategories.length === 0) {
        return null;
    }

    return (
        <section className="py-8 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold font-display">PHOTOS & VIDEOS</h2>
                <button className="text-sm text-primary font-medium hover:underline">
                    View All
                </button>
            </div>

            {/* Category Tabs */}
            <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide flex-wrap">
                {validCategories.map((category) => (
                    <button
                        key={category}
                        onClick={() => setActiveCategory(category)}
                        className={cn(
                            "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                            activeCategory === category
                                ? "bg-primary text-white"
                                : "bg-muted text-muted-foreground hover:bg-muted/80"
                        )}
                    >
                        {category}
                    </button>
                ))}
            </div>

            {/* Media Grid */}
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide flex-wrap">
                {filteredMedia.map((item, index) => (
                    <div
                        key={index}
                        className="min-w-[140px] h-24 rounded-xl overflow-hidden flex-shrink-0"
                    >
                        <Image
                            src={appendS3Base(item.url)}
                            alt={`${item.category} ${index + 1}`}
                            width={400}
                            height={400}
                            className="w-full h-full object-cover hover:scale-105 transition-transform cursor-pointer"
                        />
                    </div>
                ))}
            </div>
        </section>
    );
};
