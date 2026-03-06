'use client'

import { getStepsForPropertyType } from '@/app/(authenticated)/properties/add/page'
import { deepFilterObjectValues, formatAcceptLabel } from '@/components/common/Additional'
import { StepperSidebar } from '@/components/layout/formStepper'
import { CommercialAmenitiesStep } from '@/components/property-form/CommercialAmenitiesStep'
import { CommercialDetailsStep } from '@/components/property-form/CommercialDetailsStep'
import { LandAmenitiesStep } from '@/components/property-form/LandAmenitiesStep'
import { LandDetailsStep } from '@/components/property-form/LandDetailsStep'
import { PropertyTypeStep } from '@/components/property-form/PropertyTypeStep'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import SearchSelect from '@/components/ui/simple-search-select'
import { Textarea } from '@/components/ui/textarea'
import {
    BHKType,
    BrokerageOption,
    FurnishingStatus,
    ListingType,
    MaintenanceFrequency,
    OwnershipType,
    ParkingType,
    PossessionStatus,
    PostedBy,
    PowerBackupOption,
    PriceIncludesItem,
    PropertyCategory,
    PropertyFacing,
    PropertyFeature,
    RenewalStatus,
    ResidentialPropertyType,
    SocietyAmenity,
    VehicleType,
    WaterAvailability,
    YesNo
} from '@/enums'
import { UploadField, UploadFieldConfig } from '@/enums/mediaConfig.enums'
import { appendS3Base } from '@/lib/helpers/appendS3Base'
import { getEnumEntries } from '@/lib/helpers/enumLabel'
import { useUpdateCommercialPropertyMutation } from '@/rtk/services/commercialService'
import { useGetGeneralSettingsQuery } from '@/rtk/services/generalSettingService'
import { useUpdateLandPropertyMutation } from '@/rtk/services/landService'
import { useGetProjectsQuery } from '@/rtk/services/projectService'
import { useUpdateResidentialPropertyMutation } from '@/rtk/services/residentialService'
import { uploadFile, useGeneratePresignedUrlMutation } from '@/rtk/services/s3Service'
import { EditCommercialPropertyFormData, EditDefaultCommercialPropertyFormData, EditDefaultLandPropertyFormData, EditDefaultPropertyFormData, EditGetStepSchemas, EditLandPropertyFormData, EditPropertyFormData } from '@/zodSchemas/EditProperty.schema'

import { ArrowLeft, Loader2, Upload, X } from 'lucide-react'
import Image from 'next/image'
import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

interface EditPropertyFormProps {
    propertyId: string
    mode: 'residential' | 'commercial' | 'land'
    propertyData: any // This should be the property data from your API
    onCancel: () => void
}

