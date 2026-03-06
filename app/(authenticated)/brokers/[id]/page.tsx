'use client'

import { getStatusBadgeClass } from '@/components/common/Additional'
import ImagePreviewModal from '@/components/common/ImagePreview'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { appendS3Base } from '@/lib/helpers/appendS3Base'
import { useGetBrokerByIdQuery } from '@/rtk/services/brokerService'
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Building,
  Building2,
  Calendar,
  Edit,
  ExternalLink,
  Eye,
  FileCheck,
  FileText,
  Globe,
  Home,
  Languages,
  Link as LinkIcon,
  Mail,
  MapPin,
  Phone,
  Shield,
  Star,
  Target,
  User,
  Users,
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useState } from 'react'

export default function BrokerViewPage() {
  const params = useParams()
  const router = useRouter()
  const brokerId = params.id as string
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const { data: broker, isLoading, error } = useGetBrokerByIdQuery(brokerId)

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

  if (error || !broker) {
    return (
      <div className="p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Broker Not Found</h1>
          <p className="text-gray-600 mb-6">The broker you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => router.push('/brokers')}>
            <ArrowLeft className="mr-2 size-4" />
            Back to Brokers
          </Button>
        </div>
      </div>
    )
  }

  const formatFirmType = (type: string) => {
    return type?.replace(/_/g, ' ')?.replace(/\b\w/g, l => l.toUpperCase()) || 'Not specified'
  }

  const formatSpecialization = (specs: string[]) => {
    return specs?.map(spec => spec.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())) || []
  }


  const socialMediaPlatforms = [
    { key: 'facebook', name: 'Facebook', icon: LinkIcon, color: 'text-blue-600' },
    { key: 'instagram', name: 'Instagram', icon: LinkIcon, color: 'text-pink-600' },
    { key: 'linkedin', name: 'LinkedIn', icon: LinkIcon, color: 'text-blue-700' },
    { key: 'youtube', name: 'YouTube', icon: LinkIcon, color: 'text-red-600' },
  ]

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.push('/brokers')}>
            <ArrowLeft className="size-5" />
          </Button>
          <div className="flex items-center gap-4">
            {broker.picture && (
              <div className="h-16 w-16 rounded-lg overflow-hidden bg-blue-100 flex items-center justify-center border">
                <div className="relative h-full w-full overflow-hidden">
                  <Image
                    src={appendS3Base(broker.picture)}
                    alt={`${broker.agencyName} logo`}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover cursor-pointer hover:scale-105 transition-transform"
                    onClick={() => setSelectedImage(broker.picture)}
                  />
                </div>
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{broker.agencyName}</h1>
              <p className="text-gray-600">Real Estate Broker</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-xs">
                  {formatFirmType(broker.firmType)}
                </Badge>
                <Badge className={getStatusBadgeClass(broker.status)}>
                  {broker.status}
                </Badge>
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/brokers/${brokerId}/edit`}>
            <Button>
              <Edit className="mr-2 size-4" />
              Edit Broker
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="size-5" />
                Agency Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">Agency Name</label>
                  <p className="text-gray-900 font-medium mt-1">{broker.agencyName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Contact Person</label>
                  <div className="flex items-center gap-2 mt-1">
                    <User className="size-4 text-gray-400" />
                    <p className="text-gray-900">{broker.contactPerson}</p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Contact Person Email</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Mail className="size-4 text-gray-400" />
                    {broker.contactPersonEmail ? (
                      <a href={`mailto:${broker.contactPersonEmail}`} className="text-blue-600 hover:underline">
                        {broker.contactPersonEmail}
                      </a>
                    ) : (
                      <span className="text-gray-500">Not provided</span>
                    )}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Firm Type</label>
                  <p className="text-gray-900 mt-1">{formatFirmType(broker.firmType)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Year Established</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Calendar className="size-4 text-gray-400" />
                    <span className="text-gray-900">{broker.yearEstablished}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="size-5" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">Email</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Mail className="size-4 text-gray-400" />
                    <a href={`mailto:${broker.emailId}`} className="text-blue-600 hover:underline">
                      {broker.emailId}
                    </a>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Phone</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Phone className="size-4 text-gray-400" />
                    <a href={`tel:${broker.contactPersonPhone}`} className="text-blue-600 hover:underline">
                      {broker.contactPersonPhone}
                    </a>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Mobile</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Phone className="size-4 text-gray-400" />
                    <a href={`tel:${broker.mobile}`} className="text-blue-600 hover:underline">
                      {broker.mobile}
                    </a>
                  </div>
                </div>
                {broker.altMobile && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Alternate Mobile</label>
                    <div className="flex items-center gap-2 mt-1">
                      <Phone className="size-4 text-gray-400" />
                      <a href={`tel:${broker.altMobile}`} className="text-blue-600 hover:underline">
                        {broker.altMobile}
                      </a>
                    </div>
                  </div>
                )}
                {broker.emailId && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Email ID</label>
                    <div className="flex items-center gap-2 mt-1">
                      <Mail className="size-4 text-gray-400" />
                      <a href={`mailto:${broker.emailId}`} className="text-blue-600 hover:underline">
                        {broker.emailId}
                      </a>
                    </div>
                  </div>
                )}
                {broker.altEmail && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Alternate Email</label>
                    <div className="flex items-center gap-2 mt-1">
                      <Mail className="size-4 text-gray-400" />
                      <a href={`mailto:${broker.altEmail}`} className="text-blue-600 hover:underline">
                        {broker.altEmail}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="size-5" />
                Address Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">State</label>
                  <p className="text-gray-900 mt-1">{broker.state?.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">City</label>
                  <p className="text-gray-900 mt-1">{broker.city?.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Pincode</label>
                  <p className="text-gray-900 mt-1">{broker.pincode}</p>
                </div>
              </div>
              {broker.address1 && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Address Line 1</label>
                  <p className="text-gray-700 mt-1">{broker.address1}</p>
                </div>
              )}
              {broker.address2 && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Address Line 2</label>
                  <p className="text-gray-700 mt-1">{broker.address2}</p>
                </div>
              )}
              {broker.website && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Website</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Globe className="size-4 text-gray-400" />
                    <a
                      href={broker.website.startsWith('http') ? broker.website : `https://${broker.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {broker.website}
                    </a>
                    <ExternalLink className="size-3 text-gray-400" />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="size-5" />
                Operating Locations
              </CardTitle>
            </CardHeader>
            <CardContent>
              {broker.locations && broker.locations.length > 0 ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    {broker.locations.map((loc) => (
                      <Badge
                        key={loc.id}
                        variant="secondary"
                        className="px-3 py-1.5 text-xs bg-blue-50 text-blue-800 border border-blue-200"
                      >
                        {loc.name}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-4">
                    Active in <span className="font-semibold text-blue-700">{broker.locations.length}</span> location(s)
                  </p>
                </>
              ) : (
                <p className="text-sm text-gray-500 italic">No specific operating locations listed</p>
              )}
            </CardContent>
          </Card>
          {/* Legal & Verification */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="size-5" />
                Legal & Verification
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* RERA Details */}
              {broker.rera && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-gray-500">RERA Number</label>
                    <p className="text-gray-900 font-mono mt-1">{broker.rera}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">RERA Certificate</label>
                    {broker.reraUpload ? (
                      <div className="flex items-center gap-2 mt-1">
                        <a href={appendS3Base(broker.reraUpload)} target="_blank" rel="noopener noreferrer">
                          <p className='flex items-center gap-1'>
                            <Eye className="mr-2 size-4" />
                            View RERA
                          </p>
                        </a>
                      </div>
                    ) : (
                      <p className="text-gray-500 text-sm mt-1">Not uploaded</p>
                    )}
                  </div>
                </div>
              )}

              {/* PAN Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">PAN Number</label>
                  <p className="text-gray-900 font-mono mt-1">{broker.pan}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">PAN Document</label>
                  {broker.panUpload ? (
                    <div className="flex items-center gap-2 mt-1">
                      <a href={appendS3Base(broker.panUpload)} target="_blank" rel="noopener noreferrer">
                        <p className='flex items-center gap-1'>
                          <Eye className="mr-2 size-4" />
                          View PAN
                        </p>
                      </a>
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm mt-1">Not uploaded</p>
                  )}
                </div>
              </div>

              {/* GST Details */}
              {broker.gst && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-gray-500">GST Number</label>
                    <p className="text-gray-900 font-mono mt-1">{broker.gst}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">GST Document</label>
                    {broker.gstUpload ? (
                      <div className="flex items-center gap-2 mt-1">
                        <a href={appendS3Base(broker.gstUpload)} target="_blank" rel="noopener noreferrer">
                          <p className='flex items-center gap-1'>
                            <Eye className="mr-2 size-4" />
                            View GST
                          </p>
                        </a>
                      </div>
                    ) : (
                      <p className="text-gray-500 text-sm mt-1">Not uploaded</p>
                    )}
                  </div>
                </div>
              )}

              {/* Aadhaar Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">Aadhaar Number</label>
                  <p className="text-gray-900 font-mono mt-1">{broker.aadhaar}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Aadhaar Document</label>
                  {broker.aadhaarUpload ? (
                    <div className="flex items-center gap-2 mt-1">
                      <a href={appendS3Base(broker.aadhaarUpload)} target="_blank" rel="noopener noreferrer">
                        <p className='flex items-center gap-1'>
                          <Eye className="mr-2 size-4" />
                          View Aadhaar
                        </p>
                      </a>
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm mt-1">Not uploaded</p>
                  )}
                </div>
              </div>

              {/* Agency Registration */}
              {broker.agencyReg && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Agency Registration</label>
                    {broker.agencyReg ? (
                      <div className="flex items-center gap-2 mt-1">
                        <a href={appendS3Base(broker.agencyReg)} target="_blank" rel="noopener noreferrer">
                          <p className='flex items-center gap-1'>
                            <Eye className="mr-2 size-4" />
                            View Registration
                          </p>
                        </a>
                      </div>
                    ) : (
                      <p className="text-gray-500 text-sm mt-1">Not uploaded</p>
                    )}
                  </div>
                </div>
              )}

              {/* Authorized Signatory */}
              <div className="border-t pt-6">
                <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <BadgeCheck className="size-5" />
                  Authorized Signatory
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Signatory Name</label>
                    <p className="text-gray-900 mt-1">{broker.signatory}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">ID Proof</label>
                    {broker.signatoryId ? (
                      <div className="flex items-center gap-2 mt-1">
                        <a href={appendS3Base(broker.signatoryId)} target="_blank" rel="noopener noreferrer">
                          <p className='flex items-center gap-1'>
                            <Eye className="mr-2 size-4" />
                            View ID Proof
                          </p>
                        </a>
                      </div>
                    ) : (
                      <p className="text-gray-500 text-sm mt-1">Not uploaded</p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Professional Profile */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="size-5" />
                Professional Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Profile Picture */}
              {broker.picture && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Profile Picture</label>
                  <div className="relative mt-2 w-32 h-32 rounded-lg overflow-hidden border">
                    <Image
                      src={appendS3Base(broker.picture)}
                      alt="Profile picture"
                      fill
                      sizes="128px"
                      className="object-cover cursor-pointer hover:scale-105 transition-transform"
                      onClick={() => setSelectedImage(broker.picture)}
                    />
                  </div>
                </div>
              )}

              {/* Bio */}
              {broker.bio && (
                <div>
                  <label className="text-sm font-medium text-gray-500">About / Bio</label>
                  <p className="text-gray-700 mt-1 whitespace-pre-wrap">{broker.bio}</p>
                </div>
              )}

              {/* Experience & License */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">Experience (Years)</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Star className="size-4 text-gray-400" />
                    <span className="text-gray-900">{broker.experience} years</span>
                  </div>
                </div>
                {broker.license && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">License Number</label>
                    <p className="text-gray-900 mt-1">{broker.license}</p>
                  </div>
                )}
              </div>

              {/* Specialization */}
              {broker.specialization && broker.specialization.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Specialization</label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formatSpecialization(broker.specialization).map((spec, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {spec}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Languages */}
              {broker.languages && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Languages Spoken</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Languages className="size-4 text-gray-400" />
                    <p className="text-gray-700">{broker.languages}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Company Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="size-5" />
                Company Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">Team Size</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Users className="size-4 text-gray-400" />
                    <span className="text-gray-900">{broker.teamSize} members</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Branch Offices</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Building2 className="size-4 text-gray-400" />
                    <span className="text-gray-900">{broker.branches} branches</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Properties Listed</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Home className="size-4 text-gray-400" />
                    <span className="text-gray-900">{broker.propertiesListed} properties</span>
                  </div>
                </div>
              </div>

              {broker.branchDetails && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Branch Office Details</label>
                  <p className="text-gray-700 mt-1 whitespace-pre-wrap">{broker.branchDetails}</p>
                </div>
              )}

              {broker.teamDetails && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Team Details</label>
                  <p className="text-gray-700 mt-1 whitespace-pre-wrap">{broker.teamDetails}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Social Media Links */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="size-5" />
                Online Presence
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {broker.website && (
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <Globe className="size-5 text-blue-600" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">Website</p>
                      <a
                        href={broker.website.startsWith('http') ? broker.website : `https://${broker.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline truncate block"
                      >
                        {broker.website}
                      </a>
                    </div>
                    <ExternalLink className="size-4 text-gray-400" />
                  </div>
                )}

                {socialMediaPlatforms.map((platform) => {
                  const url = broker[platform.key as keyof typeof broker] as string
                  if (!url) return null

                  return (
                    <div key={platform.key} className="flex items-center gap-3 p-3 border rounded-lg">
                      <platform.icon className={`size-5 ${platform.color}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{platform.name}</p>
                        <a
                          href={url.startsWith('http') ? url : `https://${url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline truncate block"
                        >
                          {url}
                        </a>
                      </div>
                      <ExternalLink className="size-4 text-gray-400" />
                    </div>
                  )
                })}
              </div>

              {!broker.website && socialMediaPlatforms.every(platform => !broker[platform.key as keyof typeof broker]) && (
                <p className="text-gray-500 text-center py-4">No social media links added</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Professional Statistics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="size-5" />
                Professional Statistics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Experience</span>
                <span className="font-semibold text-blue-600">{broker.experience || 0} years</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Properties Listed</span>
                <span className="font-semibold text-green-600">{broker.propertiesListed || 0}</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Team Size</span>
                <span className="font-semibold text-purple-600">{broker.teamSize || 0} members</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Branch Offices</span>
                <span className="font-semibold text-orange-600">{broker.branches || 0}</span>
              </div>
            </CardContent>
          </Card>

          {/* Quick Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="size-5" />
                Quick Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Broker ID</label>
                <p className="text-gray-900 font-mono text-sm break-all">{broker.id}</p>
              </div>
              <Separator />
              <div>
                <label className="text-sm font-medium text-gray-500">Created By</label>
                <p className="text-gray-900 text-sm">{broker.createdByUser?.name}</p>
                <p className="text-gray-500 text-xs">{broker.createdByUser?.email}</p>
              </div>
              <Separator />
              <div>
                <label className="text-sm font-medium text-gray-500">Last Updated By</label>
                <p className="text-gray-900 text-sm">{broker.updatedByUser?.name}</p>
                <p className="text-gray-500 text-xs">{broker.updatedByUser?.email}</p>
              </div>
              <Separator />
              <div>
                <label className="text-sm font-medium text-gray-500">Created</label>
                <p className="text-gray-900 text-sm">
                  {new Date(broker.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
              <Separator />
              <div>
                <label className="text-sm font-medium text-gray-500">Last Updated</label>
                <p className="text-gray-900 text-sm">
                  {new Date(broker.updatedAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Document Links */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileCheck className="size-5" />
                Documents
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: 'RERA Certificate', key: broker.reraUpload },
                { label: 'PAN Document', key: broker.panUpload },
                { label: 'GST Certificate', key: broker.gstUpload },
                { label: 'Aadhaar Document', key: broker.aadhaarUpload },
                { label: 'Agency Registration', key: broker.agencyReg },
                { label: 'Signatory ID', key: broker.signatoryId },
              ].map((doc) =>
                doc.key && (
                  <div key={doc.label} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{doc.label}</span>
                    <Button variant="ghost" size="sm" asChild>
                      <a href={appendS3Base(doc.key)} target="_blank" rel="noopener noreferrer">
                        <Eye className="size-4" />
                      </a>
                    </Button>
                  </div>
                )
              )}
              {![broker.reraUpload, broker.panUpload, broker.gstUpload, broker.aadhaarUpload, broker.agencyReg, broker.signatoryId].some(Boolean) && (
                <p className="text-gray-500 text-center text-sm py-2">No documents available</p>
              )}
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