import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
} from '@/components/ui/select';
import { cn } from '@/components/ui/utils';
import useDebounce from '@/hooks/useDebounce';
import { SearchIcon, Plus } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';

export interface Data {
    name: string;
    _id: string;
}

interface SearchSelectProps {
    data: Data[];
    onChangeSelect: (_value: string) => void;
    enableFallbackAdd?: boolean;
    onFallbackSelect?: (value: string) => void;
    onSearchQueryChange?: (_value: string) => void;
    debounceTime?: number;
    value: string | undefined;
    className?: string;
    labelClassName?: string;
    isDefaultOption?: boolean;
    isEmptyOption?: boolean;
    isRequired?: boolean;
    isShowDefaultPlaceHolder?: boolean;
    placeholder?: string;
    [key: string]: any;
}

const SearchSelect: React.FC<SearchSelectProps> = ({
    data,
    onChangeSelect,
    enableFallbackAdd = false,
    onFallbackSelect,
    value,
    className,
    debounceTime = 500,
    placeholder,
    labelClassName,
    isDefaultOption = false,
    isEmptyOption = true,
    isRequired = false,
    isShowDefaultPlaceHolder = false,
    ...props
}) => {
    const defaultOption = {
        _id: 'no_select',
        name: 'All',
    };

    const emptyOption = {
        _id: 'no-select-placeholder',
        name: placeholder,
    };

    const baseData = useMemo(() => {
        if (data && data.length) {
            if (isDefaultOption && isEmptyOption) return [defaultOption, emptyOption, ...data];
            if (isEmptyOption && !isDefaultOption) return [emptyOption, ...data];
            if (isDefaultOption && !isEmptyOption) return [defaultOption, ...data];
            return [...data];
        }
        return [];
    }, [data, defaultOption, emptyOption]);

    const [searchQuery, setSearchQuery] = useState('');
    const [fallbackLabel, setFallbackLabel] = useState<string>("");
    const [open, setOpen] = useState(false);
    const debouncedSearchQuery = useDebounce(searchQuery, debounceTime);

    const inputRef = useRef<HTMLInputElement>(null);

    const filteredData = useMemo(
        () =>
            baseData?.filter(item =>
                item?.name?.toLowerCase()?.includes(searchQuery?.toLowerCase())
            ),
        [data, searchQuery]
    );

    useEffect(() => {
        props.onSearchQueryChange?.(debouncedSearchQuery);
    }, [debouncedSearchQuery]);

    useEffect(() => {
        if (inputRef?.current || open) {
            setTimeout(() => {
                inputRef?.current?.focus();
            }, 100);
        }
    }, [filteredData, searchQuery, open]);

    useEffect(() => {
        if (!open) setSearchQuery('');
    }, [open]);

    const selectedLabel =
        baseData.find(item => item._id === value)?.name ||
        fallbackLabel ||
        "";

    const handleFallbackClick = () => {
        const fallback = {
            id: `fallback-${Date.now()}`,
            name: searchQuery,
        };
        setFallbackLabel(fallback.name);
        onFallbackSelect?.(fallback?.name);
        onChangeSelect(fallback.id);
        setOpen(false);
    };
    return (
        <Select
            onValueChange={val => {
                if (val === 'no-select-placeholder') {
                    onChangeSelect('');
                } else {
                    onChangeSelect(val);
                }
            }}
            onOpenChange={setOpen}
            value={value}
            {...props}
        >
            <SelectTrigger className={cn('w-full', className)} value={value}>
                <input
                    type="text"
                    ref={inputRef}
                    placeholder={placeholder || 'Select'}
                    className={cn(
                        'w-full cursor-pointer bg-transparent text-sm text-primary placeholder:text-gray71 focus:border-primary',
                        labelClassName
                    )}
                    value={selectedLabel}
                    readOnly
                />
            </SelectTrigger>

            <SelectContent>
                <div className="sticky -top-2 z-10 bg-popover p-2">
                    <input
                        type="text"
                        placeholder="Search..."
                        value={searchQuery}
                        ref={inputRef}
                        maxLength={30}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full border-b border-input bg-transparent pb-1 pr-4 text-sm outline-none placeholder:text-background"
                    />
                    <SearchIcon className="absolute right-2 top-[45%] size-4 -translate-y-1/2 text-iconCurrentColor" />
                </div>

                <SelectGroup>
                    {filteredData?.length > 0 ? (
                        filteredData.map((item, index) => (
                            <SelectItem
                                disabled={isRequired && item._id === 'no-select-placeholder'}
                                key={item._id}
                                value={item._id}
                                className={cn(
                                    index !== 0 && 'whitespace-pre-line capitalize',
                                    index === 0 &&
                                    item._id === 'no-select-placeholder' &&
                                    'text-gray-400'
                                )}
                            >
                                {item.name}
                            </SelectItem>
                        ))
                    ) : (
                        <div className="p-2 text-center text-sm">
                            No items found
                            {enableFallbackAdd && searchQuery && (
                                <button
                                    type="button"
                                    onClick={handleFallbackClick}
                                    className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border p-2 text-primary hover:bg-accent"
                                >
                                    <Plus className="h-4 w-4" />
                                    Add “{searchQuery}”
                                </button>
                            )}
                        </div>
                    )}
                </SelectGroup>
            </SelectContent>
        </Select>
    );
};

export default SearchSelect;