export function EditPropertyForm({ propertyId, mode, propertyData, onCancel }: EditPropertyFormProps) {
    const [currentStep, setCurrentStep] = useState(1)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [fallBackProjectName, setFallBackProjectName] = useState('')
    // RTK Query mutations
    const [updateResidentialProperty] = useUpdateResidentialPropertyMutation()
    const [updateCommercialProperty] = useUpdateCommercialPropertyMutation()
    const [updateLandProperty] = useUpdateLandPropertyMutation()
    const { data: projectsData } = useGetProjectsQuery({})
    const [generatePresignedUrl] = useGeneratePresignedUrlMutation()
    const { data } = useGetGeneralSettingsQuery()
    const isOptionalFieldsHidden = data?.isOptionalFieldsHidden
    // File upload states
    const [uploadingFiles, setUploadingFiles] = useState<Record<string, boolean>>({})
    const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({})

    // Determine property category from mode
    const getPropertyCategoryFromMode = (): PropertyCategory => {
        switch (mode) {
            case 'commercial': return PropertyCategory.COMMERCIAL
            case 'land': return PropertyCategory.LAND
            case 'residential':
            default: return PropertyCategory.RESIDENTIAL
        }
    }

    // Initialize form based on mode
    const defaultFormData = () => {
        switch (mode) {
            case 'commercial': return EditDefaultCommercialPropertyFormData
            case 'land': return EditDefaultLandPropertyFormData
            case 'residential':
            default: return EditDefaultPropertyFormData
        }
    }

    const form = useForm<EditPropertyFormData | EditCommercialPropertyFormData | EditLandPropertyFormData>({
        defaultValues: defaultFormData(),
        mode: 'onChange',
    })
    console.log('formform', form?.formState?.errors, form.watch('commercialDetails.brokerageOption'))
    const propertyCategory = getPropertyCategoryFromMode()
    const listingType = form.watch('propertyType.listingType')
    const ownershipType = form.watch('ownershipDetails.ownershipType' as any)
    const isMaintenanceIncluded = form.watch('pricing.isMaintenanceChargesIncluded' as any)
    const isParkingAvailable = form.watch('propertyDetails.isParkingAvailable')
    const parkingDetails = form.watch('propertyDetails.parkingDetails')

    const steps = getStepsForPropertyType(propertyCategory, isOptionalFieldsHidden ?? false)
    const stepSchemas = EditGetStepSchemas(propertyCategory)

    // Populate form with existing data
    useEffect(() => {
        if (propertyData) {
            transformApiDataToFormData(propertyData)
        }
    }, [propertyData, mode])

    const transformApiDataToFormData = (data: any) => {
        switch (mode) {
            case 'residential':
                form.reset({
                    propertyType: {
                        listingType: data.listingType as ListingType,
                        city: {
                            id: data?.city?.id ?? "",
                            name: data?.city?.name ?? "",
                        },
                        propertyCategory: PropertyCategory.RESIDENTIAL,
                        localityMetadata: {
                            lat: data?.locality?.lat ?? 0,
                            long: data?.locality?.long ?? 0,
                            name: data?.locality?.name ?? '',
                            placeId: data?.locality?.placeId ?? '',
                            placeType: data?.locality?.placeType ?? [''],
                            formattedAddress: data?.locality?.formattedAddress ?? '',
                        },
                    },
                    propertyDetails: {
                        propertyTitle: data.propertyTitle || '',
                        description: data.description || '',
                        propertySubType: data.propertySubType || '',
                        project: data.projectId || '',
                        nearbyLandmark: data.nearbyLandmark || '',
                        bhk: data.bhk as BHKType || BHKType.ONE_BHK,
                        bedrooms: data.bedrooms || 0,
                        bathrooms: data.bathrooms || 0,
                        balconies: data.balconies || 0,
                        ageOfProperty: data.ageOfProperty || 0,
                        carpetArea: data.carpetArea || 0,
                        saleableArea: data.saleableArea || 0,
                        builtupArea: data.builtupArea || 0,
                        facing: data.facing as PropertyFacing || PropertyFacing.NORTH,
                        flatNo: data.flatNo || '',
                        floorNo: data.floorNo || '',
                        totalFloors: data.totalFloors || 0,
                        yearBuilt: data.yearBuilt,
                        passengerLifts: data.passengerLifts || 0,
                        serviceLifts: data.serviceLifts || 0,
                        numberOfStaircase: data.numberOfStaircase || 0,
                        hasServantRoom: data.hasServantRoom as YesNo || YesNo.NO,
                        furnishingStatus: data.furnishingStatus as FurnishingStatus || FurnishingStatus.UNFURNISHED,
                        isParkingAvailable: data.isParkingAvailable as YesNo || YesNo.NO,
                        parkingDetails: data.parkingDetails || []
                    },
                    amenities: {
                        amenities: data?.amenities ?? [],
                        powerBackupOption: data.powerBackupOption,
                        waterAvailability: data.waterAvailability,
                        additionalFeatures: data.additionalFeatures ?? '',
                    },
                    ownershipDetails: {
                        ownershipType: data.ownershipType as OwnershipType,
                        name: data.ownerName || '',
                        address: data.ownerAddress || '',
                        possessionStatus: data.possessionStatus as PossessionStatus || PossessionStatus.READY_TO_MOVE,
                        ageOfOwnership: data.ageOfOwnership || 0,
                        renewalStatus: data.renewalStatus as RenewalStatus,
                        leaseholdExpiryDate: data.leaseholdExpiryDate || '',
                        leaseDuration: data.leaseDuration || 0,
                        postedBy: data.postedBy as PostedBy || PostedBy.OWNER,
                        isTransferChargesApplicable: data.isTransferChargesApplicable as YesNo || YesNo.NO,
                        occupancyCertificate: data.occupancyCertificate as YesNo || YesNo.NO,
                        isPreRentedOrLeased: data.isPreRentedOrLeased as YesNo || YesNo.NO
                    },
                    pricing: {
                        listingType: data.listingType as ListingType,
                        expectedPrice: data.expectedPrice || 0,
                        monthlyRent: data.monthlyRent || 0,
                        bookingAmount: data.bookingAmount || 0,
                        brokerage: data.brokerage || 0,
                        securityAmount: data.securityAmount || 0,
                        lockInPeriod: data.lockInPeriod || 0,
                        isMaintenanceChargesIncluded: data.isMaintenanceChargesIncluded as YesNo || YesNo.NO,
                        maintenanceCharge: data.maintenanceCharge || 0,
                        maintenanceFrequency: data.maintenanceFrequency as MaintenanceFrequency,
                        consentOfBrokers: data.consentOfBrokers as YesNo || YesNo.NO,
                        taxAndGovChargesIncluded: data.taxAndGovChargesIncluded as YesNo || YesNo.NO,
                        stampDutyAndRegistrationExpense: data.stampDutyAndRegistrationExpense as YesNo || YesNo.NO,
                        upsInverterChargesIncluded: data.upsInverterChargesIncluded as YesNo || YesNo.NO,
                        isPriceNegotiable: data.isPriceNegotiable as YesNo || YesNo.NO,
                        priceIncludes: data.priceIncludes || []
                    },
                    media: {
                        images: data.images || [],
                        videoUrl: data.videoUrl || '',
                        videoFile: ''
                    }
                } as EditPropertyFormData)
                break

            case 'commercial':
                form.reset({
                    propertyType: {
                        listingType: data.listingType as ListingType,
                        city: {
                            id: data?.city?.id ?? "",
                            name: data?.city?.name ?? "",
                        },
                        propertyCategory: PropertyCategory.COMMERCIAL,
                        localityMetadata: {
                            lat: data?.locality?.lat ?? 0,
                            long: data?.locality?.long ?? 0,
                            name: data?.locality?.name ?? '',
                            placeId: data?.locality?.placeId ?? '',
                            placeType: data?.locality?.placeType ?? [''],
                            formattedAddress: data?.locality?.formattedAddress ?? '',
                        },
                    },
                    commercialDetails: {
                        propertySubType: data.propertySubType || '',
                        project: data.projectId || '',
                        propertyTitle: data.propertyTitle || '',
                        availableFrom: data.availableFrom || '',
                        ageOfProperty: data.ageOfProperty || '',
                        zone: data.zone || '',
                        locationHub: data.locationHub || '',
                        sellableArea: data.sellableArea || 0,
                        sellableAreaUnit: data.sellableAreaUnit || 'sq_ft',
                        carpetArea: data.carpetArea || 0,
                        carpetAreaUnit: data.carpetAreaUnit || 'sq_ft',
                        totalFloors: data.totalFloors || 0,
                        yourFloor: data.yourFloor || 0,
                        numberOfStaircase: data.numberOfStaircase || 0,
                        serviceLifts: data.serviceLifts || 0,
                        passengerLifts: data.passengerLifts || 0,
                        conferenceRooms: data.conferenceRooms || 0,
                        isParkingAvailable: data.isParkingAvailable as YesNo || YesNo.NO,
                        parkingDetails: data.parkingDetails || [],
                        numberOfSeats: data.numberOfSeats || 0,
                        numberOfCabins: data.numberOfCabins || 0,
                        numberOfMeetingRooms: data.numberOfMeetingRooms || 0,
                        privateWashrooms: data.privateWashrooms || 0,
                        publicWashrooms: data.publicWashrooms || 0,
                        nearbyLandmark: data.nearbyLandmark || '',
                        address: data.address || '',
                        description: data.description || '',
                        brokerageOption: data.brokerageOption ?? getEnumEntries(BrokerageOption)[0]?.value
                    },
                    commercialAmenities: {
                        amenities: data?.amenities ?? [],
                        powerBackupOption: data.powerBackupOption,
                        waterAvailability: data.waterAvailability,
                        additionalFeatures: data.additionalFeatures ?? '',
                    },
                    ownershipDetails: {
                        ownershipType: data.ownershipType as OwnershipType,
                        name: data.ownerName || '',
                        address: data.ownerAddress || '',
                        possessionStatus: data.possessionStatus as PossessionStatus || PossessionStatus.READY_TO_MOVE,
                        ageOfOwnership: data.ageOfOwnership || 0,
                        renewalStatus: data.renewalStatus as RenewalStatus,
                        leaseholdExpiryDate: data.leaseholdExpiryDate || '',
                        leaseDuration: data.leaseDuration || 0,
                        postedBy: data.postedBy as PostedBy || PostedBy.OWNER,
                        isTransferChargesApplicable: data.isTransferChargesApplicable as YesNo || YesNo.NO,
                        occupancyCertificate: data.occupancyCertificate as YesNo || YesNo.NO,
                        isPreRentedOrLeased: data.isPreRentedOrLeased as YesNo || YesNo.NO
                    },
                    pricing: {
                        listingType: data.listingType as ListingType,
                        expectedPrice: data.expectedPrice || 0,
                        monthlyRent: data.monthlyRent || 0,
                        bookingAmount: data.bookingAmount || 0,
                        brokerage: data.brokerage || 0,
                        securityAmount: data.securityAmount || 0,
                        lockInPeriod: data.lockInPeriod || 0,
                        isMaintenanceChargesIncluded: data.isMaintenanceChargesIncluded as YesNo || YesNo.NO,
                        maintenanceCharge: data.maintenanceCharge || 0,
                        maintenanceFrequency: data.maintenanceFrequency as MaintenanceFrequency,
                        consentOfBrokers: data.consentOfBrokers as YesNo || YesNo.NO,
                        taxAndGovChargesIncluded: data.taxAndGovChargesIncluded as YesNo || YesNo.NO,
                        stampDutyAndRegistrationExpense: data.stampDutyAndRegistrationExpense as YesNo || YesNo.NO,
                        upsInverterChargesIncluded: data.upsInverterChargesIncluded as YesNo || YesNo.NO,
                        isPriceNegotiable: data.isPriceNegotiable as YesNo || YesNo.NO,
                        priceIncludes: data.priceIncludes || []
                    },
                    media: {
                        images: data.images || [],
                        videoUrl: data.videoUrl || '',
                        videoFile: ''
                    }
                } as EditCommercialPropertyFormData)
                break

            case 'land':
                form.reset({
                    propertyType: {
                        listingType: data.listingType as ListingType,
                        city: {
                            id: data?.city?.id ?? "",
                            name: data?.city?.name ?? "",
                        },
                        propertyCategory: PropertyCategory.LAND,
                        localityMetadata: {
                            lat: data?.locality?.lat ?? 0,
                            long: data?.locality?.long ?? 0,
                            name: data?.locality?.name ?? '',
                            placeId: data?.locality?.placeId ?? '',
                            placeType: data?.locality?.placeType ?? [''],
                            formattedAddress: data?.locality?.formattedAddress ?? '',
                        },
                    },
                    landDetails: {
                        propertyTitle: data.propertyTitle || '',
                        landType: data.landType || '',
                        area: data.area || 0,
                        areaUnit: data.areaUnit || 'sq_ft',
                        length: data.length || 0,
                        lengthUnit: data.lengthUnit || 'feet',
                        breadth: data.breadth || 0,
                        breadthUnit: data.breadthUnit || 'feet',
                        facing: data.facing as PropertyFacing || PropertyFacing.NORTH,
                        landPlotNumber: data.landPlotNumber || '',
                        roadWidth: data.roadWidth || 0,
                        boundaryWall: data.boundaryWall as YesNo || YesNo.NO,
                        waterConnection: data.waterConnection as YesNo || YesNo.NO,
                        electricityConnection: data.electricityConnection as YesNo || YesNo.NO,
                        approvedBy: data.approvedBy || '',
                        nearbyLandmark: data.nearbyLandmark || '',
                        address: data.address || '',
                        description: data.description || '',
                        brokerage: data.brokerage || 0,
                        registrationOffers: data.registrationOffers || ''
                    },
                    landAmenities: {
                        amenities: data?.amenities ?? [],
                        additionalFeatures: data.additionalFeatures ?? '',
                    },
                    ownershipDetails: {
                        ownershipType: data.ownershipType as OwnershipType,
                        name: data.ownerName || '',
                        address: data.ownerAddress || '',
                        possessionStatus: data.possessionStatus as PossessionStatus || PossessionStatus.READY_TO_MOVE,
                        ageOfOwnership: data.ageOfOwnership || 0,
                        renewalStatus: data.renewalStatus as RenewalStatus,
                        leaseholdExpiryDate: data.leaseholdExpiryDate || '',
                        leaseDuration: data.leaseDuration || 0,
                        postedBy: data.postedBy as PostedBy || PostedBy.OWNER,
                        isTransferChargesApplicable: data.isTransferChargesApplicable as YesNo || YesNo.NO,
                        occupancyCertificate: data.occupancyCertificate as YesNo || YesNo.NO,
                        isPreRentedOrLeased: data.isPreRentedOrLeased as YesNo || YesNo.NO
                    },
                    pricing: {
                        listingType: data.listingType as ListingType,
                        expectedPrice: data.expectedPrice || 0,
                        monthlyRent: data.monthlyRent || 0,
                        bookingAmount: data.bookingAmount || 0,
                        securityAmount: data.securityAmount || 0,
                        lockInPeriod: data.lockInPeriod || 0,
                        isMaintenanceChargesIncluded: data.isMaintenanceChargesIncluded as YesNo || YesNo.NO,
                        maintenanceCharge: data.maintenanceCharge || 0,
                        maintenanceFrequency: data.maintenanceFrequency as MaintenanceFrequency,
                        consentOfBrokers: data.consentOfBrokers as YesNo || YesNo.NO,
                        taxAndGovChargesIncluded: data.taxAndGovChargesIncluded as YesNo || YesNo.NO,
                        stampDutyAndRegistrationExpense: data.stampDutyAndRegistrationExpense as YesNo || YesNo.NO,
                        upsInverterChargesIncluded: data.upsInverterChargesIncluded as YesNo || YesNo.NO,
                        isPriceNegotiable: data.isPriceNegotiable as YesNo || YesNo.NO,
                        priceIncludes: data.priceIncludes || []
                    },
                    media: {
                        images: data.images || [],
                        videoUrl: data.videoUrl || '',
                        videoFile: ''
                    }
                } as EditLandPropertyFormData)
                break
        }
    }

    // Handle file upload
    const handleFileUpload = async (
        file: File,
        fieldName: string,
        onChange: (value: string) => void,
        folder: string = 'properties'
    ) => {
        if (!file) return

        setUploadingFiles(prev => ({ ...prev, [fieldName]: true }))
        setUploadErrors(prev => ({ ...prev, [fieldName]: '' }))

        try {
            const result = await uploadFile(
                file,
                async (request) => {
                    const response = await generatePresignedUrl(request)
                    if ('error' in response) {
                        throw new Error('Failed to generate presigned URL')
                    }
                    return response
                },
                folder
            )

            if (result.success && result.key) {
                onChange(result.key)
                toast.success(`${fieldName} uploaded successfully`)
            } else {
                throw new Error(result.error || 'Upload failed')
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Upload failed'
            setUploadErrors(prev => ({ ...prev, [fieldName]: errorMessage }))
            toast.error(`Failed to upload ${fieldName}: ${errorMessage}`)
        } finally {
            setUploadingFiles(prev => ({ ...prev, [fieldName]: false }))
        }
    }

    // Step navigation
    const handleNext = async (e?: React.MouseEvent) => {
        e?.preventDefault()

        const formValues = form.getValues()
        let stepData: any

        switch (currentStep) {
            case 1:
                stepData = formValues.propertyType
                break
            case 2:
                if (propertyCategory === PropertyCategory.LAND) {
                    stepData = (formValues as any).landDetails
                } else if (propertyCategory === PropertyCategory.COMMERCIAL) {
                    stepData = (formValues as any).commercialDetails
                } else {
                    stepData = (formValues as any).propertyDetails
                }
                break
            case 3:
                if (propertyCategory === PropertyCategory.LAND) {
                    stepData = (formValues as any).landAmenities
                } else if (propertyCategory === PropertyCategory.COMMERCIAL) {
                    stepData = (formValues as any).commercialAmenities
                } else {
                    stepData = (formValues as any).amenities
                }
                break
            case 4:
                stepData = formValues.ownershipDetails
                break
            case 5:
                stepData = { ...formValues.pricing, listingType: formValues.propertyType.listingType }
                break
            case 6:
                stepData = (formValues as any).media
                break
            default:
                stepData = {}
        }

        const result = stepSchemas[currentStep - 1].safeParse(stepData)

        console.log(result)

        if (result.success) {
            if (currentStep < 6) {
                let nextStep = currentStep + 1

                if (
                    currentStep === 2 &&
                    propertyCategory === PropertyCategory.LAND &&
                    isOptionalFieldsHidden
                ) {
                    nextStep = 4
                }

                setCurrentStep(nextStep)
                form.clearErrors()
            }
        } else {
            const errors = result.error.issues
            errors.forEach((error: any) => {
                const fieldPath = getStepFields(currentStep)[0] + '.' + error.path.join('.')
                form.setError(fieldPath as any, {
                    type: 'manual',
                    message: error.message,
                })
            })
        }
    }

    const handlePrevious = () => {
        if (currentStep > 1) {
            let prevStep = currentStep - 1

            if (
                currentStep === 4 &&
                propertyCategory === PropertyCategory.LAND &&
                isOptionalFieldsHidden
            ) {
                prevStep = 2
            }

            setCurrentStep(prevStep)
            form.clearErrors()
        }
    }


    const isSubmitStep =
        currentStep === 6 || (currentStep === 5 && isOptionalFieldsHidden);

    const getStepFields = (step: number): string[] => {
        switch (step) {
            case 1:
                return ['propertyType']
            case 2:
                if (propertyCategory === PropertyCategory.LAND) return ['landDetails']
                if (propertyCategory === PropertyCategory.COMMERCIAL) return ['commercialDetails']
                return ['propertyDetails']
            case 3:
                if (propertyCategory === PropertyCategory.LAND) return ['landAmenities']
                if (propertyCategory === PropertyCategory.COMMERCIAL) return ['commercialAmenities']
                return ['amenities']
            case 4:
                return ['ownershipDetails']
            case 5:
                return ['pricing']
            case 6:
                return ['media']
            default:
                return []
        }
    }

    // Transform functions
    const transformResidentialData = (data: EditPropertyFormData) => {
        return {
            listingType: data.propertyType.listingType,
            localityMetadata: data.propertyType.localityMetadata,
            cityId: data.propertyType.city?.id,
            propertyTitle: data.propertyDetails.propertyTitle,
            description: data.propertyDetails.description,
            propertySubType: data.propertyDetails.propertySubType,
            projectId: data.propertyDetails.project,
            projectName: fallBackProjectName,
            nearbyLandmark: data.propertyDetails.nearbyLandmark,
            bhk: data.propertyDetails.bhk,
            bedrooms: data.propertyDetails.bedrooms,
            bathrooms: data.propertyDetails.bathrooms,
            balconies: data.propertyDetails.balconies,
            ageOfProperty: data.propertyDetails.ageOfProperty,
            carpetArea: data.propertyDetails.carpetArea,
            saleableArea: data.propertyDetails.saleableArea,
            builtupArea: data.propertyDetails.builtupArea,
            facing: data.propertyDetails.facing,
            flatNo: data.propertyDetails.flatNo,
            floorNo: data.propertyDetails.floorNo,
            totalFloors: data.propertyDetails.totalFloors,
            yearBuilt: data.propertyDetails.yearBuilt,
            passengerLifts: data.propertyDetails.passengerLifts,
            serviceLifts: data.propertyDetails.serviceLifts,
            numberOfStaircase: data.propertyDetails.numberOfStaircase,
            hasServantRoom: data.propertyDetails.hasServantRoom,
            furnishingStatus: data.propertyDetails.furnishingStatus,
            isParkingAvailable: data.propertyDetails.isParkingAvailable,
            parkingDetails: data.propertyDetails.parkingDetails,
            amenities: data.amenities?.amenities,
            powerBackupOption: data.amenities.powerBackupOption,
            waterAvailability: data.amenities.waterAvailability,
            additionalFeatures: data.amenities.additionalFeatures ?? "",
            ownershipType: (data.ownershipDetails as any).ownershipType,
            ownerName: (data.ownershipDetails as any).name,
            ownerAddress: (data.ownershipDetails as any).address,
            possessionStatus: data.ownershipDetails.possessionStatus,
            ageOfOwnership: data.ownershipDetails.ageOfOwnership,
            renewalStatus: (data.ownershipDetails as any).renewalStatus,
            leaseholdExpiryDate: (data.ownershipDetails as any).leaseholdExpiryDate,
            leaseDuration: (data.ownershipDetails as any).leaseDuration,
            postedBy: data.ownershipDetails.postedBy,
            isTransferChargesApplicable: data.ownershipDetails.isTransferChargesApplicable,
            occupancyCertificate: (data.ownershipDetails as any).occupancyCertificate,
            isPreRentedOrLeased: (data.ownershipDetails as any).isPreRentedOrLeased,
            expectedPrice: (data.pricing as any).expectedPrice,
            monthlyRent: (data.pricing as any).monthlyRent,
            bookingAmount: (data.pricing as any).bookingAmount,
            brokerage: (data.pricing as any).brokerage,
            securityAmount: (data.pricing as any).securityAmount,
            lockInPeriod: (data.pricing as any).lockInPeriod,
            isMaintenanceChargesIncluded: data.pricing.isMaintenanceChargesIncluded,
            maintenanceCharge: (data.pricing as any).maintenanceCharge,
            maintenanceFrequency: (data.pricing as any).maintenanceFrequency,
            consentOfBrokers: data.pricing.consentOfBrokers,
            taxAndGovChargesIncluded: (data.pricing as any).taxAndGovChargesIncluded,
            stampDutyAndRegistrationExpense: data.pricing.stampDutyAndRegistrationExpense,
            upsInverterChargesIncluded: (data.pricing as any).upsInverterChargesIncluded,
            isPriceNegotiable: data.pricing.isPriceNegotiable,
            priceIncludes: data.pricing.priceIncludes,
            images: data.media.images,
            videoUrl: (data.media as any).videoFile || data.media.videoUrl,
        }
    }

    const transformCommercialData = (data: EditCommercialPropertyFormData) => {
        return {
            listingType: data.propertyType.listingType,
            localityMetadata: data.propertyType.localityMetadata,
            cityId: data.propertyType.city?.id,
            propertySubType: data.commercialDetails.propertySubType,
            propertyTitle: data.commercialDetails.propertyTitle,
            projectId: data.commercialDetails.project,
            projectName: fallBackProjectName,
            availableFrom: data.commercialDetails.availableFrom,
            ageOfProperty: data.commercialDetails.ageOfProperty,
            zone: data.commercialDetails.zone,
            locationHub: data.commercialDetails.locationHub,
            sellableArea: data.commercialDetails.sellableArea,
            sellableAreaUnit: data.commercialDetails.sellableAreaUnit,
            carpetArea: data.commercialDetails.carpetArea,
            carpetAreaUnit: data.commercialDetails.carpetAreaUnit,
            totalFloors: data.commercialDetails.totalFloors,
            yourFloor: data.commercialDetails.yourFloor,
            numberOfStaircase: data.commercialDetails.numberOfStaircase,
            serviceLifts: data.commercialDetails.serviceLifts,
            passengerLifts: data.commercialDetails.passengerLifts,
            conferenceRooms: data.commercialDetails.conferenceRooms,
            isParkingAvailable: data.commercialDetails.isParkingAvailable,
            parkingDetails: data.commercialDetails.parkingDetails,
            numberOfSeats: data.commercialDetails.numberOfSeats,
            numberOfCabins: data.commercialDetails.numberOfCabins,
            numberOfMeetingRooms: data.commercialDetails.numberOfMeetingRooms,
            privateWashrooms: data.commercialDetails.privateWashrooms,
            publicWashrooms: data.commercialDetails.publicWashrooms,
            nearbyLandmark: data.commercialDetails.nearbyLandmark,
            address: data.commercialDetails.address,
            description: data.commercialDetails.description,
            brokerageOption: data.commercialDetails.brokerageOption,
            amenities: data.commercialAmenities?.amenities,
            powerBackupOption: data.commercialAmenities.powerBackupOption,
            waterAvailability: data.commercialAmenities.waterAvailability,
            additionalFeatures: data.commercialAmenities.additionalFeatures ?? '',
            ownershipType: (data.ownershipDetails as any).ownershipType,
            ownerName: (data.ownershipDetails as any).name,
            ownerAddress: (data.ownershipDetails as any).address,
            possessionStatus: data.ownershipDetails.possessionStatus,
            ageOfOwnership: data.ownershipDetails.ageOfOwnership,
            renewalStatus: (data.ownershipDetails as any).renewalStatus,
            leaseholdExpiryDate: (data.ownershipDetails as any).leaseholdExpiryDate,
            leaseDuration: (data.ownershipDetails as any).leaseDuration,
            postedBy: data.ownershipDetails.postedBy,
            isTransferChargesApplicable: data.ownershipDetails.isTransferChargesApplicable,
            occupancyCertificate: (data.ownershipDetails as any).occupancyCertificate,
            isPreRentedOrLeased: (data.ownershipDetails as any).isPreRentedOrLeased,
            expectedPrice: (data.pricing as any).expectedPrice,
            monthlyRent: (data.pricing as any).monthlyRent,
            bookingAmount: (data.pricing as any).bookingAmount,
            brokerage: (data.pricing as any).brokerage,
            securityAmount: (data.pricing as any).securityAmount,
            lockInPeriod: (data.pricing as any).lockInPeriod,
            isMaintenanceChargesIncluded: data.pricing.isMaintenanceChargesIncluded,
            maintenanceCharge: (data.pricing as any).maintenanceCharge,
            maintenanceFrequency: (data.pricing as any).maintenanceFrequency,
            consentOfBrokers: data.pricing.consentOfBrokers,
            taxAndGovChargesIncluded: (data.pricing as any).taxAndGovChargesIncluded,
            stampDutyAndRegistrationExpense: data.pricing.stampDutyAndRegistrationExpense,
            upsInverterChargesIncluded: (data.pricing as any).upsInverterChargesIncluded,
            isPriceNegotiable: data.pricing.isPriceNegotiable,
            priceIncludes: data.pricing.priceIncludes,
            images: data.media.images,
            videoUrl: (data.media as any).videoFile || data.media.videoUrl,
        }
    }

    const transformLandData = (data: EditLandPropertyFormData) => {
        return {
            listingType: data.propertyType.listingType,
            localityMetadata: data.propertyType.localityMetadata,
            cityId: data.propertyType.city?.id,
            propertyTitle: data.landDetails.propertyTitle,
            landType: data.landDetails.landType,
            area: data.landDetails.area,
            areaUnit: data.landDetails.areaUnit,
            length: data.landDetails.length,
            lengthUnit: data.landDetails.lengthUnit,
            breadth: data.landDetails.breadth,
            breadthUnit: data.landDetails.breadthUnit,
            facing: data.landDetails.facing,
            landPlotNumber: data.landDetails.landPlotNumber,
            roadWidth: data.landDetails.roadWidth,
            boundaryWall: data.landDetails.boundaryWall,
            waterConnection: data.landDetails.waterConnection,
            electricityConnection: data.landDetails.electricityConnection,
            approvedBy: data.landDetails.approvedBy,
            nearbyLandmark: data.landDetails.nearbyLandmark,
            address: data.landDetails.address,
            description: data.landDetails.description,
            brokerage: data.landDetails.brokerage,
            registrationOffers: data.landDetails.registrationOffers,
            amenities: data.landAmenities?.amenities,
            additionalFeatures: data.landAmenities.additionalFeatures ?? '',
            ownershipType: (data.ownershipDetails as any).ownershipType,
            ownerName: (data.ownershipDetails as any).name,
            ownerAddress: (data.ownershipDetails as any).address,
            possessionStatus: data.ownershipDetails.possessionStatus,
            ageOfOwnership: data.ownershipDetails.ageOfOwnership,
            renewalStatus: (data.ownershipDetails as any).renewalStatus,
            leaseholdExpiryDate: (data.ownershipDetails as any).leaseholdExpiryDate,
            leaseDuration: (data.ownershipDetails as any).leaseDuration,
            postedBy: data.ownershipDetails.postedBy,
            isTransferChargesApplicable: data.ownershipDetails.isTransferChargesApplicable,
            occupancyCertificate: (data.ownershipDetails as any).occupancyCertificate,
            isPreRentedOrLeased: (data.ownershipDetails as any).isPreRentedOrLeased,
            expectedPrice: (data.pricing as any).expectedPrice,
            monthlyRent: (data.pricing as any).monthlyRent,
            bookingAmount: (data.pricing as any).bookingAmount,
            securityAmount: (data.pricing as any).securityAmount,
            lockInPeriod: (data.pricing as any).lockInPeriod,
            isMaintenanceChargesIncluded: data.pricing.isMaintenanceChargesIncluded,
            maintenanceCharge: (data.pricing as any).maintenanceCharge,
            maintenanceFrequency: (data.pricing as any).maintenanceFrequency,
            consentOfBrokers: data.pricing.consentOfBrokers,
            taxAndGovChargesIncluded: (data.pricing as any).taxAndGovChargesIncluded,
            stampDutyAndRegistrationExpense: data.pricing.stampDutyAndRegistrationExpense,
            upsInverterChargesIncluded: (data.pricing as any).upsInverterChargesIncluded,
            isPriceNegotiable: data.pricing.isPriceNegotiable,
            priceIncludes: data.pricing.priceIncludes,
            images: data.media.images,
            videoUrl: (data.media as any).videoFile || data.media.videoUrl,
        }
    }

    const onSubmit = async (data: EditPropertyFormData | EditCommercialPropertyFormData | EditLandPropertyFormData) => {
        const isUploading = Object.values(uploadingFiles).some(uploading => uploading)
        if (isUploading) {
            toast.error('Please wait for all file uploads to complete before submitting.')
            return
        }

        setIsSubmitting(true)

        try {
            let result: any

            switch (mode) {
                case 'residential':
                    const residentialPayload = transformResidentialData(data as EditPropertyFormData)
                    result = await updateResidentialProperty({
                        id: propertyId,
                        data: deepFilterObjectValues(residentialPayload)
                    }).unwrap()
                    break

                case 'commercial':
                    const commercialPayload = transformCommercialData(data as EditCommercialPropertyFormData)
                    result = await updateCommercialProperty({
                        id: propertyId,
                        data: deepFilterObjectValues(commercialPayload)
                    }).unwrap()
                    break

                case 'land':
                    const landPayload = transformLandData(data as EditLandPropertyFormData)
                    result = await updateLandProperty({
                        id: propertyId,
                        data: deepFilterObjectValues(landPayload)
                    }).unwrap()
                    break
            }
            toast.success('Property updated successfully!', {
                description: `${propertyData?.propertyTitle} has been updated successfully.`
            })
            onCancel()

        } catch (error: any) {
            console.error('Error updating property:', error)
            toast.error(`Error updating property: ${error?.data?.message || error.message || 'Unknown error'}`)
        } finally {
            setIsSubmitting(false)
        }
    }
    const imgConfig = UploadFieldConfig[UploadField.PROPERTY_IMAGES];
    const vidConfig = UploadFieldConfig[UploadField.PROPERTY_VIDEO];
    const videoUploadPath = "properties/videos";
    const imgUploadPath = "properties/images";
    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="flex h-full">
                    <StepperSidebar steps={steps} currentStep={currentStep} />

                    <div className="flex-1 overflow-y-auto p-8">
                        <div className="mx-auto max-w-4xl">
                            <div className="mb-8">
                                <div className="flex items-center gap-4 mb-4">
                                    <Button variant="ghost" onClick={onCancel}>
                                        <ArrowLeft className="size-5" />
                                    </Button>
                                    <div>
                                        <h1 className="text-3xl font-bold text-gray-900">
                                            Edit {mode.charAt(0).toUpperCase() + mode.slice(1)} Property
                                        </h1>
                                        <p className="text-gray-600">
                                            Update your property details
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {currentStep === 1 && (
                                <div>
                                    <PropertyTypeStep form={form} isEditMode propertyData={propertyData} />
                                </div>
                            )}

                            {currentStep === 2 && propertyCategory === PropertyCategory.LAND && (
                                <LandDetailsStep control={form.control} isOptionalFieldsHidden={isOptionalFieldsHidden} />
                            )}

                            {currentStep === 2 && propertyCategory === PropertyCategory.COMMERCIAL && (
                                <CommercialDetailsStep form={form} setFallBackProjectName={setFallBackProjectName} isOptionalFieldsHidden={isOptionalFieldsHidden} />
                            )}

                            {currentStep === 2 && propertyCategory === PropertyCategory.RESIDENTIAL && (
                                <Card className="border-gray-200">
                                    <CardHeader>
                                        <CardTitle>Property Details</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        <FormField
                                            control={form.control}
                                            name="propertyDetails.propertyTitle"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Property Title *</FormLabel>
                                                    <FormControl>
                                                        <Input {...field} placeholder="e.g., 3 BHK Luxury Apartment in Bandra" />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="propertyDetails.description"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Property Description *</FormLabel>
                                                    <FormControl>
                                                        <Textarea {...field} placeholder="Describe the property in detail..." rows={5} maxLength={400} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        {propertyCategory === PropertyCategory.RESIDENTIAL && (
                                            <FormField
                                                control={form.control}
                                                name="propertyDetails.propertySubType"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Property Sub Type *</FormLabel>
                                                        <Select onValueChange={field.onChange} value={field.value}>
                                                            <FormControl>
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Select property sub type" />
                                                                </SelectTrigger>
                                                            </FormControl>
                                                            <SelectContent>
                                                                {getEnumEntries(ResidentialPropertyType).map(({ value, label }) => (
                                                                    <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        )}

                                        {!isOptionalFieldsHidden && (
                                            <>
                                                <div className="grid gap-6 md:grid-cols-3">
                                                    <FormField
                                                        control={form.control}
                                                        name="propertyDetails.project"
                                                        render={({ field }) => (
                                                            <FormItem className="relative">
                                                                <FormLabel>Project</FormLabel>
                                                                <SearchSelect
                                                                    data={projectsData?.projects?.map(
                                                                        (item) => ({
                                                                            _id: item?.id,
                                                                            name: item?.projectName,
                                                                        })
                                                                    ) as any}
                                                                    value={field.value}
                                                                    placeholder="Select Project"
                                                                    emptyText="No Project found"
                                                                    enableFallbackAdd
                                                                    onFallbackSelect={(searchValue) => {
                                                                        setFallBackProjectName(searchValue)
                                                                    }}
                                                                    onChangeSelect={val => {
                                                                        field.onChange(val);
                                                                    }}
                                                                />
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                    <FormField
                                                        control={form.control}
                                                        name="propertyDetails.nearbyLandmark"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel>Nearby Landmark</FormLabel>
                                                                <FormControl>
                                                                    <Input {...field} placeholder="e.g., Near Metro Station" />
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                    <FormField
                                                        control={form.control}
                                                        name="propertyDetails.bhk"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel>BHK</FormLabel>
                                                                <Select onValueChange={field.onChange} value={field.value}>
                                                                    <FormControl>
                                                                        <SelectTrigger>
                                                                            <SelectValue placeholder="Select BHK type" />
                                                                        </SelectTrigger>
                                                                    </FormControl>
                                                                    <SelectContent>
                                                                        {getEnumEntries(BHKType).map(({ value, label }) => (
                                                                            <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                        ))}
                                                                    </SelectContent>
                                                                </Select>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                </div>

                                                <div className="grid gap-6 md:grid-cols-3">
                                                    <FormField
                                                        control={form.control}
                                                        name="propertyDetails.bedrooms"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel>Bedrooms</FormLabel>
                                                                <FormControl>
                                                                    <Input {...field} type="number" placeholder="3" />
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                    <FormField
                                                        control={form.control}
                                                        name="propertyDetails.bathrooms"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel>Bathrooms</FormLabel>
                                                                <FormControl>
                                                                    <Input {...field} type="number" placeholder="2" />
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                    <FormField
                                                        control={form.control}
                                                        name="propertyDetails.balconies"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel>Balconies</FormLabel>
                                                                <FormControl>
                                                                    <Input {...field} type="number" placeholder="2" />
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                </div>

                                                <FormField
                                                    control={form.control}
                                                    name="propertyDetails.ageOfProperty"
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Age of Property (years)</FormLabel>
                                                            <FormControl>
                                                                <Input {...field} type="number" placeholder="5" />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            </>
                                        )}
                                        <div className="grid gap-6 md:grid-cols-3">
                                            <FormField
                                                control={form.control}
                                                name="propertyDetails.carpetArea"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Carpet Area (sq.ft) *</FormLabel>
                                                        <FormControl>
                                                            <Input {...field} type="number" placeholder="1200" />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="propertyDetails.saleableArea"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Saleable Area (sq.ft) *</FormLabel>
                                                        <FormControl>
                                                            <Input {...field} type="number" placeholder="1300" />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            {!isOptionalFieldsHidden && (
                                                <FormField
                                                    control={form.control}
                                                    name="propertyDetails.builtupArea"
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Built-up Area (sq.ft)</FormLabel>
                                                            <FormControl>
                                                                <Input {...field} type="number" placeholder="1500" />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            )}
                                        </div>
                                        {!isOptionalFieldsHidden && (
                                            <>
                                                <div className="grid gap-6 md:grid-cols-2">
                                                    <FormField
                                                        control={form.control}
                                                        name="propertyDetails.facing"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel>Property Facing</FormLabel>
                                                                <Select onValueChange={field.onChange} value={field.value}>
                                                                    <FormControl>
                                                                        <SelectTrigger>
                                                                            <SelectValue placeholder="Select facing" />
                                                                        </SelectTrigger>
                                                                    </FormControl>
                                                                    <SelectContent>
                                                                        {getEnumEntries(PropertyFacing).map(({ value, label }) => (
                                                                            <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                        ))}
                                                                    </SelectContent>
                                                                </Select>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                    <FormField
                                                        control={form.control}
                                                        name="propertyDetails.yearBuilt"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel>Year Built</FormLabel>
                                                                <FormControl>
                                                                    <Input {...field} type="number" placeholder="2020" />
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                </div>

                                                <div className="grid gap-6 md:grid-cols-3">
                                                    <FormField
                                                        control={form.control}
                                                        name="propertyDetails.flatNo"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel>Flat No</FormLabel>
                                                                <FormControl>
                                                                    <Input {...field} placeholder="e.g., 501" type="number" />
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                    <FormField
                                                        control={form.control}
                                                        name="propertyDetails.floorNo"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel>Floor No</FormLabel>
                                                                <FormControl>
                                                                    <Input {...field} placeholder="e.g., 5" type="number" />
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                    <FormField
                                                        control={form.control}
                                                        name="propertyDetails.totalFloors"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel>Total Floors</FormLabel>
                                                                <FormControl>
                                                                    <Input {...field} type="number" placeholder="15" />
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                </div>

                                                <div className="grid gap-6 md:grid-cols-3">
                                                    <FormField
                                                        control={form.control}
                                                        name="propertyDetails.passengerLifts"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel>Passenger Lifts</FormLabel>
                                                                <FormControl>
                                                                    <Input {...field} type="number" placeholder="2" />
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                    <FormField
                                                        control={form.control}
                                                        name="propertyDetails.serviceLifts"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel>Service Lifts</FormLabel>
                                                                <FormControl>
                                                                    <Input {...field} type="number" placeholder="1" />
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                    <FormField
                                                        control={form.control}
                                                        name="propertyDetails.numberOfStaircase"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel>No. of Staircase</FormLabel>
                                                                <FormControl>
                                                                    <Input {...field} type="number" placeholder="2" />
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                </div>
                                            </>
                                        )}
                                        <div className="grid gap-6 md:grid-cols-2">
                                            <FormField
                                                control={form.control}
                                                name="propertyDetails.hasServantRoom"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Servant Room *</FormLabel>
                                                        <Select onValueChange={field.onChange} value={field.value}>
                                                            <FormControl>
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Select option" />
                                                                </SelectTrigger>
                                                            </FormControl>
                                                            <SelectContent>
                                                                {getEnumEntries(YesNo).map(({ value, label }) => (
                                                                    <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="propertyDetails.furnishingStatus"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Furnishing Status *</FormLabel>
                                                        <Select onValueChange={field.onChange} value={field.value}>
                                                            <FormControl>
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Select furnishing status" />
                                                                </SelectTrigger>
                                                            </FormControl>
                                                            <SelectContent>
                                                                {getEnumEntries(FurnishingStatus).map(({ value, label }) => (
                                                                    <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>

                                        <div className="border-t pt-6">
                                            <h4 className="mb-4 text-lg font-semibold">Parking Details</h4>
                                            <FormField
                                                control={form.control}
                                                name="propertyDetails.isParkingAvailable"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Is Parking Available? *</FormLabel>
                                                        <Select onValueChange={field.onChange} value={field.value}>
                                                            <FormControl>
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Select option" />
                                                                </SelectTrigger>
                                                            </FormControl>
                                                            <SelectContent>
                                                                {getEnumEntries(YesNo).map(({ value, label }) => (
                                                                    <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            {isParkingAvailable === YesNo.YES && (
                                                <div className="mt-6 space-y-4">
                                                    {parkingDetails && parkingDetails.length > 0 && parkingDetails.map((_, index) => (
                                                        <div key={index} className="rounded-lg border p-4">
                                                            <div className="mb-3 flex items-center justify-between">
                                                                <h5 className="font-medium">Parking Slot {index + 1}</h5>
                                                                <Button
                                                                    type="button"
                                                                    variant="destructive"
                                                                    size="sm"
                                                                    onClick={() => {
                                                                        const current = form.getValues('propertyDetails.parkingDetails') || []
                                                                        form.setValue('propertyDetails.parkingDetails', current.filter((_, i) => i !== index))
                                                                    }}
                                                                >
                                                                    Remove
                                                                </Button>
                                                            </div>
                                                            <div className="grid gap-4 md:grid-cols-2">
                                                                <FormField
                                                                    control={form.control}
                                                                    name={`propertyDetails.parkingDetails.${index}.isFreeParking` as any}
                                                                    render={({ field }) => (
                                                                        <FormItem>
                                                                            <FormLabel>Is Free Parking? *</FormLabel>
                                                                            <Select onValueChange={field.onChange} value={field.value as any}>
                                                                                <FormControl>
                                                                                    <SelectTrigger>
                                                                                        <SelectValue placeholder="Select option" />
                                                                                    </SelectTrigger>
                                                                                </FormControl>
                                                                                <SelectContent>
                                                                                    {getEnumEntries(YesNo).map(({ value, label }) => (
                                                                                        <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                                    ))}
                                                                                </SelectContent>
                                                                            </Select>
                                                                            <FormMessage />
                                                                        </FormItem>
                                                                    )}
                                                                />
                                                                <FormField
                                                                    control={form.control}
                                                                    name={`propertyDetails.parkingDetails.${index}.numberOfVehicles` as any}
                                                                    render={({ field }) => (
                                                                        <FormItem>
                                                                            <FormLabel>No. of Vehicles *</FormLabel>
                                                                            <FormControl>
                                                                                <Input {...field} type="number" placeholder="1" />
                                                                            </FormControl>
                                                                            <FormMessage />
                                                                        </FormItem>
                                                                    )}
                                                                />
                                                                <FormField
                                                                    control={form.control}
                                                                    name={`propertyDetails.parkingDetails.${index}.parkingType` as any}
                                                                    render={({ field }) => (
                                                                        <FormItem>
                                                                            <FormLabel>Type of Parking *</FormLabel>
                                                                            <Select onValueChange={field.onChange} value={field.value as any}>
                                                                                <FormControl>
                                                                                    <SelectTrigger>
                                                                                        <SelectValue placeholder="Select parking type" />
                                                                                    </SelectTrigger>
                                                                                </FormControl>
                                                                                <SelectContent>
                                                                                    {getEnumEntries(ParkingType).map(({ value, label }) => (
                                                                                        <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                                    ))}
                                                                                </SelectContent>
                                                                            </Select>
                                                                            <FormMessage />
                                                                        </FormItem>
                                                                    )}
                                                                />
                                                                <FormField
                                                                    control={form.control}
                                                                    name={`propertyDetails.parkingDetails.${index}.vehicleType` as any}
                                                                    render={({ field }) => (
                                                                        <FormItem>
                                                                            <FormLabel>Type of Vehicle *</FormLabel>
                                                                            <Select onValueChange={field.onChange} value={field.value as any}>
                                                                                <FormControl>
                                                                                    <SelectTrigger>
                                                                                        <SelectValue placeholder="Select vehicle type" />
                                                                                    </SelectTrigger>
                                                                                </FormControl>
                                                                                <SelectContent>
                                                                                    {getEnumEntries(VehicleType).map(({ value, label }) => (
                                                                                        <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                                    ))}
                                                                                </SelectContent>
                                                                            </Select>
                                                                            <FormMessage />
                                                                        </FormItem>
                                                                    )}
                                                                />
                                                            </div>
                                                        </div>
                                                    ))}
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        onClick={() => {
                                                            const current = form.getValues('propertyDetails.parkingDetails') || []
                                                            form.setValue('propertyDetails.parkingDetails', [
                                                                ...current,
                                                                {
                                                                    isFreeParking: YesNo.NO,
                                                                    numberOfVehicles: 1,
                                                                    parkingType: ParkingType.COVERED,
                                                                    vehicleType: VehicleType.FOUR_WHEELER,
                                                                },
                                                            ])
                                                        }}
                                                    >
                                                        + Add Parking Slot
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {currentStep === 3 && propertyCategory === PropertyCategory.LAND && !isOptionalFieldsHidden && (
                                <LandAmenitiesStep control={form.control} />
                            )}

                            {currentStep === 3 && propertyCategory === PropertyCategory.COMMERCIAL && (
                                <CommercialAmenitiesStep control={form.control} isOptionalFieldsHidden={isOptionalFieldsHidden} />
                            )}

                            {currentStep === 3 && propertyCategory === PropertyCategory.RESIDENTIAL && (
                                <Card className="border-gray-200">
                                    <CardHeader>
                                        <CardTitle>Features & Amenities</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        {!isOptionalFieldsHidden && (
                                            <>
                                                <FormField
                                                    control={form.control}
                                                    name="amenities.amenities"
                                                    render={() => (
                                                        <FormItem>
                                                            <FormLabel className="mb-4 block">Society Amenities</FormLabel>
                                                            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                                                                {getEnumEntries(SocietyAmenity).map(({ value, label }) => (
                                                                    <FormField
                                                                        key={value}
                                                                        control={form.control}
                                                                        name="amenities.amenities"
                                                                        render={({ field }) => (
                                                                            <FormItem className="flex items-center space-x-2">
                                                                                <FormControl>
                                                                                    <Checkbox
                                                                                        checked={field.value?.includes(value)}
                                                                                        onCheckedChange={(checked) => {
                                                                                            const fieldValue = field.value || []
                                                                                            return checked
                                                                                                ? field.onChange([...fieldValue, value])
                                                                                                : field.onChange(fieldValue.filter((v) => v !== value))
                                                                                        }}
                                                                                    />
                                                                                </FormControl>
                                                                                <FormLabel className="!mt-0 font-normal text-gray-700">
                                                                                    {label}
                                                                                </FormLabel>
                                                                            </FormItem>
                                                                        )}
                                                                    />
                                                                ))}
                                                            </div>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />

                                                <div className="border-t pt-6">
                                                    <FormField
                                                        control={form.control}
                                                        name="amenities.amenities"
                                                        render={() => (
                                                            <FormItem>
                                                                <FormLabel className="mb-4 block">Property Features</FormLabel>
                                                                <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                                                                    {getEnumEntries(PropertyFeature).map(({ value, label }) => (
                                                                        <FormField
                                                                            key={value}
                                                                            control={form.control}
                                                                            name="amenities.amenities"
                                                                            render={({ field }) => (
                                                                                <FormItem className="flex items-center space-x-2">
                                                                                    <FormControl>
                                                                                        <Checkbox
                                                                                            checked={field.value?.includes(value)}
                                                                                            onCheckedChange={(checked) => {
                                                                                                const fieldValue = field.value || []
                                                                                                return checked
                                                                                                    ? field.onChange([...fieldValue, value])
                                                                                                    : field.onChange(fieldValue.filter((v) => v !== value))
                                                                                            }}
                                                                                        />
                                                                                    </FormControl>
                                                                                    <FormLabel className="!mt-0 font-normal text-gray-700">
                                                                                        {label}
                                                                                    </FormLabel>
                                                                                </FormItem>
                                                                            )}
                                                                        />
                                                                    ))}
                                                                </div>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                </div>
                                            </>
                                        )}
                                        <div className="border-t pt-6">
                                            <div className="grid gap-6 md:grid-cols-2">
                                                <FormField
                                                    control={form.control}
                                                    name="amenities.powerBackupOption"
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Power Backup Options *</FormLabel>
                                                            <Select onValueChange={field.onChange} value={field.value}>
                                                                <FormControl>
                                                                    <SelectTrigger>
                                                                        <SelectValue placeholder="Select power backup option" />
                                                                    </SelectTrigger>
                                                                </FormControl>
                                                                <SelectContent>
                                                                    {getEnumEntries(PowerBackupOption).map(({ value, label }) => (
                                                                        <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />

                                                <FormField
                                                    control={form.control}
                                                    name="amenities.waterAvailability"
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Water Availability *</FormLabel>
                                                            <Select onValueChange={field.onChange} value={field.value}>
                                                                <FormControl>
                                                                    <SelectTrigger>
                                                                        <SelectValue placeholder="Select water availability" />
                                                                    </SelectTrigger>
                                                                </FormControl>
                                                                <SelectContent>
                                                                    {getEnumEntries(WaterAvailability).map(({ value, label }) => (
                                                                        <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            </div>
                                        </div>
                                        {!isOptionalFieldsHidden && (
                                            <div className="border-t pt-6">
                                                <FormField
                                                    control={form.control}
                                                    name="amenities.additionalFeatures"
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Additional Features</FormLabel>
                                                            <FormControl>
                                                                <Textarea {...field} placeholder="Mention any additional features..." rows={4} maxLength={400} />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            )}

                            {currentStep === 4 && (
                                <Card className="border-gray-200">
                                    <CardHeader>
                                        <CardTitle>Ownership Details</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        {listingType === ListingType.SALE && (
                                            <FormField
                                                control={form.control}
                                                name={'ownershipDetails.ownershipType' as any}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Ownership Type *</FormLabel>
                                                        <Select onValueChange={field.onChange} value={field.value as any}>
                                                            <FormControl>
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Select ownership type" />
                                                                </SelectTrigger>
                                                            </FormControl>
                                                            <SelectContent>
                                                                {getEnumEntries(OwnershipType).map(({ value, label }) => (
                                                                    <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        )}

                                        {(listingType === ListingType.RENT || ownershipType === OwnershipType.FREEHOLD) && (
                                            <>
                                                <FormField
                                                    control={form.control}
                                                    name={'ownershipDetails.name' as any}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Name *</FormLabel>
                                                            <FormControl>
                                                                <Input {...field} placeholder="Owner name" />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />

                                                <FormField
                                                    control={form.control}
                                                    name={'ownershipDetails.address' as any}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Address *</FormLabel>
                                                            <FormControl>
                                                                <Input {...field} placeholder="Owner address" maxLength={400} />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            </>
                                        )}

                                        <FormField
                                            control={form.control}
                                            name={'ownershipDetails.possessionStatus' as any}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Possession Status *</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value as any}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select possession status" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            {getEnumEntries(PossessionStatus).map(({ value, label }) => (
                                                                <SelectItem key={value} value={value}>{label}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name={'ownershipDetails.ageOfOwnership' as any}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Age of Ownership (years) *</FormLabel>
                                                    <FormControl>
                                                        <Input {...field} type="number" placeholder="5" />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        {ownershipType === OwnershipType.LEASEHOLD && listingType === ListingType.SALE && (
                                            <>
                                                <FormField
                                                    control={form.control}
                                                    name={'ownershipDetails.renewalStatus' as any}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Renewal Status *</FormLabel>
                                                            <Select onValueChange={field.onChange} value={field.value as any}>
                                                                <FormControl>
                                                                    <SelectTrigger>
                                                                        <SelectValue placeholder="Select renewal status" />
                                                                    </SelectTrigger>
                                                                </FormControl>
                                                                <SelectContent>
                                                                    {getEnumEntries(RenewalStatus).map(({ value, label }) => (
                                                                        <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />

                                                <FormField
                                                    control={form.control}
                                                    name={'ownershipDetails.leaseholdExpiryDate' as any}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Leasehold Expiry Date *</FormLabel>
                                                            <FormControl>
                                                                <Input {...field} type="date" />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />

                                                <FormField
                                                    control={form.control}
                                                    name={'ownershipDetails.leaseDuration' as any}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Lease Duration (years) *</FormLabel>
                                                            <FormControl>
                                                                <Input {...field} type="number" placeholder="99" />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            </>
                                        )}

                                        <FormField
                                            control={form.control}
                                            name={'ownershipDetails.postedBy' as any}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Posted By *</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value as any}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select who is posting" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            {getEnumEntries(PostedBy).map(({ value, label }) => (
                                                                <SelectItem key={value} value={value}>{label}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name={'ownershipDetails.isTransferChargesApplicable' as any}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Is Transfer Charges Applicable? *</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value as any}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select option" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            {getEnumEntries(YesNo).map(({ value, label }) => (
                                                                <SelectItem key={value} value={value}>{label}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        {listingType === ListingType.SALE && (
                                            <>
                                                <FormField
                                                    control={form.control}
                                                    name={'ownershipDetails.occupancyCertificate' as any}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Occupancy Certificate *</FormLabel>
                                                            <Select onValueChange={field.onChange} value={field.value as any}>
                                                                <FormControl>
                                                                    <SelectTrigger>
                                                                        <SelectValue placeholder="Select option" />
                                                                    </SelectTrigger>
                                                                </FormControl>
                                                                <SelectContent>
                                                                    {getEnumEntries(YesNo).map(({ value, label }) => (
                                                                        <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />

                                                <FormField
                                                    control={form.control}
                                                    name={'ownershipDetails.isPreRentedOrLeased' as any}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Is it Pre-Rented/Pre-Leased? *</FormLabel>
                                                            <Select onValueChange={field.onChange} value={field.value as any}>
                                                                <FormControl>
                                                                    <SelectTrigger>
                                                                        <SelectValue placeholder="Select option" />
                                                                    </SelectTrigger>
                                                                </FormControl>
                                                                <SelectContent>
                                                                    {getEnumEntries(YesNo).map(({ value, label }) => (
                                                                        <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            </>
                                        )}
                                    </CardContent>
                                </Card>
                            )}

                            {currentStep === 5 && (
                                <Card className="border-gray-200">
                                    <CardHeader>
                                        <CardTitle>Pricing Details</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        {listingType === ListingType.SALE ? (
                                            <>
                                                <FormField
                                                    control={form.control}
                                                    name={'pricing.expectedPrice' as any}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Expected Price *</FormLabel>
                                                            <FormControl>
                                                                <Input {...field} type="number" placeholder="25000000" />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                                {!isOptionalFieldsHidden && (
                                                    <>
                                                        <FormField
                                                            control={form.control}
                                                            name={'pricing.bookingAmount' as any}
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel>Booking Amount</FormLabel>
                                                                    <FormControl>
                                                                        <Input {...field} type="number" placeholder="100000" />
                                                                    </FormControl>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />

                                                        <FormField
                                                            control={form.control}
                                                            name={'pricing.brokerage' as any}
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel>Brokerage</FormLabel>
                                                                    <FormControl>
                                                                        <Input {...field} type="number" placeholder="50000" />
                                                                    </FormControl>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                    </>
                                                )}
                                                <FormField
                                                    control={form.control}
                                                    name={'pricing.upsInverterChargesIncluded' as any}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>UPS/Inverter Charges Included? *</FormLabel>
                                                            <Select onValueChange={field.onChange} value={field.value as any}>
                                                                <FormControl>
                                                                    <SelectTrigger>
                                                                        <SelectValue placeholder="Select option" />
                                                                    </SelectTrigger>
                                                                </FormControl>
                                                                <SelectContent>
                                                                    {getEnumEntries(YesNo).map(({ value, label }) => (
                                                                        <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            </>
                                        ) : (
                                            <>
                                                <FormField
                                                    control={form.control}
                                                    name={'pricing.monthlyRent' as any}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Monthly Rent *</FormLabel>
                                                            <FormControl>
                                                                <Input {...field} type="number" placeholder="50000" />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                                {!isOptionalFieldsHidden && (
                                                    <>
                                                        <FormField
                                                            control={form.control}
                                                            name={'pricing.securityAmount' as any}
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel>Security Amount</FormLabel>
                                                                    <FormControl>
                                                                        <Input {...field} type="number" placeholder="100000" />
                                                                    </FormControl>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />

                                                        <FormField
                                                            control={form.control}
                                                            name={'pricing.lockInPeriod' as any}
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel>Lock-in Period (months)</FormLabel>
                                                                    <FormControl>
                                                                        <Input {...field} type="number" placeholder="12" />
                                                                    </FormControl>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                    </>
                                                )}
                                            </>
                                        )}

                                        <FormField
                                            control={form.control}
                                            name={'pricing.isMaintenanceChargesIncluded' as any}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Is Maintenance Charges Included? *</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value as any}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select option" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            {getEnumEntries(YesNo).map(({ value, label }) => (
                                                                <SelectItem key={value} value={value}>{label}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        {isMaintenanceIncluded === YesNo.YES && (
                                            <>
                                                <FormField
                                                    control={form.control}
                                                    name={'pricing.maintenanceCharge' as any}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Maintenance Charge *</FormLabel>
                                                            <FormControl>
                                                                <Input {...field} type="number" placeholder="5000" />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />

                                                <FormField
                                                    control={form.control}
                                                    name={'pricing.maintenanceFrequency' as any}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Frequency of Maintenance *</FormLabel>
                                                            <Select onValueChange={field.onChange} value={field.value as any}>
                                                                <FormControl>
                                                                    <SelectTrigger>
                                                                        <SelectValue placeholder="Select frequency" />
                                                                    </SelectTrigger>
                                                                </FormControl>
                                                                <SelectContent>
                                                                    {getEnumEntries(MaintenanceFrequency).map(({ value, label }) => (
                                                                        <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            </>
                                        )}

                                        <FormField
                                            control={form.control}
                                            name={'pricing.consentOfBrokers' as any}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Consent of Brokers *</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value as any}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select option" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            {getEnumEntries(YesNo).map(({ value, label }) => (
                                                                <SelectItem key={value} value={value}>{label}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        {listingType === ListingType.SALE && (
                                            <FormField
                                                control={form.control}
                                                name={'pricing.taxAndGovChargesIncluded' as any}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Tax & Gov Charges Included? *</FormLabel>
                                                        <Select onValueChange={field.onChange} value={field.value as any}>
                                                            <FormControl>
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Select option" />
                                                                </SelectTrigger>
                                                            </FormControl>
                                                            <SelectContent>
                                                                {getEnumEntries(YesNo).map(({ value, label }) => (
                                                                    <SelectItem key={value} value={value}>{label}</SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        )}

                                        <FormField
                                            control={form.control}
                                            name={'pricing.stampDutyAndRegistrationExpense' as any}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Stamp Duty & Registration Expense *</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value as any}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select option" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            {getEnumEntries(YesNo).map(({ value, label }) => (
                                                                <SelectItem key={value} value={value}>{label}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name={'pricing.isPriceNegotiable' as any}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Is Price Negotiable? *</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value as any}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select option" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            {getEnumEntries(YesNo).map(({ value, label }) => (
                                                                <SelectItem key={value} value={value}>{label}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        {!isOptionalFieldsHidden && (
                                            <FormField
                                                control={form.control}
                                                name={'pricing.priceIncludes' as any}
                                                render={() => (
                                                    <FormItem>
                                                        <FormLabel className="mb-4 block">Price Includes</FormLabel>
                                                        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                                                            {getEnumEntries(PriceIncludesItem).map(({ value, label }) => (
                                                                <FormField
                                                                    key={value}
                                                                    control={form.control}
                                                                    name={'pricing.priceIncludes' as any}
                                                                    render={({ field }) => (
                                                                        <FormItem className="flex items-center space-x-2">
                                                                            <FormControl>
                                                                                <Checkbox
                                                                                    checked={(field.value as any)?.includes(value)}
                                                                                    onCheckedChange={(checked) => {
                                                                                        const fieldValue = (field.value as any) || []
                                                                                        return checked
                                                                                            ? field.onChange([...fieldValue, value])
                                                                                            : field.onChange(fieldValue.filter((v: any) => v !== value))
                                                                                    }}
                                                                                />
                                                                            </FormControl>
                                                                            <FormLabel className="!mt-0 font-normal text-gray-700">
                                                                                {label}
                                                                            </FormLabel>
                                                                        </FormItem>
                                                                    )}
                                                                />
                                                            ))}
                                                        </div>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        )}
                                    </CardContent>
                                </Card>
                            )}

                            {currentStep === 6 && (
                                <Card className="border-gray-200">
                                    <CardHeader>
                                        <CardTitle>Property Images & Videos</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        <div className="space-y-4">
                                            <div>
                                                <FormLabel className="flex flex-row items-center gap-2">
                                                    <span className="flex items-center gap-1">
                                                        <span >
                                                            Property Images
                                                        </span>
                                                    </span>

                                                    <span className="text-xs text-muted-foreground leading-snug">
                                                        - {formatAcceptLabel(imgConfig.accept)} ·
                                                        <span className="ml-1">Max {imgConfig.maxSizeMB}MB</span>
                                                    </span>
                                                </FormLabel>
                                                <div className="space-y-4">
                                                    <div className="flex items-center gap-2">
                                                        <Input
                                                            type="file"
                                                            accept={imgConfig.accept}
                                                            multiple
                                                            className="flex-1"
                                                            onChange={async (e) => {
                                                                const files = Array.from(e.target.files || []);
                                                                if (files.length === 0) return;

                                                                // Validation
                                                                for (const file of files) {
                                                                    if (!imgConfig.mimeTypes.includes(file.type)) {
                                                                        toast.error(`Only ${imgConfig.accept} files allowed.`);
                                                                        return;
                                                                    }
                                                                    if (file.size / 1024 / 1024 > imgConfig.maxSizeMB) {
                                                                        toast.error(`Each image must be < ${imgConfig.maxSizeMB}MB`);
                                                                        return;
                                                                    }
                                                                }

                                                                const currentImages = form.watch("media.images") || [];

                                                                try {
                                                                    const uploadedKeys = await Promise.all(
                                                                        files.map(
                                                                            (file, index) =>
                                                                                new Promise<string>((resolve, reject) => {
                                                                                    handleFileUpload(
                                                                                        file,
                                                                                        `Property Image ${currentImages.length + index + 1}`,
                                                                                        resolve,
                                                                                        imgUploadPath
                                                                                    ).catch(reject);
                                                                                })
                                                                        )
                                                                    );

                                                                    form.setValue("media.images", [...currentImages, ...uploadedKeys]);
                                                                } catch (err) {
                                                                    console.error("Image upload error:", err);
                                                                }
                                                            }}
                                                        />
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            type="button"
                                                            disabled={Object.keys(uploadingFiles).some(key => key.startsWith('Property Image') && uploadingFiles[key])}
                                                        >
                                                            {Object.keys(uploadingFiles).some(key => key.startsWith('Property Image') && uploadingFiles[key]) ? (
                                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                            ) : (
                                                                <Upload className="h-4 w-4" />
                                                            )}
                                                        </Button>
                                                    </div>
                                                    {form.watch('media.images')?.length > 0 && (
                                                        <div className="rounded-lg border p-4">
                                                            <h4 className="mb-2 font-medium">Uploaded Images:</h4>

                                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                                {form.watch('media.images').map((imageKey: string, index: number) => (
                                                                    <div key={index} className="relative group">
                                                                        <div className="relative w-full h-32 overflow-hidden rounded">
                                                                            <Image
                                                                                src={appendS3Base(imageKey)}
                                                                                alt={`Image ${index + 1}`}
                                                                                fill
                                                                                sizes="(max-width: 768px) 100vw, 33vw"
                                                                                className="object-cover"
                                                                            />
                                                                        </div>

                                                                        {/* Remove Button */}
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => {
                                                                                const updated = form.watch('media.images').filter((_: any, i: number) => i !== index)
                                                                                form.setValue('media.images', updated)
                                                                            }}
                                                                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                                                                        >
                                                                            <X className="w-4 h-4" />
                                                                        </button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <FormField
                                                control={form.control}
                                                name={'media.videoUrl' as any}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Property Video URL (Optional)</FormLabel>
                                                        <FormControl>
                                                            <Input {...field} placeholder="https://youtube.com/..." />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            <div className="text-center text-sm text-gray-500">OR</div>

                                            <div>
                                                <FormLabel className="flex flex-row items-center gap-2">
                                                    <span className="flex items-center gap-1">
                                                        <span >
                                                            Upload Video File
                                                        </span>
                                                    </span>

                                                    <span className="text-xs text-muted-foreground leading-snug">
                                                        - {formatAcceptLabel(vidConfig.accept)} ·
                                                        <span className="ml-1">Max {vidConfig.maxSizeMB}MB</span>
                                                    </span>
                                                </FormLabel>
                                                <div className="space-y-4">
                                                    <div className="flex items-center gap-2">
                                                        <Input
                                                            type="file"
                                                            accept={vidConfig.accept}
                                                            className="flex-1"
                                                            onChange={async (e) => {
                                                                const file = e.target.files?.[0];
                                                                if (!file) return;
                                                                if (!vidConfig.mimeTypes.includes(file.type)) {
                                                                    toast.error(`Only ${vidConfig.accept} video formats allowed.`);
                                                                    return;
                                                                }
                                                                if (file.size / 1024 / 1024 > vidConfig.maxSizeMB) {
                                                                    toast.error(`Max video size is ${vidConfig.maxSizeMB}MB`);
                                                                    return;
                                                                }

                                                                await handleFileUpload(
                                                                    file,
                                                                    "Property Video",
                                                                    (key) => {
                                                                        form.setValue("media.videoFile" as any, key);
                                                                        form.setValue("media.videoUrl" as any, ""); // clear URL
                                                                    },
                                                                    videoUploadPath
                                                                );
                                                            }}
                                                        />
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            type="button"
                                                            disabled={uploadingFiles['Property Video']}
                                                        >
                                                            {uploadingFiles['Property Video'] ? (
                                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                            ) : (
                                                                <Upload className="h-4 w-4" />
                                                            )}
                                                        </Button>
                                                    </div>
                                                    {uploadErrors['Property Video'] && (
                                                        <p className="text-sm text-red-600">{uploadErrors['Property Video']}</p>
                                                    )}
                                                    {form.watch("media.videoFile" as any) && (
                                                        <div
                                                            className="rounded-lg border p-4 cursor-pointer hover:bg-gray-100 transition"
                                                            onClick={() => {
                                                                const url = appendS3Base(form.watch("media.videoFile" as any) || "");
                                                                window.open(url, "_blank");
                                                            }}
                                                        >
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-sm text-green-600">
                                                                    ✓ Video file uploaded — Click to view
                                                                </span>

                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        form.setValue("media.videoFile" as any, "");
                                                                    }}
                                                                    className="text-red-600 hover:text-red-700"
                                                                >
                                                                    <X className="h-4 w-4" />
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Navigation Buttons */}
                            <div className="mt-8 flex justify-between">
                                <Button type="button" variant="outline" onClick={currentStep === 1 ? onCancel : handlePrevious}>
                                    {currentStep === 1 ? 'Cancel' : 'Previous'}
                                </Button>
                                <Button
                                    type={isSubmitStep ? 'submit' : 'button'}
                                    onClick={isSubmitStep ? undefined : handleNext}
                                    className="bg-blue-600 hover:bg-blue-700"
                                    disabled={isSubmitting || Object.values(uploadingFiles).some(uploading => uploading)}
                                >
                                    {isSubmitStep ? (
                                        isSubmitting ? 'Updating...' :
                                            Object.values(uploadingFiles).some(uploading => uploading) ? 'Uploading files...' :
                                                'Update Property'
                                    ) : 'Next'}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </Form>
    )
}