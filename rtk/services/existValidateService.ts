import { Builder } from "@/entities/builder.entity";
import { baseApi } from "@/rtk/services/base";

export interface ExistsResponse {
    exists: boolean;
}

export interface BrokerExistsQuery {
    email?: string;
    agencyName?: string;
}

export interface BuilderExistsQuery {
    email?: string;
    pan?: string;
    gst?: string;
    cin?: string;
}
export const existValidate = baseApi.injectEndpoints({
    endpoints: (build) => ({
        checkBrokerExists: build.query<ExistsResponse, BrokerExistsQuery>({
            query: ({ email, agencyName }) => {
                const params = new URLSearchParams();
                if (email) params.append('email', email);
                if (agencyName) params.append('agencyName', agencyName);

                return {
                    url: `/exists/brokers?${params.toString()}`,
                    method: 'GET',
                };
            },
        }),
        checkBuilderExists: build.query<ExistsResponse, BuilderExistsQuery>({
            query: ({ email, pan, gst, cin }) => {
                const params = new URLSearchParams();
                if (email) params.append('email', email);
                if (pan) params.append('pan', pan);
                if (gst) params.append('gst', gst);
                if (cin) params.append('cin', cin);

                return {
                    url: `/exists/builders?${params.toString()}`,
                    method: 'GET',
                };
            },
        }),
    }),
});

export const {
    useLazyCheckBrokerExistsQuery,
    useLazyCheckBuilderExistsQuery
} = existValidate;
