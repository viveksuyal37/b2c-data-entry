'use client';

import { cn } from '@/components/ui/utils';
import { ChevronUp, X } from 'lucide-react';
import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import { FieldError, Merge } from 'react-hook-form';
import { toast } from 'sonner';
import { Div } from './div';

export interface Option {
  _id: string;
  name?: string;
  fullName?: string;
}

interface CustomMultiSelectProps {
  label: string;
  required?: boolean;
  options: Option[];
  error?:
  | string
  | FieldError
  | Merge<FieldError, (FieldError | undefined)[]>
  | undefined;
  field: {
    // Now accepts array of objects instead of strings
    value: Option[];
    onChange: (value: Option[]) => void;
    onBlur: () => void;
    name: string;
  };
  disabled?: boolean;
  maxSelect?: number;
  isHideSelectAll?: boolean;
  isAllowAll?: boolean;
  optionSorting?: boolean;
  className?: string;
  labelClassName?: string;
  onSearch?: (term: string) => void;
  loading?: boolean;
}

const CustomMultiSelect = forwardRef<HTMLInputElement, CustomMultiSelectProps>(
  (
    {
      label,
      required = false,
      options,
      error,
      field,
      maxSelect,
      isHideSelectAll = false,
      isAllowAll = false,
      disabled = false,
      optionSorting = true,
      className,
      labelClassName,
      onSearch,
      loading = false,
      ...rest
    },
    ref
  ) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    // Extract IDs from the object array for comparison
    const selectedValues: Option[] = field?.value ?? [];
    const selectedIds = selectedValues.map(v => v._id);

    const capitalizeFirstLetter = (text: string): string => {
      if (!text) return '';
      return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    };

    const handleCheckboxChange = useCallback(
      (opt: Option) => {
        if (disabled) return;

        const optionId = opt._id;
        let updatedValues: Option[] = [];

        if (selectedIds.includes(optionId)) {
          // Remove the option
          updatedValues = selectedValues.filter(v => v._id !== optionId);
        } else if (maxSelect && maxSelect === selectedValues.length) {
          toast(maxSelect);
          updatedValues = [...selectedValues];
        } else {
          // Add the option as object
          updatedValues = [...selectedValues, { _id: opt._id, name: opt.name || opt.fullName || '' }];
        }

        if (isAllowAll && (updatedValues.length === 0 || optionId === 'all')) {
          const allOption = options.find(o => o._id === 'all');
          updatedValues = allOption ? [{ _id: 'all', name: allOption.name || '' }] : [];
        } else if (
          isAllowAll &&
          updatedValues.length > 1 &&
          updatedValues.some(v => v._id === 'all')
        ) {
          updatedValues = updatedValues.filter(v => v._id !== 'all');
        }

        field.onChange(updatedValues);
      },
      [selectedValues, selectedIds, field, disabled, isAllowAll, maxSelect, options]
    );

    const toggleDropdown = () => {
      if (!disabled) setIsDropdownOpen(prev => !prev);
    };

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          containerRef.current &&
          !containerRef.current.contains(event.target as Node)
        ) {
          setIsDropdownOpen(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }, []);

    useEffect(() => {
      if (isDropdownOpen && searchInputRef.current) {
        const timer = setTimeout(() => searchInputRef.current?.focus(), 100);
        return () => clearTimeout(timer);
      } else {
        setSearchTerm('');
        searchInputRef.current?.blur();
      }
    }, [isDropdownOpen]);

    const handleRemove = (id: string) => {
      if (disabled) return;
      const updatedValue = selectedValues.filter(v => v._id !== id);
      field.onChange(updatedValue);
      setIsDropdownOpen(false);
    };

    const filteredOptions = options?.filter(opt =>
      (opt?.name ?? opt?.fullName)
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase())
    );

    if (optionSorting) {
      filteredOptions?.sort((a, b) => {
        if (a?._id === 'all') return -1;
        if (b?._id === 'all') return 1;

        const nameA = (a?.name ?? a?.fullName)?.toLowerCase() ?? '';
        const nameB = (b?.name ?? b?.fullName)?.toLowerCase() ?? '';

        if (nameA < nameB) {
          return -1;
        }
        if (nameA > nameB) {
          return 1;
        }
        return 0;
      });
    }

    // Use the selected values directly for display (they have names)
    // But also try to get updated names from options if available
    const selectedLabels = selectedValues.map(v => {
      const fromOptions = options?.find(opt => opt._id === v._id);
      return fromOptions || v;
    });

    return (
      <div className="" ref={containerRef}>
        <label
          htmlFor="multiselect"
          className={cn(
            'mb-2 inline-block cursor-default text-sm font-normal capitalize leading-none text-primary-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-70 dark:text-whiteSmoke',
            labelClassName,
            {
              'cursor-not-allowed opacity-70': disabled,
              'cursor-default': !disabled,
            }
          )}
        >
          {label}
          {required && <span className="text-black-500 ml-1">*</span>}
        </label>

        <div className="relative">
          <Div
            className={cn(
              'multiselect-Scrollbar relative max-h-[150px] w-full overflow-y-auto rounded-lg border border-[#B5B5B5] p-2 text-primary',
              disabled
                ? 'cursor-not-allowed bg-gray-100 opacity-70'
                : 'cursor-pointer',
              className
            )}
            htmlFor="multiselect"
            onClick={toggleDropdown}
          >
            {selectedLabels?.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2 pr-[40px]">
                {selectedLabels?.map(chip => (
                  <div
                    key={chip._id}
                    className="flex items-center gap-1 rounded-md bg-gray-200 px-2 py-1 dark:bg-grayBlue"
                  >
                    <span className="text-xs font-medium capitalize text-primary">
                      {chip?.name || chip?.fullName}
                    </span>
                    {!disabled && (
                      <button
                        type="button"
                        className="group rounded-md bg-[#c3c5c7] p-[2px] hover:bg-black hover:text-white"
                        onClick={e => {
                          e.stopPropagation();
                          handleRemove(chip._id);
                        }}
                      >
                        <X
                          className="text-black group-hover:text-white dark:text-white"
                          size={10}
                        />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <span className="px-2 text-[14px] font-normal text-[#B5B5B5]">
                {filteredOptions?.length > 0
                  ? `i.e. ${filteredOptions?.[0]?.name ||
                  filteredOptions?.[0]?.fullName}` ||
                  capitalizeFirstLetter(`select ${label}`)
                  : capitalizeFirstLetter(`select ${label}`)}
              </span>
            )}
            <div
              className={`absolute top-4 flex items-center gap-1 right-2`}
            >
              {!disabled && selectedIds.length > 1 && (
                <button
                  onClick={e => {
                    e.stopPropagation();
                    field.onChange([]);
                  }}
                >
                  <X
                    className="rounded-md text-primary hover:bg-black hover:text-white hover:dark:bg-grayBlue"
                    size={18}
                  />
                </button>
              )}
              <span className="pointer-events-none">
                {isDropdownOpen ? (
                  <ChevronUp className="h-[18px] w-[18px] text-iconCurrentColor" />
                ) : (
                  <ChevronUp className="h-[18px] w-[18px] rotate-180 text-iconCurrentColor" />
                )}
              </span>
            </div>
          </Div>

          {/* Dropdown menu */}
          {isDropdownOpen && !disabled && (
            <div className="relative">
              <div className="max-h-65 absolute z-10 mt-1 w-full overflow-y-auto rounded-md bg-popover shadow-lg">
                <div className="border-b border-gray-200 p-2">
                  <input
                    type="text"
                    maxLength={30}
                    ref={searchInputRef}
                    placeholder={'Search'}
                    className="focus:ring-gray-500 w-full rounded-md border border-gray-300 px-2 py-2 text-sm focus:outline-none focus:ring-1"
                    value={searchTerm}
                    onChange={e => {
                      const text = e.target.value;
                      setSearchTerm(text);
                      onSearch?.(text);
                    }}
                    onClick={e => e.stopPropagation()}
                    disabled={disabled}
                  />
                </div>

                <div className="flex items-center justify-between px-2 py-1">
                  {loading ? (
                    <div className="text-sm text-gray-500 px-2 py-1">Loading…</div>
                  ) : null}
                </div>

                <div className="multiselect-Scrollbar flex max-h-[200px] flex-col overflow-y-auto px-2 py-1">
                  {!isHideSelectAll && filteredOptions?.length > 1 && (
                    <label
                      className="group flex w-full cursor-pointer items-start space-x-2 rounded-md px-2 py-2 hover:bg-blend-darken"
                      htmlFor="all"
                    >
                      <input
                        className="checkbox-item-input mt-1 h-4 w-4 cursor-pointer rounded border-gray-300 !text-black accent-green-100 focus:ring-green-100"
                        type="checkbox"
                        id="all"
                        disabled={disabled}
                        checked={
                          filteredOptions.every(opt => selectedIds.includes(opt._id))
                        }
                        onChange={() => {
                          if (filteredOptions.every(opt => selectedIds.includes(opt._id))) {
                            // Deselect all filtered
                            const filteredIdSet = new Set(filteredOptions.map(o => o._id));
                            const remaining = selectedValues.filter(v => !filteredIdSet.has(v._id));
                            field.onChange(remaining);
                          } else {
                            // Select all filtered - merge with existing
                            const existingMap = new Map(selectedValues.map(v => [v._id, v]));
                            filteredOptions.forEach(opt => {
                              if (!existingMap.has(opt._id)) {
                                existingMap.set(opt._id, { _id: opt._id, name: opt.name || opt.fullName || '' });
                              }
                            });
                            field.onChange(Array.from(existingMap.values()));
                          }
                        }}
                      />
                      <span className="text-gray-800 group-hover:text-black">
                        Select all
                      </span>
                    </label>
                  )}
                  {filteredOptions?.length > 0 ? (
                    filteredOptions.map(opt => (
                      <label
                        key={opt._id}
                        className="group flex w-full cursor-pointer items-start space-x-2 rounded-md px-2 py-2 hover:bg-blend-darken"
                        htmlFor={`${field.name}-${opt._id}`}
                      >
                        <input
                          className="checkbox-item-input mt-1 h-4 w-4 cursor-pointer rounded border-gray-300 !text-gray-800 accent-green-100 focus:ring-green-100"
                          type="checkbox"
                          ref={ref}
                          id={`${field.name}-${opt._id}`}
                          name={field.name}
                          value={opt._id}
                          disabled={disabled}
                          checked={selectedIds.includes(opt._id)}
                          onChange={() => handleCheckboxChange(opt)}
                          {...rest}
                        />
                        <span className="whitespace-pre-line capitalize text-gray-800 group-hover:text-black">
                          {opt?.name || opt?.fullName}
                        </span>
                      </label>
                    ))
                  ) : (
                    <p className="px-4 py-2 text-sm text-gray-500">
                      {'NoValueFound'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* {error && (
          <div className="mt-2 text-sm text-red-500">
            {typeof error === 'string'
              ? error
              : error?.message || 'This field is required'}
          </div>
        )} */}
      </div>
    );
  }
);

CustomMultiSelect.displayName = 'CustomMultiSelect';

export default CustomMultiSelect;