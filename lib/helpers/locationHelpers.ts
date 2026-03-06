import { LocationsResponse } from "@/rtk/services/locationService";

// Generic option interface for SearchSelect component
export interface SelectOption {
  _id: string;
  name: string;
}

/**
 * Converts location states to SearchSelect options
 * @param locationsData - The locations response data
 * @returns Array of state options for SearchSelect
 */
export const prepareStateOptions = (locationsData?: LocationsResponse): SelectOption[] => {
  if (!locationsData?.data) return [];
  
  return locationsData.data.map(state => ({
    _id: state.id,
    name: state.name
  }));
};

/**
 * Converts cities of a specific state to SearchSelect options
 * @param locationsData - The locations response data
 * @param stateId - The selected state ID
 * @returns Array of city options for SearchSelect
 */
export const prepareCityOptions = (
  locationsData?: LocationsResponse, 
  stateId?: string
): SelectOption[] => {
  if (!locationsData?.data || !stateId) return [];
  
  const selectedState = locationsData.data.find(state => state.id === stateId);
  if (!selectedState) return [];
  
  return selectedState.cities.map(city => ({
    _id: city.id,
    name: city.name
  }));
};

/**
 * Gets the state name by ID
 * @param locationsData - The locations response data
 * @param stateId - The state ID
 * @returns State name or empty string
 */
export const getStateName = (locationsData?: LocationsResponse, stateId?: string): string => {
  if (!locationsData?.data || !stateId) return '';
  
  const state = locationsData.data.find(s => s.id === stateId);
  return state?.name || '';
};

/**
 * Gets the city name by state ID and city ID
 * @param locationsData - The locations response data
 * @param stateId - The state ID
 * @param cityId - The city ID
 * @returns City name or empty string
 */
export const getCityName = (
  locationsData?: LocationsResponse, 
  stateId?: string, 
  cityId?: string
): string => {
  if (!locationsData?.data || !stateId || !cityId) return '';
  
  const state = locationsData.data.find(s => s.id === stateId);
  if (!state) return '';
  
  const city = state.cities.find(c => c.id === cityId);
  return city?.name || '';
};
