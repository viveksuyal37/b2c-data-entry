// Helper functions to convert enum values to display labels
const getEnumLabel = (value: string): string => {
    return value
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }
  
  /**
   * 
   * @param enumObject - The enum object to get the entries from
   * @returns An array of objects with the value and label of the enum
   */
  export const getEnumEntries = (enumObject: Record<string, string>) => {
    return Object.entries(enumObject).map(([key, value]) => ({
      value,
      label: getEnumLabel(value)
    }))
  }