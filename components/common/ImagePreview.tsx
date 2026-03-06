import { Button } from "@/components/ui/button";
import { appendS3Base } from "@/lib/helpers/appendS3Base";
import { Loader2, X } from "lucide-react";
import Image from "next/image";
import React, { useState } from "react";

interface ImagePreviewModalProps {
    image: string | null;
    onClose: () => void;
}

const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({
    image,
    onClose,
}) => {
    const [isLoading, setIsLoading] = useState(true);

    if (!image) return null;

    return (
        <div
            className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4"
            onClick={onClose}
        >
            <div
                className="relative w-full h-full max-w-4xl max-h-[90vh]"
                onClick={(e) => e.stopPropagation()}
            >
                {isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Loader2 className="h-10 w-10 text-white animate-spin" />
                    </div>
                )}

                <Image
                    src={appendS3Base(image)}
                    alt="Preview"
                    fill
                    className="object-contain"
                    onLoad={() => setIsLoading(false)}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 1024px"
                />

                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onClose}
                    className="
                        absolute top-3 right-3
                        h-8 w-8 rounded-full
                        bg-white/80 backdrop-blur
                        shadow-md border border-gray-200
                        hover:bg-white hover:scale-105
                        transition-all duration-200
                        text-gray-700 hover:text-red-500
                        z-10
                    "
                >
                    <X className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
};

export default ImagePreviewModal;