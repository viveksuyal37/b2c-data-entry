
import { baseApi } from '@/rtk/services/base';

export interface GeneralSettings {
    id: string
    isOptionalFieldsHidden: boolean;
}

export const generalSettingsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getGeneralSettings: builder.query<GeneralSettings, void>({
            query: () => '/general-settings',
        }),
    }),
});
export const {
    useGetGeneralSettingsQuery,
} = generalSettingsApi
