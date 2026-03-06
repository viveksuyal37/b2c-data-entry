'use client'

import { formatArea, formatCurrency, formatDate, formatEnum, getStatusVariant } from '@/components/common/Additional'
import ImagePreviewModal from '@/components/common/ImagePreview'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { appendS3Base } from '@/lib/helpers/appendS3Base'
import { useGetCommercialPropertyQuery } from '@/rtk/services/commercialService'
import {
  ArrowLeft,
  Briefcase,
  Building,
  Building2,
  Car,
  Check,
  CheckCircle,
  Coffee,
  DollarSign,
  DollarSign as DollarSignIcon,
  DoorClosed,
  Droplets,
  Edit,
  FileCheck,
  FileText,
  Home,
  Image as ImageIcon,
  Layers,
  Lock,
  MapPin,
  Monitor,
  Package,
  ParkingCircle,
  Percent,
  Shield,
  Square,
  Unlock,
  User,
  Users,
  Video,
  Zap
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useState } from 'react'

export default function CommercialPropertyViewPage() {
  const params = useParams()
  const router = useRouter()
  const propertyId = params.id as string
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('overview')

  const { data: response, isLoading, error } = useGetCommercialPropertyQuery(propertyId)
  const property = response?.data
  console.log('property', property)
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
            <div className="h-16 w-16 rounded-lg overflow-hidden bg-blue-100 flex items-center justify-center">
              {property?.images && property?.images.length > 0 ? (
                <Image
                  src={appendS3Base(property?.images[0])}
                  alt="Property"
                  width={64}
                  height={64}
                  className="h-16 w-16 object-cover"
                />
              ) : (
                <Building2 className="h-8 w-8 text-blue-600" />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{property?.propertyTitle}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <Badge variant="outline" className="capitalize">
                  {formatEnum(property?.propertySubType)}
                </Badge>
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
          <Link href={`/properties/commercial/${propertyId}/edit`}>
            <Button>
              <Edit className="mr-2 size-4" />
              Edit Property
            </Button>
          </Link>
        </div>
      </div>

      {/* Quick Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-linear-to-r from-blue-50 to-cyan-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Area</p>
              <p className="text-xl font-bold text-gray-900">{formatArea(property?.sellableArea, property?.sellableAreaUnit)}</p>
            </div>
            <Square className="size-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-linear-to-r from-purple-50 to-pink-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Floor</p>
              <p className="text-xl font-bold text-gray-900">{property?.yourFloor} of {property?.totalFloors}</p>
            </div>
            <Layers className="size-8 text-purple-500" />
          </div>
        </div>
        <div className="bg-linear-to-r from-green-50 to-emerald-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Seating Capacity</p>
              <p className="text-xl font-bold text-gray-900">{property?.numberOfSeats || 'N/A'}</p>
            </div>
            <Users className="size-8 text-green-500" />
          </div>
        </div>
        <div className="bg-linear-to-r from-orange-50 to-amber-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Parking</p>
              <p className="text-xl font-bold text-gray-900">
                {property?.isParkingAvailable === 'yes' ? 'Available' : 'Not Available'}
              </p>
            </div>
            <Car className="size-8 text-orange-500" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tabs for different sections */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid grid-cols-4 mb-6">
              <TabsTrigger value="overview" className="flex items-center gap-2">
                <Home className="size-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="amenities" className="flex items-center gap-2">
                <CheckCircle className="size-4" />
                Amenities
              </TabsTrigger>
              <TabsTrigger value="pricing" className="flex items-center gap-2">
                <DollarSign className="size-4" />
                Pricing
              </TabsTrigger>
              <TabsTrigger value="legal" className="flex items-center gap-2">
                <FileCheck className="size-4" />
                Legal
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Images & Video */}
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


              {/* Property Description */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="size-5" />
                    Property Description
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {property?.description ? (
                    <div className="prose max-w-none">
                      <p className="text-gray-700 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">
                        {property?.description}
                      </p>
                    </div>
                  ) : (
                    <p className="text-gray-500 italic">No description provided</p>
                  )}
                </CardContent>
              </Card>

              {/* Property Specifications */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="size-5" />
                    Property Specifications
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left Column */}
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900 flex items-center gap-2">
                        <Square className="size-4" />
                        Area Details
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Sellable Area</span>
                          <span className="font-semibold">{formatArea(property?.sellableArea, property?.sellableAreaUnit)}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Carpet Area</span>
                          <span className="font-semibold">{formatArea(property?.carpetArea, property?.carpetAreaUnit)}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Total Floors</span>
                          <span className="font-semibold">{property?.totalFloors}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Your Floor</span>
                          <span className="font-semibold">{property?.yourFloor}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900 flex items-center gap-2">
                        <Building2 className="size-4" />
                        Building Features
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Passenger Lifts</span>
                          <span className="font-semibold">{property?.passengerLifts || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Service Lifts</span>
                          <span className="font-semibold">{property?.serviceLifts || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Number of Staircase</span>
                          <span className="font-semibold">{property?.numberOfStaircase || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Conference Rooms</span>
                          <span className="font-semibold">{property?.conferenceRooms || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Office Configuration */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Briefcase className="size-5" />
                    Office Configuration
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-linear-to-br from-blue-50 to-cyan-50 p-4 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Users className="size-5 text-blue-600" />
                        <div>
                          <p className="text-sm text-gray-600">Number of Seats</p>
                          <p className="text-2xl font-bold text-gray-900">{property?.numberOfSeats || '0'}</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-linear-to-br from-green-50 to-emerald-50 p-4 rounded-lg">
                      <div className="flex items-center gap-3">
                        <DoorClosed className="size-5 text-green-600" />
                        <div>
                          <p className="text-sm text-gray-600">Number of Cabins</p>
                          <p className="text-2xl font-bold text-gray-900">{property?.numberOfCabins || '0'}</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-linear-to-br from-purple-50 to-pink-50 p-4 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Users className="size-5 text-purple-600" />
                        <div>
                          <p className="text-sm text-gray-600">Meeting Rooms</p>
                          <p className="text-2xl font-bold text-gray-900">{property?.numberOfMeetingRooms || '0'}</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-linear-to-br from-orange-50 to-amber-50 p-4 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Droplets className="size-5 text-orange-600" />
                        <div>
                          <p className="text-sm text-gray-600">Washrooms</p>
                          <p className="text-2xl font-bold text-gray-900">
                            {(property?.privateWashrooms ?? 0) + (property?.publicWashrooms ?? 0)}
                          </p>

                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator className="my-6" />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex items-center gap-4 p-4 rounded-xl border bg-white shadow-sm">
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                        🚻
                      </div>
                      <div>
                        <h4 className="text-gray-600 text-sm">Private Washrooms</h4>
                        <p className="text-xl font-bold text-gray-900">
                          {property?.privateWashrooms ?? '0'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 p-4 rounded-xl border bg-white shadow-sm">
                      <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                        🚾
                      </div>
                      <div>
                        <h4 className="text-gray-600 text-sm">Public Washrooms</h4>
                        <p className="text-xl font-bold text-gray-900">
                          {property?.publicWashrooms ?? '0'}
                        </p>
                      </div>
                    </div>
                  </div>

                </CardContent>
              </Card>
            </TabsContent>

            {/* Amenities Tab */}
            <TabsContent value="amenities" className="space-y-6">
              {/* Utilities */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="size-5" />
                    Utilities
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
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
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <ParkingCircle className="size-4 text-gray-500" />
                          <div>
                            <p className="font-medium">Parking</p>
                            <p className="text-sm text-gray-500">
                              {property?.isParkingAvailable === 'yes' ? 'Available' : 'Not Available'}
                            </p>
                          </div>
                        </div>
                      </div>
                      {property?.brokerageOption && (
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <Percent className="size-4 text-purple-500" />
                            <div>
                              <p className="font-medium">Brokerage Option</p>
                              <p className="text-sm text-gray-500">{property?.brokerageOption}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Amenities Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Infrastructure Amenities */}
                {property?.infrastructureAmenities?.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Building className="size-5" />
                        Infrastructure Amenities
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 gap-2">
                        {property?.infrastructureAmenities.map((amenity, index) => (
                          <div key={index} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded">
                            <CheckCircle className="size-4 text-green-500" />
                            <span className="text-sm capitalize">{amenity.replace(/-/g, ' ')}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Security Amenities */}
                {property?.securityAmenities?.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Shield className="size-5" />
                        Security Amenities
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 gap-2">
                        {property?.securityAmenities.map((amenity, index) => (
                          <div key={index} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded">
                            <CheckCircle className="size-4 text-blue-500" />
                            <span className="text-sm capitalize">{amenity.replace(/-/g, ' ')}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Tech Amenities */}
                {property?.techAmenities?.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Monitor className="size-5" />
                        Tech Amenities
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 gap-2">
                        {property?.techAmenities.map((amenity, index) => (
                          <div key={index} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded">
                            <CheckCircle className="size-4 text-purple-500" />
                            <span className="text-sm capitalize">{amenity.replace(/-/g, ' ')}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Comfort Amenities */}
                {property?.comfortAmenities?.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Coffee className="size-5" />
                        Comfort Amenities
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 gap-2">
                        {property?.comfortAmenities.map((amenity, index) => (
                          <div key={index} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded">
                            <CheckCircle className="size-4 text-orange-500" />
                            <span className="text-sm capitalize">{amenity.replace(/-/g, ' ')}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Additional Features */}
              {property?.additionalFeatures && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="size-5" />
                      Additional Features
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">
                      {property?.additionalFeatures}
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Pricing Tab */}
            <TabsContent value="pricing" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSignIcon className="size-5" />
                    Pricing Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Main Price Display */}
                    <div className="bg-linear-to-r from-blue-50 to-purple-50 p-6 rounded-lg">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Listing Type</p>
                          <h3 className="text-2xl font-bold text-gray-900 capitalize">
                            {property?.listingType === 'sale' ? 'For Sale' : 'For Rent'}
                          </h3>
                        </div>
                        <div className="text-right">
                          {property?.listingType === 'sale' ? (
                            <>
                              <p className="text-sm text-gray-600">Expected Price</p>
                              <p className="text-3xl font-bold text-green-600">{formatCurrency(property?.expectedPrice)}</p>
                            </>
                          ) : (
                            <>
                              <p className="text-sm text-gray-600">Monthly Rent</p>
                              <p className="text-3xl font-bold text-blue-600">{formatCurrency(property?.monthlyRent)}</p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Detailed Pricing */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h4 className="font-medium text-gray-900">Transaction Details</h4>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                            <span className="text-gray-600">Booking Amount</span>
                            <span className="font-semibold">{formatCurrency(property?.bookingAmount)}</span>
                          </div>
                          <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                            <span className="text-gray-600">Brokerage</span>
                            <span className="font-semibold">
                              {property?.brokerage ? `${property?.brokerage}%` : 'N/A'}
                            </span>
                          </div>
                          <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                            <span className="text-gray-600">Security Amount</span>
                            <span className="font-semibold">{formatCurrency(property?.securityAmount)}</span>
                          </div>
                          {property?.listingType === 'rent' && (
                            <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                              <span className="text-gray-600">Lock-in Period</span>
                              <span className="font-semibold">{property?.lockInPeriod} months</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="font-medium text-gray-900">Charges & Fees</h4>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                            <span className="text-gray-600">Maintenance Charges</span>
                            <div className="text-right">
                              {property?.isMaintenanceChargesIncluded === 'yes' ? (
                                <>
                                  <p className="font-semibold">Included</p>
                                  <p className="text-sm text-gray-500">
                                    {formatCurrency(property?.maintenanceCharge)} / {property?.maintenanceFrequency}
                                  </p>
                                </>
                              ) : (
                                <Badge variant="secondary">Not Included</Badge>
                              )}
                            </div>
                          </div>
                          <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                            <span className="text-gray-600">Consent of Brokers</span>
                            <Badge variant={getStatusVariant(property?.consentOfBrokers)}>
                              {property?.consentOfBrokers === 'yes' ? 'Required' : 'Not Required'}
                            </Badge>
                          </div>
                          <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                            <span className="text-gray-600">UPS/Inverter Charges</span>
                            <Badge variant={getStatusVariant(property?.upsInverterChargesIncluded ?? "")}>
                              {property?.upsInverterChargesIncluded === 'yes' ? 'Included' : 'Excluded'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Price Includes */}
                    {property?.priceIncludes && property?.priceIncludes.length > 0 && (
                      <div className="border-t pt-6">
                        <h4 className="font-medium text-gray-900 mb-3">Price Includes</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                          {property?.priceIncludes.map((item, index) => (
                            <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                              <Check className="size-3 text-green-500" />
                              <span className="text-sm capitalize">{item.replace(/-/g, ' ')}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Price Negotiable */}
                    <div className="flex items-center justify-between p-4 bg-linear-to-r from-gray-50 to-gray-100 rounded-lg">
                      <div className="flex items-center gap-3">
                        {property?.isPriceNegotiable === 'yes' ? (
                          <Unlock className="size-5 text-green-500" />
                        ) : (
                          <Lock className="size-5 text-red-500" />
                        )}
                        <div>
                          <p className="font-medium">Price Negotiable</p>
                          <p className="text-sm text-gray-500">
                            {property?.isPriceNegotiable === 'yes' ? 'Price is negotiable' : 'Price is fixed'}
                          </p>
                        </div>
                      </div>
                      <Badge variant={property?.isPriceNegotiable === 'yes' ? 'default' : 'secondary'}>
                        {property?.isPriceNegotiable === 'yes' ? 'Yes' : 'No'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Legal Tab */}
            <TabsContent value="legal" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="size-5" />
                    Ownership & Legal Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Ownership Details */}
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900">Ownership Details</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Ownership Type</span>
                          <span className="font-semibold">{formatEnum(property?.ownershipType ?? "")}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Possession Status</span>
                          <span className="font-semibold">{formatEnum(property?.possessionStatus)}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Age of Ownership</span>
                          <span className="font-semibold">{property?.ageOfOwnership} years</span>
                        </div>
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Posted By</span>
                          <span className="font-semibold">{formatEnum(property?.postedBy)}</span>
                        </div>
                      </div>

                      {/* Owner Details */}
                      {property?.ownerName && (
                        <div className="pt-4 border-t">
                          <h5 className="font-medium text-gray-900 mb-2">Owner Details</h5>
                          <div className="space-y-2 p-3 bg-gray-50 rounded">
                            <p><span className="text-gray-600">Name:</span> {property?.ownerName}</p>
                            {property?.ownerAddress && (
                              <p><span className="text-gray-600">Address:</span> {property?.ownerAddress}</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Legal Details */}
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900">Legal Details</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Transfer Charges</span>
                          <Badge variant={getStatusVariant(property?.isTransferChargesApplicable)}>
                            {property?.isTransferChargesApplicable === 'yes' ? 'Applicable' : 'Not Applicable'}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Occupancy Certificate</span>
                          <Badge variant={getStatusVariant(property?.occupancyCertificate ?? "")}>
                            {property?.occupancyCertificate === 'yes' ? 'Available' : 'Not Available'}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Pre-Rented/Pre-Leased</span>
                          <Badge variant={getStatusVariant(property?.isPreRentedOrLeased ?? '')}>
                            {property?.isPreRentedOrLeased === 'yes' ? 'Yes' : 'No'}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Tax & Gov Charges</span>
                          <Badge variant={getStatusVariant(property?.taxAndGovChargesIncluded ?? '')}>
                            {property?.taxAndGovChargesIncluded === 'yes' ? 'Included' : 'Excluded'}
                          </Badge>
                        </div>
                      </div>

                      {/* Leasehold Details */}
                      {property?.ownershipType === 'leasehold' && property?.listingType === 'sale' && (
                        <div className="pt-4 border-t">
                          <h5 className="font-medium text-gray-900 mb-2">Leasehold Details</h5>
                          <div className="space-y-2 p-3 bg-gray-50 rounded">
                            {property?.renewalStatus && (
                              <div className="flex justify-between">
                                <span className="text-gray-600">Renewal Status</span>
                                <span className="font-medium">{formatEnum(property?.renewalStatus)}</span>
                              </div>
                            )}
                            {property?.leaseDuration && (
                              <div className="flex justify-between">
                                <span className="text-gray-600">Lease Duration</span>
                                <span className="font-medium">{property?.leaseDuration} years</span>
                              </div>
                            )}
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
            </TabsContent>
          </Tabs>
        </div>


        {/* Sidebar */}
        <div className="space-y-6">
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
          {/* Location Card */}
          <Card>
            <CardHeader className="bg-linear-to-r from-blue-50 to-cyan-50">
              <CardTitle className="flex items-center gap-2 mb-3">
                <MapPin className="size-5" />
                Location Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">Locality</label>
                  <p className="text-gray-900 font-medium">{property?.locality?.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">City</label>
                  <p className="text-gray-900">{property?.city?.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Zone</label>
                  <Badge variant="outline">{property?.zone}</Badge>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Location Hub</label>
                  <p className="text-gray-900">{property?.locationHub}</p>
                </div>
                {property?.nearbyLandmark && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Nearby Landmark</label>
                    <p className="text-gray-900">{property?.nearbyLandmark}</p>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-gray-500">Address</label>
                  <p className="text-gray-900 text-sm mt-1">{property?.address}</p>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Available From</span>
                  <span className="font-medium">{formatDate(property?.availableFrom)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Age of Property</span>
                  <span className="font-medium">{property?.ageOfProperty}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Property Info Card */}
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
                  <label className="text-sm font-medium text-gray-500">Property Sub Type</label>
                  <p className="text-gray-900 capitalize">{formatEnum(property?.propertySubType)}</p>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Created By</span>
                  <div className="flex items-center gap-1">
                    <User className="size-5 text-gray-400" />
                    <span>{property?.creator?.name}</span>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Created Date</span>
                  <span className="text-sm">{formatDate(property?.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Last Updated</span>
                  <span className="text-sm">{formatDate(property?.updatedAt)}</span>
                </div>
              </div>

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