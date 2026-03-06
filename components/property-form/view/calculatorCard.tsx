import { ImageData } from "@/components/property-form/view/imageGallery";
import Image from "next/image";

interface CalculatorCardProps {
    title: string;
    description: string;
    image: ImageData;
    onClick?: () => void;
}

export const CalculatorCard = ({
    title,
    description,
    image,
    onClick,
}: CalculatorCardProps) => {
    return (
        <button
            onClick={onClick}
            className="flex flex-col items-center p-4 bg-card rounded-xl border border-border hover:border-primary/40 hover:shadow-card transition-all text-center"
        >
            <div className="w-16 h-16 mb-3">
                <Image alt={title} className="w-full h-full object-contain"
                    src={image.src}
                    width={image.width}
                    height={image.height}
                    placeholder={image.blurDataURL ? "blur" : "empty"}
                    blurDataURL={image.blurDataURL}
                />
            </div>
            <h3 className="font-semibold text-foreground mb-1">{title}</h3>
            <p className="text-xs text-muted-foreground">{description}</p>
        </button>
    );
};
