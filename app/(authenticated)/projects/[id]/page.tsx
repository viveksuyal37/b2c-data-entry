'use client'

import { formatCurrency, formatDate, getStatusBadgeClass } from '@/components/common/Additional'
import ImagePreviewModal from '@/components/common/ImagePreview'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { appendS3Base } from '@/lib/helpers/appendS3Base'
import { useGetProjectByIdQuery } from '@/rtk/services/projectService'
import {
  ArrowLeft,
  Building2,
  Calendar,
  Car,
  Download,
  Edit,
  ExternalLink,
  FileText,
  Home,
  Hospital,
  Image as ImageIcon,
  Mail,
  Map,
  MapPin,
  Phone,
  Plane,
  School,
  Train,
  Trees,
  User,
  Video
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useState } from 'react'

export default function ProjectViewPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.id as string
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  const { data: project, isLoading, error } = useGetProjectByIdQuery(projectId)

  // Check if unit config is enabled and has data
  const hasUnitConfigs = project?.unitConfigs && Object.values(project?.unitConfigs).some(config => config.enabled)

  // Get enabled unit configurations
  const getEnabledUnitConfigs = () => {
    if (!project?.unitConfigs) return []
    return Object.entries(project?.unitConfigs)
      .filter(([_, config]) => config.enabled)
      .map(([type, config]) => ({ type, ...config }))
  }

  // Download file handler
  const handleDownload = (url: string, filename: string) => {
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
  }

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

  if (error || !project) {
    return (
      <div className="p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Project Not Found</h1>
          <p className="text-gray-600 mb-6">The project you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => router.push('/projects')}>
            <ArrowLeft className="mr-2 size-4" />
            Back to Projects
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.push('/projects')}>
            <ArrowLeft className="size-5" />
          </Button>
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-lg overflow-hidden bg-orange-100 flex items-center justify-center">
              <Building2 className="h-8 w-8 text-orange-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{project?.projectName}</h1>
              <p className="text-gray-600">{project?.builder.brandName}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/projects/${projectId}/edit`}>
            <Button>
              <Edit className="mr-2 size-4" />
              Edit Project
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Cover Image */}
          {project?.coverImage && (
            <Card>
              <CardContent className="p-0">
                <div className="relative h-64 w-full overflow-hidden rounded-lg">
                  <Image
                    src={appendS3Base(project?.coverImage)}
                    alt={`${project?.projectName} Cover`}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover cursor-pointer hover:scale-105 transition-transform"
                    onClick={() => setSelectedImage(project?.coverImage)}
                    priority
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Home className="size-5" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Project Name</label>
                  <p className="text-gray-900 font-medium">{project?.projectName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Project Type</label>
                  <p className="text-gray-900 capitalize">{project?.projectType.replace('-', ' ')}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Tagline</label>
                  <p className="text-gray-900">{project?.tagline || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Launch Date</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Calendar className="size-4 text-gray-400" />
                    <span className="text-gray-900">{formatDate(project?.launchDate)}</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <div className="mt-1">
                    <Badge className={getStatusBadgeClass(project?.projectStatus)}>
                      {project?.projectStatus.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">RERA Number</label>
                  <p className="text-gray-900">{project?.reraNumber}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Possession Date</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Calendar className="size-4 text-gray-400" />
                    <span className="text-gray-900">{formatDate(project?.possessionDate)}</span>
                  </div>
                </div>
              </div>
              {project?.description && (
                <div className="pt-4 border-t">
                  <label className="text-sm font-medium text-gray-500">Description</label>
                  <p className="text-gray-700 mt-1 whitespace-pre-wrap">{project?.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Builder Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="size-5" />
                Builder Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Builder Name</label>
                  <p className="text-gray-900 font-medium">{project?.builder.builderName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Brand Name</label>
                  <p className="text-gray-900">{project?.builder.brandName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Company Type</label>
                  <p className="text-gray-900 capitalize">{project?.builder.companyType}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Year Established</label>
                  <p className="text-gray-900">{project?.builder.yearEstablished}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Contact Person</label>
                  <p className="text-gray-900">{project?.builder.contactPerson}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Designation</label>
                  <p className="text-gray-900">{project?.builder.designation}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Email</label>
                  <p className="text-gray-900">{project?.builder.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Phone</label>
                  <p className="text-gray-900">{project?.builder.phone}</p>
                </div>
              </div>
              {project?.builder.about && (
                <div className="pt-4 border-t">
                  <label className="text-sm font-medium text-gray-500">About Builder</label>
                  <p className="text-gray-700 mt-1 whitespace-pre-wrap">{project?.builder.about}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Location Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="size-5" />
                Location Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">State</label>
                  <p className="text-gray-900">{project?.state.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">City</label>
                  <p className="text-gray-900">{project?.city.name}</p>
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-gray-500">Project Address</label>
                  <p className="text-gray-900">{project?.projectAddress}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Locality</label>
                  <p className="text-gray-900">{project?.locality?.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Landmark</label>
                  <p className="text-gray-900">{project?.landmark}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Pincode</label>
                  <p className="text-gray-900">{project?.pincode}</p>
                </div>
                {project?.latitude && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Latitude</label>
                    <p className="text-gray-900">{project?.latitude}</p>
                  </div>
                )}
                {project?.longitude && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Longitude</label>
                    <p className="text-gray-900">{project?.longitude}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Project Specifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="size-5" />
                Project Specifications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="p-2 bg-blue-100 rounded">
                    <Building2 className="size-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Total Area</p>
                    <p className="text-lg font-semibold text-gray-900">{project?.totalArea} sq.ft</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="p-2 bg-green-100 rounded">
                    <Home className="size-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Total Units</p>
                    <p className="text-lg font-semibold text-gray-900">{project?.totalUnits}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="p-2 bg-purple-100 rounded">
                    <Building2 className="size-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Total Towers</p>
                    <p className="text-lg font-semibold text-gray-900">{project?.totalTowers}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="p-2 bg-orange-100 rounded">
                    <Building2 className="size-4 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Floors per Tower</p>
                    <p className="text-lg font-semibold text-gray-900">{project?.floorsPerTower}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="p-2 bg-teal-100 rounded">
                    <Trees className="size-4 text-teal-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Open Space</p>
                    <p className="text-lg font-semibold text-gray-900">{project?.openSpace}%</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="p-2 bg-indigo-100 rounded">
                    <Car className="size-4 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Parking Spaces</p>
                    <p className="text-lg font-semibold text-gray-900">{project?.parkingSpaces}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Unit Configurations */}
          {hasUnitConfigs && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Home className="size-5" />
                  Unit Configurations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {getEnabledUnitConfigs().map((unit, index) => (
                    <div key={index} className="border rounded-lg p-4 bg-gray-50">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-gray-900 uppercase">{unit.type}</h4>
                        <Badge variant="secondary">{unit.units} units</Badge>
                      </div>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Size:</span>
                          <span className="font-medium">{unit.size} sq.ft</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Price Range:</span>
                          <span className="font-semibold text-green-600 tracking-wide">
                            {formatCurrency(unit.priceRangeFrom)} – {formatCurrency(unit.priceRangeTo)}
                          </span>
                        </div>

                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Nearby Locations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Map className="size-5" />
                Nearby Locations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded">
                    <Plane className="size-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Airport Distance</p>
                    <p className="text-sm text-gray-600">{project?.airportDistance} km</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded">
                    <Train className="size-4 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Railway Station</p>
                    <p className="text-sm text-gray-600">{project?.railwayDistance} km</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded">
                    <School className="size-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Schools Nearby</p>
                    <p className="text-sm text-gray-600">{project?.schoolsNearby}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-100 rounded">
                    <Hospital className="size-4 text-red-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Hospitals Nearby</p>
                    <p className="text-sm text-gray-600">{project?.hospitalsNearby}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Media & Documents */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="size-5" />
                Media & Documents
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Gallery Images */}
              {project?.galleryImages && project?.galleryImages.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                    <ImageIcon className="size-4" />
                    Gallery Images
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {project?.galleryImages.map((image, index) => (
                      <div
                        key={index}
                        className="aspect-square rounded-lg overflow-hidden border cursor-pointer"
                        onClick={() => setSelectedImage(image)}
                      >
                        <div className="relative w-full h-full overflow-hidden">
                          <Image
                            src={appendS3Base(image)}
                            alt={`Gallery ${index + 1}`}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover hover:scale-105 transition-transform cursor-pointer"
                            onClick={() => setSelectedImage(image)}
                          />
                        </div>

                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Videos */}
              {(project?.videoUrl || project?.virtualTour) && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                    <Video className="size-4" />
                    Videos
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {project?.videoUrl && (
                      <div className="border rounded-lg p-3">
                        <p className="font-medium mb-2">Project Video</p>
                        <Button variant="outline" size="sm" asChild>
                          <a href={project?.videoUrl} target="_blank" rel="noopener noreferrer">
                            <div className='flex items-center gap-1'>
                              <ExternalLink className="mr-2 size-4" />
                              Watch Video
                            </div>
                          </a>
                        </Button>
                      </div>
                    )}
                    {project?.virtualTour && (
                      <div className="border rounded-lg p-3">
                        <p className="font-medium mb-2">Virtual Tour</p>
                        <Button variant="outline" size="sm" asChild>
                          <a href={project?.virtualTour} target="_blank" rel="noopener noreferrer">
                            <div className='flex items-center gap-1'>
                              <ExternalLink className="mr-2 size-4" />
                              Take Virtual Tour
                            </div>
                          </a>
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Legal Documents */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Legal Documents</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {project?.reraDoc && (
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">RERA Document</p>
                        <p className="text-sm text-gray-500">Official RERA approval</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(project?.reraDoc, 'rera-document.pdf')}
                      >
                        <Download className="size-4" />
                      </Button>
                    </div>
                  )}
                  {project?.approvalDoc && (
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">Approval Document</p>
                        <p className="text-sm text-gray-500">Project approval docs</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(project?.approvalDoc, 'approval-document.pdf')}
                      >
                        <Download className="size-4" />
                      </Button>
                    </div>
                  )}
                  {project?.occupancyCert && (
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">Occupancy Certificate</p>
                        <p className="text-sm text-gray-500">Occupancy certification</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(project?.occupancyCert, 'occupancy-certificate.pdf')}
                      >
                        <Download className="size-4" />
                      </Button>
                    </div>
                  )}
                  {project?.environmentClearance && (
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">Environment Clearance</p>
                        <p className="text-sm text-gray-500">Environmental approval</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(project?.environmentClearance, 'environment-clearance.pdf')}
                      >
                        <Download className="size-4" />
                      </Button>
                    </div>
                  )}
                  {project?.projectBrochure && (
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">Project Brochure</p>
                        <p className="text-sm text-gray-500">Detailed project brochure</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(project?.projectBrochure, 'project-brochure.pdf')}
                      >
                        <Download className="size-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">


          {/* Sales Contact */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="size-5" />
                Sales Contact
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Sales Person</label>
                <p className="text-gray-900 font-medium">{project?.salesPerson}</p>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="size-4 text-gray-400" />
                <span className="text-gray-900">{project?.salesNumber}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="size-4 text-gray-400" />
                <span className="text-gray-900">{project?.salesEmail}</span>
              </div>
            </CardContent>
          </Card>

          {/* Payment Plan */}
          {project?.paymentPlan && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="size-5" />
                  Payment Plan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 whitespace-pre-wrap">{project?.paymentPlan}</p>
              </CardContent>
            </Card>
          )}

          {/* Amenities */}
          {(project?.amenities && project?.amenities.length > 0) || project?.additionalAmenities ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trees className="size-5" />
                  Amenities
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {project?.amenities && project?.amenities.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Standard Amenities</h4>
                    <div className="flex flex-wrap gap-2">
                      {project?.amenities.map((amenity, index) => (
                        <Badge key={index} variant="secondary">
                          {amenity}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {project?.additionalAmenities && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Additional Amenities</h4>
                    <p className="text-gray-700 text-sm break-all ">{project?.additionalAmenities}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : null}

          {/* Quick Info */}
          <Card>
            <CardHeader>
              <CardTitle>Project Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Project ID</label>
                <p className="text-gray-900 font-mono text-sm">{project?.id}</p>
              </div>
              <Separator />
              <div>
                <label className="text-sm font-medium text-gray-500">Created By</label>
                <p className="text-gray-900 text-sm">{project?.createdByUser?.name || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Created Date</label>
                <p className="text-gray-900 text-sm">{formatDate(project?.createdAt)}</p>
              </div>
              <Separator />
              <div>
                <label className="text-sm font-medium text-gray-500">Last Updated By</label>
                <p className="text-gray-900 text-sm">{project?.updatedByUser?.name || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Last Updated</label>
                <p className="text-gray-900 text-sm">{formatDate(project?.updatedAt)}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ImagePreviewModal
        image={selectedImage}
        onClose={() => setSelectedImage(null)}
      />
    </div>
  )
}