interface SpecItem {
    label: string;
    value: any;
}

interface PropertySpecsProps {
    specs: SpecItem[];
}

export const PropertySpecs = ({ specs }: PropertySpecsProps) => {
    console.log('specs', specs)
    return (
        <div className="flex items-center gap-8 py-4 border-t border-border flex-wrap">
            {specs.map((spec, index) => (
                <div key={index} className="text-center">
                    <p className="text-sm text-muted-foreground mb-1">{spec.label}</p>
                    <p className="text-lg font-semibold text-primary">{spec.value}</p>
                </div>
            ))}
        </div>
    );
};
