import { cn } from "@/components/ui/utils";


export type BadgeVariant = "featured" | "land" | "commercial" | "preleased" | "rera" | "ready" | "verified" | "default" | "warning";

interface PropertyBadgeProps {
    variant: BadgeVariant;
    children: React.ReactNode;
    icon?: React.ReactNode;
    className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
    featured: "bg-accent text-accent-foreground border border-accent",
    land: "bg-secondary text-secondary-foreground border border-primary/30",
    commercial: "bg-orange-50 text-orange-600 border border-orange-200",
    preleased: "bg-muted text-muted-foreground border border-border",
    rera: "bg-secondary text-primary",
    ready: "bg-muted text-muted-foreground",
    verified: "bg-primary text-primary-foreground",
    warning: "bg-red text-red-foreground",
    default: "bg-muted text-muted-foreground border border-border",
};

export const PropertyBadge = ({ variant, children, icon, className }: PropertyBadgeProps) => {
    return (
        <span
            className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wide",
                variantStyles[variant],
                className
            )}
        >
            {icon && <span className="flex-shrink-0">{icon}</span>}
            {children}
        </span>
    );
};
