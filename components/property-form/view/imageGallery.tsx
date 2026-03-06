'use client';
import { useState } from "react";
import { Grid } from "lucide-react";
import { cn } from "@/components/ui/utils";
import Image from "next/image";
import { appendS3Base } from "@/lib/helpers/appendS3Base";
import fallBackImage from "@/assets/fallback.jpg";

export interface ImageData {
    src: string;
    width: number;
    height: number;
    blurDataURL?: string;
}

interface ImageGalleryProps {
    images: string[];
    moreCount?: number;
}

export const ImageGallery = ({ images, moreCount = 0 }: ImageGalleryProps) => {
    const [selectedIndex, setSelectedIndex] = useState(0);

    const thumbnails = images.slice(0, 4);
    const mainImage = images[selectedIndex];

    const getImageSrc = (img?: string) => {
        return img ? appendS3Base(img) : fallBackImage;
    };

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
                            src={getImageSrc(image)}
                            width={400}
                            height={400}
                            alt={`Property thumbnail ${index + 1}`}
                            className="w-full h-full object-cover"
                        // onError={(e) => {
                        //     const target = e.target as HTMLImageElement;
                        //     target.src = fallBackImage;
                        // }}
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

            {/* Main preview image */}
            <div className="flex-1 relative rounded-xl overflow-hidden h-[400px]">
                <Image
                    src={getImageSrc(mainImage)}
                    alt="Property Image"
                    fill
                    className="object-cover"
                // onError={(e) => {
                //     const target = e.target as HTMLImageElement;
                //     target.src = fallBackImage;
                // }}
                />
            </div>
        </div>
    );
};

