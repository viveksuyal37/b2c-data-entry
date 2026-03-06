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
import { useGetLandPropertyQuery } from '@/rtk/services/landService'
import {
  ArrowLeft,
  Check,
  CheckCircle,
  Compass,
  DollarSign,
  Droplets,
  Edit,
  FileText,
  Home,
  Image as ImageIcon,
  Lock,
  MapPin,
  Navigation,
  Package,
  Percent,
  Ruler,
  Shield,
  Square,
  Target,
  TreePine,
  Unlock,
  User,
  Video,
  Wifi,
  X,
  Zap
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useState } from 'react'

export default function LandPropertyViewPage() {
  const params = useParams()
  const router = useRouter()
  const propertyId = params.id as string
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('overview')

  const { data: response, isLoading, error } = useGetLandPropertyQuery(propertyId)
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
            <div className="h-16 w-16 rounded-lg overflow-hidden bg-green-100 flex items-center justify-center">
              {property?.images && property?.images.length > 0 ? (
                <Image
                  src={appendS3Base(property?.images[0])}
                  alt="Property"
                  width={64}
                  height={64}
                  className="h-16 w-16 object-cover"
                />
              ) : (
                <TreePine className="h-8 w-8 text-green-600" />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{property?.propertyTitle}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <Badge variant="outline" className="capitalize">
                  {formatEnum(property?.landType)}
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
          <Link href={`/properties/land/${propertyId}/edit`}>
            <Button>
              <Edit className="mr-2 size-4" />
              Edit Property
            </Button>
          </Link>
        </div>
      </div>

      {/* Quick Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-linear-to-r from-green-50 to-emerald-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Area</p>
              <p className="text-xl font-bold text-gray-900">{formatArea(property?.area, property?.areaUnit)}</p>
            </div>
            <Square className="size-8 text-green-500" />
          </div>
        </div>
        <div className="bg-linear-to-r from-blue-50 to-cyan-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Dimensions</p>
              <p className="text-xl font-bold text-gray-900">
                {formatArea(property?.length ?? 0, property?.lengthUnit ?? "")}
                {" × "}
                {formatArea(property?.breadth ?? 0, property?.breadthUnit ?? "")}
              </p>

            </div>
            <Ruler className="size-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-linear-to-r from-orange-50 to-amber-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Road Width</p>
              <p className="text-xl font-bold text-gray-900">{property?.roadWidth} ft</p>
            </div>
            <Navigation className="size-8 text-orange-500" />
          </div>
        </div>
        <div className="bg-linear-to-r from-purple-50 to-pink-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Facing</p>
              <p className="text-xl font-bold text-gray-900">{formatEnum(property?.facing ?? '')}</p>
            </div>
            <Compass className="size-8 text-purple-500" />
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
              <TabsTrigger value="details" className="flex items-center gap-2">
                <Target className="size-4" />
                Land Details
              </TabsTrigger>
              <TabsTrigger value="amenities" className="flex items-center gap-2">
                <CheckCircle className="size-4" />
                Amenities
              </TabsTrigger>
              <TabsTrigger value="legal" className="flex items-center gap-2">
                <Shield className="size-4" />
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


            </TabsContent>

            {/* Land Details Tab */}
            <TabsContent value="details" className="space-y-6">
              {/* Land Specifications */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="size-5" />
                    Land Specifications
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left Column */}
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900 flex items-center gap-2">
                        <Ruler className="size-4" />
                        Measurements
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Land Type</span>
                          <span className="font-semibold capitalize">{property?.landType}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Total Area</span>
                          <span className="font-semibold">{formatArea(property?.area, property?.areaUnit)}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Length</span>
                          <span className="font-semibold">
                            {formatArea(property?.length ?? 0, property?.lengthUnit ?? "")}
                          </span>
                        </div>

                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Breadth</span>
                          <span className="font-semibold">
                            {formatArea(property?.breadth ?? 0, property?.breadthUnit ?? "")}
                          </span>
                        </div>

                      </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900 flex items-center gap-2">
                        <Navigation className="size-4" />
                        Location Details
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Facing</span>
                          <span className="font-semibold">{formatEnum(property?.facing ?? '')}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Land Plot Number</span>
                          <span className="font-semibold">{property?.landPlotNumber || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Road Width</span>
                          <span className="font-semibold">{property?.roadWidth} ft</span>
                        </div>
                        <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                          <span className="text-gray-600">Approved By</span>
                          <span className="font-semibold">{formatEnum(property?.approvedBy)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Infrastructure Details */}
                  <Separator className="my-6" />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded ${property?.boundaryWall === 'yes' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                          {property?.boundaryWall === 'yes' ? <Check className="size-4" /> : <X className="size-4" />}
                        </div>
                        <div>
                          <p className="font-medium">Boundary Wall</p>
                          <p className="text-sm text-gray-500">{property?.boundaryWall === 'yes' ? 'Available' : 'Not Available'}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded ${property?.waterConnection === 'yes' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                          <Droplets className="size-4" />
                        </div>
                        <div>
                          <p className="font-medium">Water Connection</p>
                          <p className="text-sm text-gray-500">{property?.waterConnection === 'yes' ? 'Available' : 'Not Available'}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded ${property?.electricityConnection === 'yes' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                          <Zap className="size-4" />
                        </div>
                        <div>
                          <p className="font-medium">Electricity Connection</p>
                          <p className="text-sm text-gray-500">{property?.electricityConnection === 'yes' ? 'Available' : 'Not Available'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Pricing Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="size-5" />
                    Pricing Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Main Price Display */}
                    <div className="bg-linear-to-r from-green-50 to-emerald-50 p-6 rounded-lg">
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
                          {property?.listingType === 'sale' && (
                            <>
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
                            </>
                          )}
                          {property?.listingType === 'rent' && (
                            <>
                              <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                                <span className="text-gray-600">Security Amount</span>
                                <span className="font-semibold">{formatCurrency(property?.securityAmount)}</span>
                              </div>
                              <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                                <span className="text-gray-600">Lock-in Period</span>
                                <span className="font-semibold">{property?.lockInPeriod} months</span>
                              </div>
                            </>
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
                            <span className="text-gray-600">Price Negotiable</span>
                            <div className="flex items-center gap-2">
                              {property?.isPriceNegotiable === 'yes' ? (
                                <Unlock className="size-4 text-green-500" />
                              ) : (
                                <Lock className="size-4 text-red-500" />
                              )}
                              <Badge variant={property?.isPriceNegotiable === 'yes' ? 'default' : 'secondary'}>
                                {property?.isPriceNegotiable === 'yes' ? 'Yes' : 'No'}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Registration Offers */}
                    {property?.registrationOffers && (
                      <div className="border-t pt-6">
                        <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                          <Percent className="size-4" />
                          Registration Offers
                        </h4>
                        <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">
                          {property?.registrationOffers}
                        </p>
                      </div>
                    )}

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
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Amenities Tab */}
            <TabsContent value="amenities" className="space-y-6">
              {/* Connectivity Amenities */}
              {property?.connectivityAmenities?.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Wifi className="size-5" />
                      Connectivity Amenities
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {property?.connectivityAmenities.map((amenity, index) => (
                        <div key={index} className="flex items-center gap-2 p-3 bg-linear-to-r from-blue-50 to-cyan-50 rounded-lg">
                          <CheckCircle className="size-4 text-blue-500" />
                          <span className="font-medium capitalize">{amenity.replace(/-/g, ' ')}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Irrigation Amenities */}
              {property?.irrigationAmenities?.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Droplets className="size-5" />
                      Irrigation Amenities
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {property?.irrigationAmenities.map((amenity, index) => (
                        <div key={index} className="flex items-center gap-2 p-3 bg-linear-to-r from-green-50 to-emerald-50 rounded-lg">
                          <CheckCircle className="size-4 text-green-500" />
                          <span className="font-medium capitalize">{amenity.replace(/-/g, ' ')}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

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
                          <Badge variant={getStatusVariant(property?.occupancyCertificate ?? '')}>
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
                          <span className="text-gray-600">Stamp Duty & Registration</span>
                          <Badge variant={getStatusVariant(property?.stampDutyAndRegistrationExpense)}>
                            {property?.stampDutyAndRegistrationExpense === 'yes' ? 'Included' : 'Excluded'}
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
          {/* Location Card */}
          <Card>
            <CardHeader className="bg-linear-to-r from-green-50 to-emerald-50">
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

              <div className="flex items-center justify-between">
                <span className="text-gray-600">Property ID</span>
                <span className="font-mono text-sm">{property?.id.substring(0, 8)}...</span>
              </div>
            </CardContent>
          </Card>

          {/* Quick Info Card */}
          <Card>
            <CardHeader>
              <CardTitle>Property Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">Created By</label>
                  <div className="flex items-center gap-1">
                    <User className="size-3 text-gray-400" />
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

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${property?.isTransferChargesApplicable === 'yes' ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <span className="text-sm">Transfer Charges</span>
                  </div>
                  <Badge variant={getStatusVariant(property?.isTransferChargesApplicable)} >
                    {property?.isTransferChargesApplicable === 'yes' ? 'Yes' : 'No'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${property?.occupancyCertificate === 'yes' ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <span className="text-sm">Occupancy Certificate</span>
                  </div>
                  <Badge variant={getStatusVariant(property?.occupancyCertificate ?? '')} >
                    {property?.occupancyCertificate === 'yes' ? 'Yes' : 'No'}
                  </Badge>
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