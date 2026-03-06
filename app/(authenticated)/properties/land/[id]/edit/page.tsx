'use client'

import { EditPropertyForm } from '@/components/property-form/EditProperties'
import { useGetLandPropertyQuery } from '@/rtk/services/landService'
import { useParams, useRouter } from 'next/navigation'
import { toast } from 'sonner'

export default function EditLandPropertyPage() {
    const params = useParams()
    const router = useRouter()
    const propertyId = params.id as string

    const { data: propertyResponse, isLoading, error } = useGetLandPropertyQuery(propertyId)

    if (isLoading) {
        return (
            <div className="p-8">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-64 bg-gray-200 rounded"></div>
                </div>
            </div>
        )
    }

    if (error || !propertyResponse?.data) {
        toast.error('Property not found')
        router.push('/properties')
        return null
    }

    return (
        <EditPropertyForm
            propertyId={propertyId}
            mode="land"
            propertyData={propertyResponse.data}
            onCancel={() => router.push(`/properties/land/${propertyId}`)}
        />
    )
}