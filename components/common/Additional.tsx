// Format currency
export const formatCurrency = (amount: number | string | null | undefined) => {
    if (amount === null || amount === undefined || amount === "") return "₹0";

    const numAmount = Number(amount);

    // If number conversion fails → return 0
    if (isNaN(numAmount)) return "₹0";

    if (numAmount >= 10000000) {
        return `₹${(numAmount / 10000000).toFixed(1)} Cr`;
    }

    if (numAmount >= 100000) {
        return `₹${(numAmount / 100000).toFixed(1)} Lac`;
    }

    return `₹${numAmount.toLocaleString("en-IN")}`;
};


export const getStatusBadgeClass = (status: string) => {
    const normalized = status?.toLowerCase();

    switch (normalized) {
        // --- Project Status ---
        case 'ongoing':
            return 'bg-blue-100 text-blue-700 hover:bg-blue-100';

        case 'upcoming':
            return 'bg-orange-100 text-orange-700 hover:bg-orange-100';

        case 'completed':
            return 'bg-green-100 text-green-700 hover:bg-green-100';

        case 'ready-to-move':
            return 'bg-purple-100 text-purple-700 hover:bg-purple-100';

        // --- Generic Status ---
        case 'active':
            return 'bg-green-100 text-green-700 hover:bg-green-100';

        case 'pending':
            return 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100';

        case 'inactive':
            return 'bg-gray-100 text-gray-700 hover:bg-gray-100';

        // --- Default Fallback ---
        default:
            return 'bg-gray-100 text-gray-700 hover:bg-gray-100';
    }
};

export const safeValue = <T,>(value: T | null | undefined, defaultValue: T): T => {
    return value ?? defaultValue
}


// Format date
export const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    })
}


// Format dates for input fields
export const formatDateForInput = (dateString: string) => {
    if (!dateString) return ''
    return new Date(dateString).toISOString().split('T')[0]
}

export const deepFilterObjectValues = (obj: any): any => {
    const shouldFilter = (value: any): boolean => {
        if (value === null || value === undefined || value === '') return true;

        if (Array.isArray(value) && value.length === 0) return true;

        if (value && typeof value === 'object' && !Array.isArray(value)) {
            const filtered = deepFilterObjectValues(value);
            return Object.keys(filtered).length === 0;
        }

        return false;
    };

    if (Array.isArray(obj)) {
        const filteredArray = obj
            .map(item => {
                if (item && typeof item === 'object') {
                    return deepFilterObjectValues(item);
                }
                return item;
            })
            .filter(item => !shouldFilter(item));

        return filteredArray;
    }

    if (obj && typeof obj === 'object') {
        const filteredObj: any = {};

        Object.entries(obj).forEach(([key, value]) => {
            if (!shouldFilter(value)) {
                if (Array.isArray(value)) {
                    const filteredArray = deepFilterObjectValues(value);
                    if (filteredArray.length > 0) {
                        filteredObj[key] = filteredArray;
                    }
                } else if (value && typeof value === 'object') {
                    const filteredNestedObj = deepFilterObjectValues(value);
                    if (Object.keys(filteredNestedObj).length > 0) {
                        filteredObj[key] = filteredNestedObj;
                    }
                } else {
                    filteredObj[key] = value;
                }
            }
        });

        return filteredObj;
    }

    return obj;
};


// Helper function to format enums
export const formatEnum = (value: string) => {
    if (!value) return 'N/A'
    return value.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

// Get status badge variant
export const getStatusVariant = (status: string) => {
    switch (status) {
        case 'yes': return 'default'
        case 'no': return 'secondary'
        default: return 'outline'
    }
}
// Format area with unit
export const formatArea = (area: number, unit: string) => {
    if (!area) return 'N/A'
    const unitMap: Record<string, string> = {
        'sq_ft': 'sq.ft',
        'sq_yard': 'sq.yard',
        'acre': 'acre',
        'bigha': 'bigha',
        'ft': 'ft',
        'm': 'm',
        'yard': 'yard'
    }
    return `${area} ${unitMap[unit] || unit}`
}

export const setCustomMultiSelectVal = (val: any) => {
    if (val?.length > 0 && val?.[0]?._id) {
        return val?.map((res: { _id: string }) => res?._id);
    } else if (val?.length > 0) {
        return val;
    }
    return [];
};

export const formatAcceptLabel = (accept: string) => {
    return accept
        .split(",")
        .map(ext => ext.replace(".", "").toUpperCase())
        .join(", ");
};
