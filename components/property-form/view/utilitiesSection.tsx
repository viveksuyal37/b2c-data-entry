import { LucideIcon } from "lucide-react";

interface Utility {
  icon: LucideIcon;
  label: string;
}

interface UtilitiesSectionProps {
  utilities: Utility[];
}

export const UtilitiesSection = ({ utilities }: UtilitiesSectionProps) => {
  return (
    <section className="py-8 border-t border-border animate-fade-in">

      <div className="flex flex-wrap gap-4">
        {utilities.map((utility, index) => {
          const Icon = utility.icon;
          return (
            <div
              key={index}
              className="flex items-center gap-3 px-4 py-3 bg-muted/50 rounded-xl"
            >
              <div className="w-10 h-10 bg-card rounded-lg flex items-center justify-center border border-border">
                <Icon className="w-5 h-5 text-muted-foreground" />
              </div>
              <span className="text-sm font-medium text-foreground">{utility.label}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
