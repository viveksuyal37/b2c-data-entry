'use client'
import PropertyView from '@/components/property-form/view/propertyView'
import { PropertyCategory } from '@/enums'
import { useGetResidentialPropertyQuery } from '@/rtk/services/residentialService'
import { useParams } from 'next/navigation'

const ResidentialPropertyViewPage = () => {
    const params = useParams()
    const propertyId = params.id as string
    const { data: response, isLoading, error } = useGetResidentialPropertyQuery(propertyId)

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background w-full flex items-center justify-center">
                <div className="text-center">Loading property details...</div>
            </div>
        )
    }

    if (error || !response?.success) {
        return (
            <div className="min-h-screen bg-background w-full flex items-center justify-center">
                <div className="text-center text-red-500">Error loading property details</div>
            </div>
        )
    }

    return (
        <PropertyView propertyData={response.data} propertyType={PropertyCategory?.RESIDENTIAL} />
    )
}

export default ResidentialPropertyViewPage