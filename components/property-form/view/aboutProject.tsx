import { ImageData } from "@/components/property-form/view/imageGallery";
import { Building, CheckCircle, MapPin } from "lucide-react";
import Image from "next/image";

interface DeveloperInfo {
    name: string;
    logo?: ImageData;
    location: string;
    isVerified?: boolean;
}

interface ProjectStat {
    label: string;
    value: string | number;
}

interface AboutProjectProps {
    developer: DeveloperInfo;
    stats: ProjectStat[];
    description: string;
}

export const AboutProject = ({ developer, stats, description }: AboutProjectProps) => {
    return (
        <section className="py-8 border-t border-border animate-fade-in">
            <h2 className="text-xl font-semibold font-display mb-6">ABOUT PROJECTS</h2>

            {/* Developer Info */}
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-card rounded-xl flex items-center justify-center border border-border">
                        {developer.logo ? (
                            <Image src={developer.logo?.src} alt={developer.name}
                                className="w-8 h-8"
                                width={developer.logo?.width}
                                height={developer.logo?.height}
                                placeholder={developer.logo?.blurDataURL ? "blur" : "empty"}
                                blurDataURL={developer.logo?.blurDataURL} />
                        ) : (
                            <Building className="w-6 h-6 text-muted-foreground" />
                        )}
                    </div>
                    <div>
                        <h3 className="font-semibold text-foreground flex items-center gap-2">
                            {developer.name}
                            {developer.isVerified && (
                                <CheckCircle className="w-4 h-4 text-primary fill-primary/20" />
                            )}
                        </h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {developer.location}
                        </p>
                    </div>
                </div>
                <button className="text-sm text-primary font-medium hover:underline">
                    + Follow Developer
                </button>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-6 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                {stats.map((stat, index) => (
                    <div key={index} className="text-center min-w-max">
                        <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                        <p className="text-xs text-muted-foreground">{stat.label}</p>
                    </div>
                ))}
            </div>

            {/* Description */}
            <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
        </section>
    );
};
