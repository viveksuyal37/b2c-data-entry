'use client'

import { formatCurrency, formatDate, formatEnum, getStatusVariant } from '@/components/common/Additional'
import ImagePreviewModal from '@/components/common/ImagePreview'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { appendS3Base } from '@/lib/helpers/appendS3Base'
import { useGetResidentialPropertyQuery } from '@/rtk/services/residentialService'
import {
    ArrowLeft,
    Bed,
    Building2,
    Calendar,
    CheckCircle,
    DollarSign,
    Droplets,
    Edit,
    Home,
    Image as ImageIcon,
    Info,
    Mail,
    MapPin,
    Phone,
    Shield,
    Square,
    User,
    Video,
    Zap
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useState } from 'react'

export default function ResidentialPropertyViewPage() {
    const params = useParams()
    const router = useRouter()
    const propertyId = params.id as string
    const [selectedImage, setSelectedImage] = useState<string | null>(null)

    const { data: response, isLoading, error } = useGetResidentialPropertyQuery(propertyId)
    const property = response?.data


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

    if (error || !property) {
        return (
            <div className="p-8">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">Property Not Found</h1>
                    <p className="text-gray-600 mb-6">The property you're looking for doesn't exist or has been removed.</p>
                    <Button onClick={() => router.push('/properties')}>
                        <ArrowLeft className="mr-2 size-4" />
                        Back to Properties
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="p-4 md:p-8 space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" onClick={() => router.push('/properties')}>
                        <ArrowLeft className="size-5" />
                    </Button>
                    <div className="flex items-center gap-4">
                        <div className="h-16 w-16 rounded-lg overflow-hidden bg-purple-100 flex items-center justify-center">
                            {property?.images && property?.images.length > 0 ? (
                                <Image
                                    src={appendS3Base(property?.images[0])}
                                    alt="Property"
                                    width={64}
                                    height={64}
                                    className="h-16 w-16 object-cover"
                                />
                            ) : (
                                <Home className="h-8 w-8 text-purple-600" />
                            )}
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">{property?.propertyTitle}</h1>
                            <div className="flex flex-wrap items-center gap-2 mt-1">
                                <Badge variant="outline" className="capitalize">
                                    {property?.listingType}
                                </Badge>
                                <span className="text-gray-600 text-sm">•</span>
                                <span className="text-gray-600">{property?.locality?.name}</span>
                                <span className="text-gray-600 text-sm">•</span>
                                <span className="text-gray-600">{property?.city?.name}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Link href={`/properties/residential/${propertyId}/edit`}>
                        <Button>
                            <Edit className="mr-2 size-4" />
                            Edit Property
                        </Button>
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Information */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Property Images & Video */}
                    {(property?.images?.length > 0 || property?.videoUrl) && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <ImageIcon className="size-5" />
                                    Property Media
                                </CardTitle>
                            </CardHeader>

                            <CardContent className="space-y-6">

                                {/* Images */}
                                {property?.images?.length > 0 && (
                                    <div>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            {property.images.slice(0, 4).map((image, index) => (
                                                <div
                                                    key={index}
                                                    className="aspect-square rounded-lg overflow-hidden cursor-pointer relative group"
                                                    onClick={() => setSelectedImage(image)}
                                                >
                                                    <Image
                                                        src={appendS3Base(image)}
                                                        alt={`Property image ${index + 1}`}
                                                        width={200}
                                                        height={200}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                                    />

                                                    {index === 3 && property.images.length > 4 && (
                                                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                                            <span className="text-white font-semibold">
                                                                +{property.images.length - 4} more
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Video */}
                                {property?.videoUrl && (
                                    <div className="border-t pt-6">
                                        <div className="flex items-center gap-2 mb-4">
                                            <Video className="size-5 text-blue-600" />
                                            <h4 className="font-semibold text-lg">Property Video</h4>
                                        </div>

                                        <div className="p-4 bg-gray-50 rounded-xl shadow-sm flex items-center gap-4">

                                            {/* Video Thumbnail */}
                                            <div className="relative w-48 h-28 group cursor-pointer rounded-lg overflow-hidden">
                                                <video
                                                    src={appendS3Base(property.videoUrl)}
                                                    className="w-full h-full object-cover rounded-lg opacity-90 group-hover:opacity-100 transition"
                                                />

                                                {/* Play button */}
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <div className="bg-black/60 p-3 rounded-full transition group-hover:bg-black/80">
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            fill="white"
                                                            viewBox="0 0 24 24"
                                                            className="w-6 h-6"
                                                        >
                                                            <path d="M8 5v14l11-7z" />
                                                        </svg>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Video Info */}
                                            <div className="flex-1">
                                                <p className="font-semibold text-gray-800">Property Video</p>
                                                <p className="text-sm text-gray-500 truncate max-w-xs">
                                                    {property.videoUrl}
                                                </p>
                                            </div>

                                            {/* Watch video modal */}
                                            <Dialog>
                                                <DialogTrigger asChild>
                                                    <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700">
                                                        Watch Video
                                                    </Button>
                                                </DialogTrigger>

                                                <DialogContent className="max-w-3xl p-0 overflow-hidden">
                                                    <DialogTitle className="p-4 pb-0">Property Video</DialogTitle>
                                                    <div className="w-full">
                                                        <video
                                                            src={appendS3Base(property.videoUrl)}
                                                            controls
                                                            autoPlay
                                                            className="w-full h-auto rounded-b-lg"
                                                        />
                                                    </div>
                                                </DialogContent>
                                            </Dialog>
                                        </div>
                                    </div>
                                )}

                            </CardContent>
                        </Card>
                    )}


                    {/* Property Overview */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Info className="size-5" />
                                Property Overview
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                                    <div className="p-2 bg-blue-100 rounded">
                                        <Home className="size-4 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Property Type</p>
                                        <p className="font-semibold text-gray-900">{formatEnum(property?.propertySubType ?? '')}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                                    <div className="p-2 bg-green-100 rounded">
                                        <Bed className="size-4 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">BHK</p>
                                        <p className="font-semibold text-gray-900">{formatEnum(property?.bhk ?? '')}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                                    <div className="p-2 bg-purple-100 rounded">
                                        <Square className="size-4 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Carpet Area</p>
                                        <p className="font-semibold text-gray-900">{property?.carpetArea} sq.ft</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
                                    <div className="p-2 bg-orange-100 rounded">
                                        <Calendar className="size-4 text-orange-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Age of Property</p>
                                        <p className="font-semibold text-gray-900">{property?.ageOfProperty} years</p>
                                    </div>
                                </div>
                            </div>

                            <Separator className="my-6" />

                            {/* Detailed Information */}
                            <div className="space-y-6">
                                {/* Description */}
                                {property?.description && (
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                                        <p className="text-gray-700 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">
                                            {property?.description}
                                        </p>
                                    </div>
                                )}

                                {/* Property Details Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <h4 className="font-medium text-gray-900">Property Specifications</h4>
                                        <div className="space-y-3">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Bedrooms</span>
                                                <span className="font-medium">{property?.bedrooms}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Bathrooms</span>
                                                <span className="font-medium">{property?.bathrooms}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Balconies</span>
                                                <span className="font-medium">{property?.balconies}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Built-up Area</span>
                                                <span className="font-medium">{property?.builtupArea} sq.ft</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Saleable Area</span>
                                                <span className="font-medium">{property?.saleableArea} sq.ft</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <h4 className="font-medium text-gray-900">Building Details</h4>
                                        <div className="space-y-3">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Floor No</span>
                                                <span className="font-medium">{property?.floorNo} / {property?.totalFloors}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Flat No</span>
                                                <span className="font-medium">{property?.flatNo}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Year Built</span>
                                                <span className="font-medium">{property?.yearBuilt}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Passenger Lifts</span>
                                                <span className="font-medium">{property?.passengerLifts}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Service Lifts</span>
                                                <span className="font-medium">{property?.serviceLifts}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Additional Details */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Facing</span>
                                            <span className="font-medium">{formatEnum(property?.facing ?? '')}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Furnishing Status</span>
                                            <span className="font-medium">{formatEnum(property?.furnishingStatus)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Servant Room</span>
                                            <Badge variant={getStatusVariant(property?.hasServantRoom)}>
                                                {property?.hasServantRoom === 'yes' ? 'Available' : 'Not Available'}
                                            </Badge>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Number of Staircase</span>
                                            <span className="font-medium">{property?.numberOfStaircase}</span>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Parking Available</span>
                                            <Badge variant={getStatusVariant(property?.isParkingAvailable)}>
                                                {property?.isParkingAvailable === 'yes' ? 'Yes' : 'No'}
                                            </Badge>
                                        </div>
                                        {property?.parkingDetails && property?.parkingDetails.length > 0 && (
                                            <div>
                                                <h5 className="font-medium text-gray-900 mb-2">Parking Details</h5>
                                                {property?.parkingDetails.map((parking, index) => (
                                                    <div key={index} className="bg-gray-50 p-3 rounded-lg mb-2">
                                                        <div className="grid grid-cols-2 gap-2 text-sm">
                                                            <div>
                                                                <span className="text-gray-600">Type:</span> {formatEnum(parking.parkingType)}
                                                            </div>
                                                            <div>
                                                                <span className="text-gray-600">Free:</span> {parking.isFreeParking === 'yes' ? 'Yes' : 'No'}
                                                            </div>
                                                            <div>
                                                                <span className="text-gray-600">Vehicles:</span> {parking.numberOfVehicles}
                                                            </div>
                                                            <div>
                                                                <span className="text-gray-600">Vehicle Type:</span> {formatEnum(parking.vehicleType)}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Amenities */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Amenities & Features</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Society Amenities */}
                                {property?.societyAmenities?.length > 0 && (
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                                            <Building2 className="size-4" />
                                            Society Amenities
                                        </h4>
                                        <div className="grid grid-cols-2 gap-2">
                                            {property?.societyAmenities.map((amenity, index) => (
                                                <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                                                    <CheckCircle className="size-3 text-green-500" />
                                                    <span className="text-sm capitalize">{amenity.replace(/-/g, ' ')}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Property Features */}
                                {property?.propertyFeatures?.length > 0 && (
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                                            <Home className="size-4" />
                                            Property Features
                                        </h4>
                                        <div className="grid grid-cols-2 gap-2">
                                            {property?.propertyFeatures.map((feature, index) => (
                                                <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                                                    <CheckCircle className="size-3 text-blue-500" />
                                                    <span className="text-sm capitalize">{feature.replace(/-/g, ' ')}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Utilities */}
                            <div className="border-t pt-6">
                                <h4 className="font-medium text-gray-900 mb-4">Utilities</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <Zap className="size-4 text-yellow-500" />
                                            <div>
                                                <p className="font-medium">Power Backup</p>
                                                <p className="text-sm text-gray-500">{formatEnum(property?.powerBackupOption)}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <Droplets className="size-4 text-blue-500" />
                                            <div>
                                                <p className="font-medium">Water Availability</p>
                                                <p className="text-sm text-gray-500">{formatEnum(property?.waterAvailability)}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Additional Features */}
                            {property?.additionalFeatures && (
                                <div className="border-t pt-6">
                                    <h4 className="font-medium text-gray-900 mb-2">Additional Features</h4>
                                    <p className="text-gray-700 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">
                                        {property?.additionalFeatures}
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Ownership & Legal */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="size-5" />
                                Ownership & Legal Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <h4 className="font-medium text-gray-900">Ownership Information</h4>
                                    <div className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Ownership Type</span>
                                            <span className="font-medium">{formatEnum(property?.ownershipType ?? '')}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Possession Status</span>
                                            <span className="font-medium">{formatEnum(property?.possessionStatus)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Age of Ownership</span>
                                            <span className="font-medium">{property?.ageOfOwnership} years</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Posted By</span>
                                            <span className="font-medium">{formatEnum(property?.postedBy)}</span>
                                        </div>
                                    </div>

                                    {property?.ownerName && (
                                        <div className="pt-4 border-t">
                                            <h5 className="font-medium text-gray-900 mb-2">Owner Details</h5>
                                            <div className="space-y-2">
                                                <p><span className="text-gray-600">Name:</span> {property?.ownerName}</p>
                                                {property?.ownerAddress && (
                                                    <p><span className="text-gray-600">Address:</span> {property?.ownerAddress}</p>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-4">
                                    <h4 className="font-medium text-gray-900">Legal Information</h4>
                                    <div className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Occupancy Certificate</span>
                                            <Badge variant={getStatusVariant(property?.occupancyCertificate ?? '')}>
                                                {property?.occupancyCertificate === 'yes' ? 'Available' : 'Not Available'}
                                            </Badge>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Transfer Charges Applicable</span>
                                            <Badge variant={getStatusVariant(property?.isTransferChargesApplicable)}>
                                                {property?.isTransferChargesApplicable === 'yes' ? 'Yes' : 'No'}
                                            </Badge>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Pre-Rented/Pre-Leased</span>
                                            <Badge variant={getStatusVariant(property?.isPreRentedOrLeased ?? "")}>
                                                {property?.isPreRentedOrLeased === 'yes' ? 'Yes' : 'No'}
                                            </Badge>
                                        </div>
                                    </div>

                                    {/* Leasehold Details */}
                                    {property?.ownershipType === 'leasehold' && property?.listingType === 'sale' && (
                                        <div className="pt-4 border-t">
                                            <h5 className="font-medium text-gray-900 mb-2">Leasehold Details</h5>
                                            <div className="space-y-2">
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Renewal Status</span>
                                                    <span className="font-medium">{formatEnum(property?.renewalStatus ?? '')}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Lease Duration</span>
                                                    <span className="font-medium">{property?.leaseDuration} years</span>
                                                </div>
                                                {property?.leaseholdExpiryDate && (
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-600">Expiry Date</span>
                                                        <span className="font-medium">{formatDate(property?.leaseholdExpiryDate)}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Pricing Card */}
                    <Card >
                        <CardHeader className="bg-linear-to-r from-purple-50 to-blue-50">
                            <CardTitle className="flex items-center gap-2 mb-3">
                                <DollarSign className="size-5" />
                                Pricing Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Sale Details */}
                            {property?.listingType === 'sale' && (
                                <>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <p className="text-sm text-gray-600">Expected Price</p>
                                                <p className="text-2xl font-bold text-green-600">{formatCurrency(property?.expectedPrice)}</p>
                                            </div>
                                            <Badge variant="outline" className="text-green-600 border-green-200">
                                                For Sale
                                            </Badge>
                                        </div>
                                        <Separator />
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Booking Amount</span>
                                                <span className="font-medium">{formatCurrency(property?.bookingAmount)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Brokerage</span>
                                                <span className="font-medium">{property?.brokerage ? `${property?.brokerage}%` : 'N/A'}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Stamp Duty & Registration</span>
                                                <Badge variant={getStatusVariant(property?.stampDutyAndRegistrationExpense)}>
                                                    {property?.stampDutyAndRegistrationExpense === 'yes' ? 'Included' : 'Excluded'}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* Rent Details */}
                            {property?.listingType === 'rent' && (
                                <>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <p className="text-sm text-gray-600">Monthly Rent</p>
                                                <p className="text-2xl font-bold text-blue-600">{formatCurrency(property?.monthlyRent)}</p>
                                            </div>
                                            <Badge variant="outline" className="text-blue-600 border-blue-200">
                                                For Rent
                                            </Badge>
                                        </div>
                                        <Separator />
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Security Amount</span>
                                                <span className="font-medium">{formatCurrency(property?.securityAmount)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Lock-in Period</span>
                                                <span className="font-medium">{property?.lockInPeriod} months</span>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* Common Pricing Details */}
                            <div className="space-y-2 pt-4 border-t">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Price Negotiable</span>
                                    <Badge variant={property?.isPriceNegotiable === 'yes' ? 'default' : 'secondary'}>
                                        {property?.isPriceNegotiable === 'yes' ? 'Yes' : 'No'}
                                    </Badge>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Maintenance Charges</span>
                                    <div className="text-right">
                                        {property?.isMaintenanceChargesIncluded === 'yes' ? (
                                            <>
                                                <p className="font-medium">Included</p>
                                                <p className="text-xs text-gray-500">{formatCurrency(property?.maintenanceCharge)} / {property?.maintenanceFrequency}</p>
                                            </>
                                        ) : (
                                            <Badge variant="secondary">Not Included</Badge>
                                        )}
                                    </div>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Consent of Brokers</span>
                                    <Badge variant={getStatusVariant(property?.consentOfBrokers)}>
                                        {property?.consentOfBrokers === 'yes' ? 'Yes' : 'No'}
                                    </Badge>
                                </div>
                            </div>

                            {/* Price Includes */}
                            {property?.priceIncludes && property?.priceIncludes.length > 0 && (
                                <div className="pt-4 border-t">
                                    <h4 className="font-medium text-gray-900 mb-2">Price Includes</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {property?.priceIncludes.map((item, index) => (
                                            <Badge key={index} variant="secondary" className="capitalize">
                                                {item.replace(/-/g, ' ')}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Location Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MapPin className="size-5" />
                                Location
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-3">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Locality</label>
                                    <p className="text-gray-900">{property?.locality?.name}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">City</label>
                                    <p className="text-gray-900">{property?.city?.name}</p>
                                </div>
                                {property?.nearbyLandmark && (
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Nearby Landmark</label>
                                        <p className="text-gray-900">{property?.nearbyLandmark}</p>
                                    </div>
                                )}

                            </div>
                        </CardContent>
                    </Card>
                    {property?.project && (
                        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">
                                Project Details
                            </h2>

                            {/* Project Basic Info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-xs uppercase font-medium text-gray-500">Project Name</p>
                                    <p className="text-gray-900 font-medium">{property.project.projectName}</p>
                                </div>

                                <div>
                                    <p className="text-xs uppercase font-medium text-gray-500">Tagline</p>
                                    <p className="text-gray-700 italic">{property.project.tagline}</p>
                                </div>

                                <div className="md:col-span-2">
                                    <p className="text-xs uppercase font-medium text-gray-500">Description</p>
                                    <p className="text-gray-800 leading-relaxed mt-1">
                                        {property.project.description}
                                    </p>
                                </div>
                            </div>

                            <hr className="my-6" />

                            {/* Project Meta Info */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <p className="text-xs uppercase font-medium text-gray-500">Project Type</p>
                                    <p className="text-gray-900">{property.project.projectType}</p>
                                </div>

                                <div>
                                    <p className="text-xs uppercase font-medium text-gray-500">Status</p>
                                    <span className="inline-block bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm">
                                        {property.project.projectStatus}
                                    </span>
                                </div>

                                <div>
                                    <p className="text-xs uppercase font-medium text-gray-500">RERA No.</p>
                                    <p className="text-gray-900">{property.project.reraNumber}</p>
                                </div>

                                <div>
                                    <p className="text-xs uppercase font-medium text-gray-500">Launch Date</p>
                                    <p className="text-gray-900">{property.project.launchDate}</p>
                                </div>

                                <div>
                                    <p className="text-xs uppercase font-medium text-gray-500">Possession Date</p>
                                    <p className="text-gray-900">{property.project.possessionDate}</p>
                                </div>
                            </div>

                            <hr className="my-6" />

                            {/* Address Section */}
                            <h3 className="text-md font-semibold text-gray-900 mb-4">Location</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-xs uppercase font-medium text-gray-500">Address</p>
                                    <p className="text-gray-900">{property.project.projectAddress}</p>
                                </div>

                                <div>
                                    <p className="text-xs uppercase font-medium text-gray-500">Landmark</p>
                                    <p className="text-gray-900">{property.project.landmark}</p>
                                </div>

                                {/* <div>
                                    <p className="text-xs uppercase font-medium text-gray-500">Locality</p>
                                    <p className="text-gray-900">{property.project.locality}</p>
                                </div> */}

                                <div>
                                    <p className="text-xs uppercase font-medium text-gray-500">Pincode</p>
                                    <p className="text-gray-900">{property.project.pincode}</p>
                                </div>
                            </div>

                        </div>
                    )}
                    {property?.projectName && (
                        <div className="mt-6 rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
                            <div className="flex justify-center mb-3">
                                <div className="h-12 w-12 rounded-full bg-gray-200 flex items-center justify-center">
                                    <svg
                                        className="h-6 w-6 text-gray-500"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M3 7v10a4 4 0 004 4h10a4 4 0 004-4V7a4 4 0 00-4-4H7a4 4 0 00-4 4z"
                                        />
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M8 11h8M8 15h5"
                                        />
                                    </svg>
                                </div>
                            </div>

                            <h3 className="text-lg font-semibold text-gray-800">
                                Project Not Fully Created
                            </h3>

                            <p className="text-gray-600 text-sm mt-1 max-w-lg mx-auto">
                                This property was created using the project name:
                                <span className="font-semibold text-gray-800"> "{property?.projectName}" </span>.
                                However, there is no actual project record linked yet.
                                You can create the project Now.
                            </p>

                            <div className="mt-4">
                                <button
                                    onClick={() =>
                                        router.push(`/projects/add?projectName=${encodeURIComponent(property?.projectName ?? '')}`)
                                    }
                                    className="px-4 py-2 cursor-pointer bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700"
                                >
                                    Add Project Information
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Quick Info Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Property Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-3">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Property ID</label>
                                    <p className="text-gray-900 font-mono text-sm truncate">{property?.id}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Created By</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <User className="size-4 text-gray-400" />
                                        <span className="text-gray-900">{property?.creator?.name}</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Created Date</label>
                                    <p className="text-gray-900 text-sm">{formatDate(property?.createdAt)}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Last Updated</label>
                                    <p className="text-gray-900 text-sm">{formatDate(property?.updatedAt)}</p>
                                </div>
                            </div>

                            {/* Contact Info */}
                            {property?.project && (
                                <div className="pt-4 border-t">
                                    <h4 className="font-medium text-gray-900 mb-2">Project Contact</h4>
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <Phone className="size-4 text-gray-400" />
                                            <span className="text-sm">{property?.project.salesNumber}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Mail className="size-4 text-gray-400" />
                                            <span className="text-sm">{property?.project.salesEmail}</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Image Preview Modal */}
            <ImagePreviewModal
                image={selectedImage}
                onClose={() => setSelectedImage(null)}
            />
        </div>
    )
}