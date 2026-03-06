
import { cn } from "@/components/ui/utils";
import { Heart, Share2, GitCompare } from "lucide-react";

interface ActionButtonsProps {
    onFavorite?: () => void;
    onShare?: () => void;
    onCompare?: () => void;
    isFavorite?: boolean;
    className?: string;
}

export const ActionButtons = ({
    onFavorite,
    onShare,
    onCompare,
    isFavorite = false,
    className,
}: ActionButtonsProps) => {
    const buttonClass =
        "w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors";

    return (
        <div className={cn("flex items-center gap-2", className)}>
            <button
                onClick={onFavorite}
                className={cn(
                    buttonClass,
                    isFavorite && "bg-destructive/10 border-destructive text-destructive"
                )}
            >
                <Heart
                    className={cn("w-5 h-5", isFavorite && "fill-destructive")}
                />
            </button>
            <button onClick={onShare} className={buttonClass}>
                <Share2 className="w-5 h-5" />
            </button>
            <button onClick={onCompare} className={buttonClass}>
                <GitCompare className="w-5 h-5" />
            </button>
        </div>
    );
};
