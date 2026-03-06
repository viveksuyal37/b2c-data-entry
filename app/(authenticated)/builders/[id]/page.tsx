'use client'

import ImagePreviewModal from '@/components/common/ImagePreview'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { appendS3Base } from '@/lib/helpers/appendS3Base'
import { useGetBuilderByIdQuery } from '@/rtk/services/builderService'
import {
    ArrowLeft,
    Building2,
    Calendar,
    Edit,
    Mail,
    MapPin,
    Phone,
    User,
    FileText,
    Target,
    Globe,
    ExternalLink,
    Download,
    Eye,
    Users,
    Briefcase,
    FileCheck,
    Shield,
    BadgeCheck,
    Link as LinkIcon
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useState } from 'react'

export default function BuilderViewPage() {
    const params = useParams()
    const router = useRouter()
    const builderId = params.id as string
    const [selectedImage, setSelectedImage] = useState<string | null>(null)
    const { data: builder, isLoading, error } = useGetBuilderByIdQuery(builderId)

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

    if (error || !builder) {
        return (
            <div className="p-8">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">Builder Not Found</h1>
                    <p className="text-gray-600 mb-6">The builder you're looking for doesn't exist or has been removed.</p>
                    <Button onClick={() => router.push('/builders')}>
                        <ArrowLeft className="mr-2 size-4" />
                        Back to Builders
                    </Button>
                </div>
            </div>
        )
    }

    // Helper function to format company type
    const formatCompanyType = (type: string) => {
        return type?.replace(/_/g, ' ')?.toUpperCase() || 'Not specified'
    }

    // Social media platforms
    const socialMediaPlatforms = [
        { key: 'facebook', name: 'Facebook', icon: LinkIcon, color: 'text-blue-600' },
        { key: 'instagram', name: 'Instagram', icon: LinkIcon, color: 'text-pink-600' },
        { key: 'linkedin', name: 'LinkedIn', icon: LinkIcon, color: 'text-blue-700' },
        { key: 'youtube', name: 'YouTube', icon: LinkIcon, color: 'text-red-600' },
        { key: 'twitter', name: 'Twitter', icon: LinkIcon, color: 'text-blue-400' },
    ]

    return (
        <div className="p-8 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" onClick={() => router.push('/builders')}>
                        <ArrowLeft className="size-5" />
                    </Button>
                    <div className="flex items-center gap-4">
                        {builder.logo && (
                            <div className="relative h-16 w-16 rounded-lg overflow-hidden bg-blue-100 flex items-center justify-center border">
                                <Image
                                    src={appendS3Base(builder.logo)}
                                    alt={`${builder.builderName} logo`}
                                    fill
                                    sizes="64px"
                                    className="object-cover cursor-pointer hover:scale-105 transition-transform"
                                    onClick={() => setSelectedImage(builder.logo)}
                                />
                            </div>
                        )}
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">{builder.builderName}</h1>
                            <p className="text-gray-600">{builder.brandName}</p>
                            <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className="text-xs">
                                    {formatCompanyType(builder.companyType)}
                                </Badge>
                                <Badge className="bg-green-100 text-green-700 hover:bg-green-100 text-xs">
                                    Active
                                </Badge>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Link href={`/builders/${builderId}/edit`}>
                        <Button>
                            <Edit className="mr-2 size-4" />
                            Edit Builder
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
                                Company Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Builder Name</label>
                                    <p className="text-gray-900 font-medium mt-1">{builder.builderName}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Brand Name</label>
                                    <p className="text-gray-900 mt-1">{builder.brandName}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Company Type</label>
                                    <p className="text-gray-900 mt-1">{formatCompanyType(builder.companyType)}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Year Established</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Calendar className="size-4 text-gray-400" />
                                        <span className="text-gray-900">{builder.yearEstablished}</span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Contact Person Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="size-5" />
                                Contact Person Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Contact Person</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <User className="size-4 text-gray-400" />
                                        <p className="text-gray-900">{builder.contactPerson}</p>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Designation</label>
                                    <p className="text-gray-900 mt-1">{builder.designation}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Email</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Mail className="size-4 text-gray-400" />
                                        <a href={`mailto:${builder.contactPersonEmail}`} className="text-blue-600 hover:underline">
                                            {builder.contactPersonEmail}
                                        </a>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Phone</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Phone className="size-4 text-gray-400" />
                                        <a href={`tel:${builder.contactPersonPhone}`} className="text-blue-600 hover:underline">
                                            {builder.contactPersonPhone}
                                        </a>
                                    </div>
                                </div>
                                {builder.mobile && (
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Mobile</label>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Phone className="size-4 text-gray-400" />
                                            <a href={`tel:${builder.mobile}`} className="text-blue-600 hover:underline">
                                                {builder.mobile}
                                            </a>
                                        </div>
                                    </div>
                                )}
                                {builder.altMobile && (
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Alternate Mobile</label>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Phone className="size-4 text-gray-400" />
                                            <a href={`tel:${builder.altMobile}`} className="text-blue-600 hover:underline">
                                                {builder.altMobile}
                                            </a>
                                        </div>
                                    </div>
                                )}
                                {builder.altEmail && (
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Alternate Email</label>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Mail className="size-4 text-gray-400" />
                                            <a href={`mailto:${builder.altEmail}`} className="text-blue-600 hover:underline">
                                                {builder.altEmail}
                                            </a>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Location Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MapPin className="size-5" />
                                Office Locations
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">State</label>
                                    <p className="text-gray-900 mt-1">{builder.state?.name}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">City</label>
                                    <p className="text-gray-900 mt-1">{builder.city?.name}</p>
                                </div>
                            </div>
                            {builder.headOffice && (
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Head Office Address</label>
                                    <p className="text-gray-700 mt-1 whitespace-pre-wrap">{builder.headOffice}</p>
                                </div>
                            )}
                            {builder.corporateOffice && (
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Corporate Office Address</label>
                                    <p className="text-gray-700 mt-1 whitespace-pre-wrap">{builder.corporateOffice}</p>
                                </div>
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
                            {/* PAN Details */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">PAN Number</label>
                                    <p className="text-gray-900 font-mono mt-1">{builder.pan}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">PAN Document</label>
                                    {builder.panUpload ? (
                                        <div className="flex items-center gap-2 mt-1">
                                            <a href={appendS3Base(builder.panUpload)} target="_blank" rel="noopener noreferrer">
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
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">GST Number</label>
                                    <p className="text-gray-900 font-mono mt-1">{builder.gst}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">GST Document</label>
                                    {builder.gstUpload ? (
                                        <div className="flex items-center gap-2 mt-1">
                                            <a href={appendS3Base(builder.gstUpload)} target="_blank" rel="noopener noreferrer">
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

                            {/* CIN Details */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">CIN Number</label>
                                    <p className="text-gray-900 font-mono mt-1">{builder.cin}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">CIN Document</label>
                                    {builder.cinUpload ? (
                                        <div className="flex items-center gap-2 mt-1">
                                            <a href={appendS3Base(builder.cinUpload)} target="_blank" rel="noopener noreferrer">
                                                <p className='flex items-center gap-1'>
                                                    <Eye className="mr-2 size-4" />
                                                    View CIN
                                                </p>
                                            </a>
                                        </div>
                                    ) : (
                                        <p className="text-gray-500 text-sm mt-1">Not uploaded</p>
                                    )}
                                </div>
                            </div>

                            {/* Authorized Signatory */}
                            <div className="border-t pt-6">
                                <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                    <BadgeCheck className="size-5" />
                                    Authorized Signatory
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Signatory Name</label>
                                        <p className="text-gray-900 mt-1">{builder.signatory}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">ID Proof</label>
                                        {builder.signatoryId ? (
                                            <div className="flex items-center gap-2 mt-1">
                                                <a href={appendS3Base(builder.signatoryId)} target="_blank" rel="noopener noreferrer">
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

                    {/* Company Profile */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Briefcase className="size-5" />
                                Company Profile
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Banner Image */}
                            {builder?.banner && (
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Company Banner</label>
                                    <div className="relative mt-2 w-full h-48 rounded-lg overflow-hidden border">
                                        <Image
                                            src={appendS3Base(builder?.banner ?? '')}
                                            alt="Company banner"
                                            fill
                                            sizes="100vw"
                                            className="object-cover cursor-pointer hover:scale-105 transition-transform"
                                            onClick={() => setSelectedImage(builder?.banner ?? '')}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* About & Mission */}
                            {builder.about && (
                                <div>
                                    <label className="text-sm font-medium text-gray-500">About / Overview</label>
                                    <p className="text-gray-700 mt-1 whitespace-pre-wrap">{builder.about}</p>
                                </div>
                            )}

                            {builder.mission && (
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Mission & Vision</label>
                                    <p className="text-gray-700 mt-1 whitespace-pre-wrap">{builder.mission}</p>
                                </div>
                            )}

                            {/* Highlights & Awards */}
                            {builder.highlights && (
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Key Projects Highlights</label>
                                    <p className="text-gray-700 mt-1 whitespace-pre-wrap">{builder.highlights}</p>
                                </div>
                            )}

                            {builder.awards && (
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Awards & Recognition</label>
                                    <p className="text-gray-700 mt-1 whitespace-pre-wrap">{builder.awards}</p>
                                </div>
                            )}

                            {/* Brochure */}
                            {builder.brochure && (
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Company Brochure</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <a href={appendS3Base(builder.brochure)} target="_blank" rel="noopener noreferrer">
                                            <p className='flex items-center gap-1'>
                                                <Download className="mr-2 size-4" />
                                                Download Brochure
                                            </p>
                                        </a>
                                    </div>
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
                                {builder.website && (
                                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                                        <Globe className="size-5 text-blue-600" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-gray-900">Website</p>
                                            <a
                                                href={builder.website.startsWith('http') ? builder.website : `https://${builder.website}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-sm text-blue-600 hover:underline truncate block"
                                            >
                                                {builder.website}
                                            </a>
                                        </div>
                                        <ExternalLink className="size-4 text-gray-400" />
                                    </div>
                                )}

                                {socialMediaPlatforms.map((platform) => {
                                    const url = builder[platform.key as keyof typeof builder] as string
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

                            {!builder.website && socialMediaPlatforms.every(platform => !builder[platform.key as keyof typeof builder]) && (
                                <p className="text-gray-500 text-center py-4">No social media links added</p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Project Statistics */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Target className="size-5" />
                                Project Statistics
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Completed</span>
                                <span className="font-semibold text-green-600">{builder.completed || 0}</span>
                            </div>
                            <Separator />
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Ongoing</span>
                                <span className="font-semibold text-blue-600">{builder.ongoing || 0}</span>
                            </div>
                            <Separator />
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Upcoming</span>
                                <span className="font-semibold text-orange-600">{builder.upcoming || 0}</span>
                            </div>
                            <Separator />
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-medium text-gray-900">Total Projects</span>
                                <span className="font-bold text-gray-900">
                                    {(builder.completed || 0) + (builder.ongoing || 0) + (builder.upcoming || 0)}
                                </span>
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
                                <label className="text-sm font-medium text-gray-500">Builder ID</label>
                                <p className="text-gray-900 font-mono text-sm break-all">{builder.id}</p>
                            </div>
                            <Separator />
                            <div>
                                <label className="text-sm font-medium text-gray-500">Created By</label>
                                <p className="text-gray-900 text-sm">{builder.createdByUser?.name}</p>
                                <p className="text-gray-500 text-xs">{builder.createdByUser?.email}</p>
                            </div>
                            <Separator />
                            <div>
                                <label className="text-sm font-medium text-gray-500">Last Updated By</label>
                                <p className="text-gray-900 text-sm">{builder.updatedByUser?.name}</p>
                                <p className="text-gray-500 text-xs">{builder.updatedByUser?.email}</p>
                            </div>
                            <Separator />
                            <div>
                                <label className="text-sm font-medium text-gray-500">Created</label>
                                <p className="text-gray-900 text-sm">
                                    {new Date(builder.createdAt).toLocaleDateString('en-US', {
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
                                    {new Date(builder.updatedAt).toLocaleDateString('en-US', {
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
                                { label: 'PAN Document', key: builder.panUpload },
                                { label: 'GST Document', key: builder.gstUpload },
                                { label: 'CIN Document', key: builder.cinUpload },
                                { label: 'Signatory ID', key: builder.signatoryId },
                                { label: 'Company Brochure', key: builder.brochure },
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
                            {![builder.panUpload, builder.gstUpload, builder.cinUpload, builder.signatoryId, builder.brochure].some(Boolean) && (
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