"use client";

import CustomMultiSelect, { Option as CMOption } from "@/components/ui/custom-multi-select";
import { useLazyGetCitiesByNameQuery } from "@/rtk/services/locationService";
import { useCallback, useEffect, useRef, useState } from "react";
import { Control, useController } from "react-hook-form";

interface Option {
    _id: string;
    name: string;
}

interface CitiesMultiSelectorProps {
    control: Control<any>;
    name: string;
    label?: string;
    required?: boolean;
    disabled?: boolean;
    initialQuery?: string;
    /** Initial options for edit mode - these will be merged with search results */
    initialOptions?: Option[];
}

export function CitiesMultiSelector({
    control,
    name,
    label = "Select Cities",
    required = false,
    disabled = false,
    initialQuery = "",
    initialOptions = [],
}: CitiesMultiSelectorProps) {
    const { field, fieldState } = useController({ control, name });

    const debounceRef = useRef<NodeJS.Timeout | null>(null);
    const [searchOptions, setSearchOptions] = useState<Option[]>([]);

    // RTK lazy query
    const [triggerCitySearch, { data: citiesData, isLoading }] =
        useLazyGetCitiesByNameQuery();

    // Map API response defensively into Select Option format
    useEffect(() => {
        if (!citiesData?.data || !Array.isArray(citiesData.data)) return;

        const mapped: Option[] = citiesData.data.map((city: any) => {
            const id = city._id ?? city.id ?? city.uuid ?? "";
            const name =
                city.cityName ??
                city.name ??
                city.fullName ??
                city.displayName ??
                city.label ??
                "";
            return { _id: id, name };
        }).filter(o => o._id && o.name);

        setSearchOptions(mapped);
    }, [citiesData]);

    // optional: initial fetch when component mounts
    useEffect(() => {
        if (initialQuery && initialQuery.length >= 2) {
            triggerCitySearch({ name: initialQuery, limit: 10 });
        }
    }, [initialQuery, triggerCitySearch]);

    // debounced function to call RTK trigger
    const debouncedFetchCities = useCallback((searchTerm: string) => {
        if (debounceRef.current) clearTimeout(debounceRef.current);

        debounceRef.current = setTimeout(() => {
            if ((searchTerm ?? "").length >= 2) {
                triggerCitySearch({ name: searchTerm, limit: 10 });
            } else {
                setSearchOptions([]);
            }
        }, 300);
    }, [triggerCitySearch]);

    // public onSearch handler passed to CustomMultiSelect
    const handleSearch = (value: string) => {
        debouncedFetchCities(value);
    };

    // cleanup debounce timer on unmount
    useEffect(() => {
        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, []);

    // Merge initialOptions, searchOptions, and currently selected values
    // This ensures all options are available for display and selection
    const mergedOptions = useCallback(() => {
        const currentSelected: Option[] = field.value || [];

        const merged = [
            ...initialOptions,
            ...searchOptions,
            ...currentSelected
        ].reduce((acc, item) => {
            // Deduplicate by _id
            if (!acc.find(i => i._id === item._id)) {
                acc.push(item);
            }
            return acc;
        }, [] as Option[]);

        return merged;
    }, [initialOptions, searchOptions, field.value]);

    return (
        <CustomMultiSelect
            label={label}
            required={required}
            disabled={disabled}
            field={field}
            options={mergedOptions() as CMOption[]}
            error={fieldState.error?.message}
            onSearch={handleSearch}
            loading={isLoading}
        />
    );
}

export default CitiesMultiSelector;