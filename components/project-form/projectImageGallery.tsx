'use client';
import { useState } from "react";
import { Grid } from "lucide-react";
import { cn } from "@/components/ui/utils";
import Image from "next/image";

interface ImageGalleryProps {
    images: string[];
    moreCount?: number;
}

const ProjectImageGallery = ({ images, moreCount = 0 }: ImageGalleryProps) => {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const thumbnails = images.slice(0, 4);
    const mainImage = images[selectedIndex];
    console.log('images', images, 'thumb', thumbnails, 'mainImage', mainImage)

    return (
        <div className="flex gap-3">
            {/* Thumbnails */}
            <div className="flex flex-col gap-2 w-20">
                {thumbnails.map((image, index) => (
                    <button
                        key={index}
                        onClick={() => setSelectedIndex(index)}
                        className={cn(
                            "relative w-20 h-16 rounded-lg overflow-hidden border-2 transition-all",
                            selectedIndex === index
                                ? "border-primary ring-2 ring-primary/20"
                                : "border-transparent hover:border-primary/40"
                        )}
                    >
                        <Image
                            src={image}
                            width={100}
                            height={100}
                            alt={`Property thumbnail ${index + 1}`}
                            className="w-full h-full object-cover"
                        />
                    </button>
                ))}

                {moreCount > 0 && (
                    <button className="relative w-20 h-16 rounded-lg overflow-hidden bg-foreground/80 flex flex-col items-center justify-center text-background">
                        <Grid className="w-4 h-4 mb-1" />
                        <span className="text-xs font-medium">{moreCount} MORE</span>
                    </button>
                )}
            </div>

            {/* Main Image */}
            <div className="flex-1 relative rounded-xl overflow-hidden h-[400px]">
                <Image
                    src={mainImage}
                    alt="Project Image"
                    fill
                    className="object-cover"
                />
            </div>

        </div>
    );
};

export default ProjectImageGallery