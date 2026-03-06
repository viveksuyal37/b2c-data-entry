'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import React, { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'

import { formatAcceptLabel } from '@/components/common/Additional'
import { AddressInput } from '@/components/common/AddressInput'
import { CityFormSelector } from '@/components/common/CityFormSelector'
import { GooglePlacesInput } from '@/components/common/GooglePlacesInput'
import { StepperSidebar } from '@/components/layout/formStepper'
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
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import SearchSelect from '@/components/ui/simple-search-select'
import { Textarea } from '@/components/ui/textarea'
import { ProjectStatus, ProjectType } from '@/enums'
import { EntityType, UploadField, UploadFieldConfig } from '@/enums/mediaConfig.enums'
import { appendS3Base } from '@/lib/helpers/appendS3Base'
import { getEnumEntries } from '@/lib/helpers/enumLabel'
import { useGetAllBuildersQuery } from '@/rtk/services/builderService'
import { useGetGeneralSettingsQuery } from '@/rtk/services/generalSettingService'
import { City } from '@/rtk/services/locationService'
import { useCreateProjectMutation } from '@/rtk/services/projectService'
import { uploadFile, useGeneratePresignedUrlMutation } from '@/rtk/services/s3Service'
import {
  projectStepSchemas,
  type AmenitiesFormData,
  type BasicDetailsFormData,
  type LegalApprovalsFormData,
  type LocationBuilderFormData,
  type PricingMediaFormData,
  type ProjectSpecsFormData,
} from '@/zodSchemas'
import { Loader2, Upload, X } from 'lucide-react'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'

export const projectSteps = [
  { number: 1, title: 'Basic Details', description: 'Project information' },
  { number: 2, title: 'Location & Builder', description: 'Address & builder info' },
  { number: 3, title: 'Project Specifications', description: 'Units & configurations' },
  { number: 4, title: 'Amenities & Features', description: 'Project highlights' },
  { number: 5, title: 'Pricing & Media', description: 'Price & images' },
  { number: 6, title: 'Legal & Approvals', description: 'Documents & compliance' },
]
export const projectRequiredSteps = [
  { number: 1, title: 'Basic Details', description: 'Project information' },
  { number: 2, title: 'Location & Builder', description: 'Address & builder info' },
  { number: 3, title: 'Project Specifications', description: 'Units & configurations' },
  { number: 4, title: 'Pricing & Media', description: 'Price & images' },
  { number: 5, title: 'Contact Information', description: 'Sales Contact Information' },
]

export function AddProjectForm() {
  const { push } = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [isGoogleAddress, setIsGoogleAddress] = useState(false);
  const [selectedCity, setSelectedCity] = useState<City | null>(null)
  const searchParams = useSearchParams();
  const prefillProjectName = searchParams.get("projectName") || "";
  // RTK Query mutations and queries
  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation()
  const [generatePresignedUrl] = useGeneratePresignedUrlMutation()
  const { data: buildersResponse } = useGetAllBuildersQuery({ limit: 1000 })
  const { data } = useGetGeneralSettingsQuery()
  const isOptionalFieldsHidden = data?.isOptionalFieldsHidden

  const builderOptions = React.useMemo(() =>
    buildersResponse?.builders?.map(builder => ({
      _id: builder.id,
      name: `${builder.brandName} (${builder.builderName})`
    })) || [], [buildersResponse]
  )

  // File upload states
  const [uploadingFiles, setUploadingFiles] = useState<Record<string, boolean>>({})
  const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({})

  // Handle file upload to S3 using the reusable uploadFile utility
  const handleFileUpload = async (
    file: File,
    fieldName: string,
    onChange: (value: string) => void,
    folder: string = 'projects'
  ) => {
    if (!file) return

    setUploadingFiles(prev => ({ ...prev, [fieldName]: true }))
    setUploadErrors(prev => ({ ...prev, [fieldName]: '' }))

    try {
      // Use the uploadFile utility from s3Service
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

  // Form instances for each step with proper validation
  const basicDetailsForm = useForm<BasicDetailsFormData>({
    resolver: zodResolver(projectStepSchemas[0]) as any,
    defaultValues: {
      projectName: '',
      tagline: '',
      description: '',
      projectType: ProjectType.RESIDENTIAL,
      projectStatus: ProjectStatus.UPCOMING,
      launchDate: '',
      possessionDate: '',
      reraNumber: '',
    },
    mode: 'onChange',
  })

  const locationBuilderForm = useForm<LocationBuilderFormData>({
    resolver: zodResolver(projectStepSchemas[1]) as any,
    defaultValues: {
      builder: '',
      projectAddress: '',
      localityMetadata: {
        lat: 0,
        long: 0,
        name: '',
        placeId: '',
        placeType: [],
        formattedAddress: '',
      },
      lat: 0,
      long: 0,
      landmark: '',
      cityId: {
        id: "",
        name: "",
      },
      pincode: '',
    },
    mode: 'onChange',
  })

  const projectSpecsForm = useForm<ProjectSpecsFormData>({
    resolver: zodResolver(projectStepSchemas[2]) as any,
    defaultValues: {
      totalArea: 0,
      totalUnits: 0,
      totalTowers: 0,
      floorsPerTower: 0,
      unitConfigs: {
        '1bhk': { enabled: false, units: 0, size: 0, priceRangeTo: '', priceRangeFrom: '' },
        '2bhk': { enabled: false, units: 0, size: 0, priceRangeTo: '', priceRangeFrom: '' },
        '3bhk': { enabled: false, units: 0, size: 0, priceRangeTo: '', priceRangeFrom: '' },
        '4bhk': { enabled: false, units: 0, size: 0, priceRangeTo: '', priceRangeFrom: '' },
        'penthouse': { enabled: false, units: 0, size: 0, priceRangeTo: '', priceRangeFrom: '' },
      },
      openSpace: 0,
      parkingSpaces: 0,
    },
    mode: 'onChange',
  })

  const amenitiesForm = useForm<AmenitiesFormData>({
    resolver: zodResolver(projectStepSchemas[3]) as any,
    defaultValues: {
      amenities: [],
      additionalAmenities: '',
      airportDistance: 0,
      railwayDistance: 0,
      schoolsNearby: '',
      hospitalsNearby: '',
    },
    mode: 'onChange',
  })

  const pricingMediaForm = useForm<PricingMediaFormData>({
    resolver: zodResolver(projectStepSchemas[4]) as any,
    defaultValues: {
      paymentPlan: '',
      coverImage: '',
      galleryImages: [],
      videoUrl: '',
      virtualTour: '',
      projectBrochure: '',
    },
    mode: 'onChange',
  })

  const legalApprovalsForm = useForm<LegalApprovalsFormData>({
    resolver: zodResolver(projectStepSchemas[5]) as any,
    defaultValues: {
      reraDoc: '',
      approvalDoc: '',
      occupancyCert: '',
      environmentClearance: '',
      salesPerson: '',
      salesNumber: '',
      salesEmail: '',
    },
    mode: 'onChange',
  })


  // Get current form based on step
  const getCurrentForm = () => {
    switch (currentStep) {
      case 1: return basicDetailsForm
      case 2: return locationBuilderForm
      case 3: return projectSpecsForm
      case 4: return amenitiesForm
      case 5: return pricingMediaForm
      case 6: return legalApprovalsForm
      default: return basicDetailsForm
    }
  }

  const handleNext = async () => {
    const currentForm = getCurrentForm()
    const isValid = await currentForm.trigger()

    if (!isValid) {
      toast.error('Please fill in all required fields before proceeding.')
      return
    }

    setCurrentStep(prev => {
      if (isOptionalFieldsHidden && prev === 3) {
        return 5
      }

      if (prev < 6) {
        return prev + 1
      }

      return prev
    })
  }


  const handlePrevious = () => {
    setCurrentStep(prev => {
      if (isOptionalFieldsHidden && prev === 5) {
        return 3
      }

      if (prev > 1) {
        return prev - 1
      }

      return prev
    })
  }


  const handleSubmit = async () => {
    const currentForm = getCurrentForm()
    const isValid = await currentForm.trigger()

    if (isValid) {
      // Check if any files are still uploading
      const isUploading = Object.values(uploadingFiles).some(uploading => uploading)
      if (isUploading) {
        toast.error('Please wait for all file uploads to complete before submitting.')
        return
      }

      try {
        // Collect all form data and structure it for API
        const basicDetails = basicDetailsForm.getValues()
        const locationBuilder = locationBuilderForm.getValues()
        const projectSpecs = projectSpecsForm.getValues()
        const amenities = amenitiesForm.getValues()
        const pricingMedia = pricingMediaForm.getValues()
        const legalApprovals = legalApprovalsForm.getValues()

        const projectData = {
          basicDetails,
          locationBuilder: {
            ...locationBuilder,
            cityId: locationBuilder.cityId?.id || ""
          },
          projectSpecs,
          amenities,
          pricingMedia,
          legalApprovals,
        };


        console.log('Submitting project data:', projectData)

        // Submit the project using RTK Query
        await createProject(projectData).unwrap()

        // Show success message
        toast.success('Project created successfully!', {
          description: `${basicDetails.projectName} has been created successfully.`
        })

        // Redirect to projects list
        push('/projects')

      } catch (error: any) {
        console.error('Project creation failed:', error)

        // Handle different types of errors
        if (error?.data?.error) {
          toast.error('Failed to create project', {
            description: error.data.error
          })
        } else if (error?.data?.details) {
          toast.error('Validation failed', {
            description: error.data.details.join(', ')
          })
        } else {
          toast.error('Failed to create project', {
            description: 'Please check all required fields and try again.'
          })
        }
      }
    }
  }

  const cityValue = useWatch({
    control: locationBuilderForm.control,
    name: "cityId",
  });


  const onSelectCity = (city: City) => {
    console.log('Selected city:', city)
    locationBuilderForm.setValue('localityMetadata.name', '')
    setSelectedCity(city)
  }

  const getCityBounds = (city: City) => {
    if (!city?.location?.coordinates || city.location.coordinates.length < 2) return undefined

    const [lng, lat] = city.location.coordinates.map(coord => Number(coord))
    const padding = 0.5 // Approximately 54-56km padding - covers large metro areas

    return {
      north: lat + padding,
      south: lat - padding,
      east: lng + padding,
      west: lng - padding
    }
  }
  const getAddressBounds = (city: City, padding: number) => {
    if (!city?.location?.coordinates || city.location.coordinates.length < 2) return undefined

    const [lng, lat] = city.location.coordinates.map(coord => Number(coord))

    return {
      north: lat + padding,
      south: lat - padding,
      east: lng + padding,
      west: lng - padding
    }
  }

  const handlePlaceSelect = (place: google.maps.places.PlaceResult) => {
    locationBuilderForm.setValue('localityMetadata', {
      lat: place.geometry?.location?.lat() || 0,
      long: place.geometry?.location?.lng() || 0,
      name: place.name || '',
      placeId: place.place_id || '',
      placeType: place.types || [],
      formattedAddress: place.formatted_address ?? ''
    })
    locationBuilderForm.setValue('localityMetadata.name', place.name || '')
  }
  const handleAddressSelect = (place: google.maps.places.PlaceResult) => {
    const lat = place.geometry?.location?.lat();
    const lng = place.geometry?.location?.lng();

    if (lat && lng) {
      locationBuilderForm.setValue('lat', lat);
      locationBuilderForm.setValue('long', lng);
      setIsGoogleAddress(true);
    }
  };

  const coverImgConfig = UploadFieldConfig[UploadField.PROJECT_COVER_IMAGE];
  const galleryConfig = UploadFieldConfig[UploadField.PROJECT_GALLERY];
  const brochureConfig = UploadFieldConfig[UploadField.PROJECT_BROCHURE];
  const reraConfig = UploadFieldConfig[UploadField.PROJECT_RERA_CERTIFICATE];
  const buildingPlanConfig = UploadFieldConfig[UploadField.PROJECT_BUILDING_PLAN];
  const occupancyConfig = UploadFieldConfig[UploadField.PROJECT_OCCUPANCY_CERTIFICATE];
  const envClearanceConfig = UploadFieldConfig[UploadField.PROJECT_ENV_CLEARANCE];

  const onCancel = () => {
    push('/projects')
  }

  useEffect(() => {
    if (prefillProjectName) {
      basicDetailsForm.setValue("projectName", prefillProjectName);
    }
  }, [prefillProjectName]);

  console.log(basicDetailsForm.formState.errors, 'basicDetailsForm errors')
  console.log(locationBuilderForm.formState.errors, 'locationBuilderForm errors')
  console.log(projectSpecsForm.formState.errors, 'projectSpecsForm errors')
  console.log(amenitiesForm.formState.errors, 'amenitiesForm errors')
  console.log(pricingMediaForm.formState.errors, 'pricingMediaForm errors')
  console.log(legalApprovalsForm.formState.errors, 'legalApprovalsForm errors')
  return (
    <div className="flex h-full">
      <StepperSidebar steps={isOptionalFieldsHidden ? projectRequiredSteps : projectSteps} currentStep={currentStep} />

      <div className="flex-1 overflow-y-auto p-8">
        <div className="mx-auto max-w-4xl">
          {/* Step 1: Basic Details */}
          {currentStep === 1 && (
            <Form {...basicDetailsForm}>
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle>Basic Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={basicDetailsForm.control}
                    name="projectName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Project Name *</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="e.g., Premium Heights Phase 2"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {!isOptionalFieldsHidden && (
                    <FormField
                      control={basicDetailsForm.control}
                      name="tagline"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Project Tagline</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="e.g., Luxury Living Redefined"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <FormField
                    control={basicDetailsForm.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Project Description *</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder="Describe the project in detail..."
                            rows={5}
                            maxLength={400}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                      control={basicDetailsForm.control}
                      name="projectType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Project Type *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select project type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {
                                getEnumEntries(ProjectType).map(({ value, label }) => (
                                  <SelectItem key={value} value={value}>{label}</SelectItem>
                                ))
                              }
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={basicDetailsForm.control}
                      name="projectStatus"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Project Status *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {
                                getEnumEntries(ProjectStatus).map(({ value, label }) => (
                                  <SelectItem key={value} value={value}>{label}</SelectItem>
                                ))
                              }
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                      control={basicDetailsForm.control}
                      name="launchDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Launch Date *</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="date"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={basicDetailsForm.control}
                      name="possessionDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Expected Possession *</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="date"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={basicDetailsForm.control}
                    name="reraNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>RERA Registration Number *</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Enter RERA number"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </Form>
          )}

          {/* Step 2: Location & Builder */}
          {currentStep === 2 && (
            <Form {...locationBuilderForm}>
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle>Location & Builder Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={locationBuilderForm.control}
                    name="builder"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Select Builder *</FormLabel>
                        <FormControl>
                          <SearchSelect
                            data={builderOptions}
                            value={field.value}
                            onChangeSelect={val => {
                              field.onChange(val);
                            }}
                            placeholder="Select builder"
                            emptyText="No builders found"
                            isRequired
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid gap-6 md:grid-cols-2">
                    <CityFormSelector control={locationBuilderForm.control} onSelect={onSelectCity} name="cityId" />

                    <GooglePlacesInput
                      control={locationBuilderForm.control}
                      name="localityMetadata.name"
                      label="Locality *"
                      placeholder="Search for locality/area within selected city..."
                      disabled={!cityValue || !selectedCity}
                      bounds={selectedCity ? getCityBounds(selectedCity) : undefined}
                      onPlaceSelect={handlePlaceSelect}
                      placeTypes={[]}
                      validationTypes={['locality', 'sublocality', 'sublocality_level_1', 'sublocality_level_2', 'neighborhood']}
                      strictBounds={true}
                      countryRestriction="IN"
                      validationMessages={{
                        invalidType: 'Please select a locality/area, not an establishment or address',
                        outOfBounds: 'Please select a locality within the selected city'
                      }}
                    />
                  </div>

                  {locationBuilderForm.watch('cityId')?.id ? (
                    <AddressInput
                      control={locationBuilderForm.control}
                      name="projectAddress"
                      label="Project Address *"
                      placeholder="Search address..."
                      onAddressSelect={handleAddressSelect}
                      bounds={selectedCity ? getAddressBounds(selectedCity, 0.5) : undefined}
                      onManualChange={() => {
                        setIsGoogleAddress(false);
                        locationBuilderForm.setValue('lat', 0);
                        locationBuilderForm.setValue('long', 0);
                      }}
                    />
                  ) : (
                    <FormField
                      control={locationBuilderForm.control}
                      name="projectAddress"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Project Address *</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Enter complete address"
                              maxLength={400}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <div className='grid gap-6 md:grid-cols-2'>
                    <FormField
                      control={locationBuilderForm.control}
                      name="lat"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Latitude *</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="Enter latitude"
                              {...field}
                              disabled={isGoogleAddress}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={locationBuilderForm.control}
                      name="long"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Longitude *</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="Enter longitude"
                              {...field}
                              disabled={isGoogleAddress}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    {!isOptionalFieldsHidden && (
                      <FormField
                        control={locationBuilderForm.control}
                        name="landmark"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nearby Landmark</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                placeholder="Landmark"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                    <FormField
                      control={locationBuilderForm.control}
                      name="pincode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Pincode *</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="400053"
                              type='number'
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            </Form>
          )}

          {/* Step 3: Project Specifications */}
          {currentStep === 3 && (
            <Form {...projectSpecsForm}>
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle>Project Specifications</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                      control={projectSpecsForm.control}
                      name="totalArea"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Project Area (Acres) *</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number"
                              placeholder="5.5"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={projectSpecsForm.control}
                      name="totalUnits"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Number of Units *</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number"
                              placeholder="240"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                      control={projectSpecsForm.control}
                      name="totalTowers"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Number of Towers *</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number"
                              placeholder="3"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={projectSpecsForm.control}
                      name="floorsPerTower"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Floors per Tower *</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number"
                              placeholder="25"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  {!isOptionalFieldsHidden && (
                    <>
                      <div className="border-t pt-6">
                        <Label className="mb-4 block">Unit Configurations Available</Label>
                        <div className="space-y-6">
                          {(['1bhk', '2bhk', '3bhk', '4bhk', 'penthouse'] as const).map((configKey) => {
                            const configLabel =
                              configKey === '1bhk'
                                ? '1 BHK'
                                : configKey === '2bhk'
                                  ? '2 BHK'
                                  : configKey === '3bhk'
                                    ? '3 BHK'
                                    : configKey === '4bhk'
                                      ? '4 BHK'
                                      : 'Penthouse';

                            return (
                              <div key={configKey} className="grid gap-4 md:grid-cols-5 items-end">
                                <FormField
                                  control={projectSpecsForm.control}
                                  name={`unitConfigs.${configKey}.enabled`}
                                  render={({ field }) => (
                                    <FormItem className="flex items-center space-x-2 md:col-span-1">
                                      <FormControl>
                                        <Checkbox
                                          checked={field.value}
                                          onCheckedChange={field.onChange}
                                        />
                                      </FormControl>
                                      <FormLabel className="font-medium cursor-pointer mt-1.5">
                                        {configLabel}
                                      </FormLabel>
                                    </FormItem>
                                  )}
                                />

                                <FormField
                                  control={projectSpecsForm.control}
                                  name={`unitConfigs.${configKey}.units`}
                                  render={({ field }) => (
                                    <FormItem className="md:col-span-1">
                                      <FormLabel className='text-xs'>Units</FormLabel>
                                      <FormControl>
                                        <Input
                                          type="number"
                                          placeholder="Units"
                                          disabled={!projectSpecsForm.watch(`unitConfigs.${configKey}.enabled`)}
                                          {...field}
                                          onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : 0)}
                                        />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />

                                <FormField
                                  control={projectSpecsForm.control}
                                  name={`unitConfigs.${configKey}.size`}
                                  render={({ field }) => (
                                    <FormItem className="md:col-span-1">
                                      <FormLabel className='text-xs'>Size (sq.ft)</FormLabel>
                                      <FormControl>
                                        <Input
                                          type="number"
                                          placeholder="Size (sq.ft)"
                                          disabled={!projectSpecsForm.watch(`unitConfigs.${configKey}.enabled`)}
                                          {...field}
                                          onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : 0)}
                                        />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />

                                <FormField
                                  control={projectSpecsForm.control}
                                  name={`unitConfigs.${configKey}.priceRangeFrom`}
                                  render={({ field }) => (
                                    <FormItem className="md:col-span-1">
                                      <FormLabel className='text-xs'>Starting Price</FormLabel>
                                      <FormControl>
                                        <Input
                                          placeholder="Enter starting Price"
                                          disabled={!projectSpecsForm.watch(`unitConfigs.${configKey}.enabled`)}
                                          {...field}
                                        />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />

                                <FormField
                                  control={projectSpecsForm.control}
                                  name={`unitConfigs.${configKey}.priceRangeTo`}
                                  render={({ field }) => (
                                    <FormItem className="md:col-span-1">
                                      <FormLabel className='text-xs'>Ending Price</FormLabel>
                                      <FormControl>
                                        <Input
                                          placeholder="Enter ending Price"
                                          disabled={!projectSpecsForm.watch(`unitConfigs.${configKey}.enabled`)}
                                          {...field}
                                        />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="border-t pt-6">
                        <div className="grid gap-6 md:grid-cols-2">
                          <FormField
                            control={projectSpecsForm.control}
                            name="openSpace"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Open Space (%)</FormLabel>
                                <FormControl>
                                  <Input
                                    {...field}
                                    type="number"
                                    placeholder="65"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={projectSpecsForm.control}
                            name="parkingSpaces"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Total Parking Spaces</FormLabel>
                                <FormControl>
                                  <Input
                                    {...field}
                                    type="number"
                                    placeholder="300"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </Form>
          )}

          {/* Step 4: Amenities & Features */}
          {currentStep === 4 && !isOptionalFieldsHidden && (
            <Form {...amenitiesForm}>
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle>Amenities & Features</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label className="mb-4 block">Project Amenities</Label>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                      {[
                        'Swimming Pool',
                        'Gym & Fitness Center',
                        'Club House',
                        'Landscaped Gardens',
                        'Kids Play Area',
                        '24x7 Security',
                        'CCTV Surveillance',
                        'Power Backup',
                        'Elevators',
                        'Intercom Facility',
                        'Visitor Parking',
                        'Rainwater Harvesting',
                        'Solar Panels',
                        'Jogging Track',
                        'Indoor Games Room',
                        'Party Hall',
                        'Yoga & Meditation Center',
                        'Amphitheater',
                      ].map((amenity) => (
                        <div key={amenity} className="flex items-center space-x-2">
                          <Checkbox id={amenity.toLowerCase().replace(/\s+/g, '-')} />
                          <label
                            htmlFor={amenity.toLowerCase().replace(/\s+/g, '-')}
                            className="text-gray-700"
                          >
                            {amenity}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <FormField
                    control={amenitiesForm.control}
                    name="additionalAmenities"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Additional Amenities</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder="Mention any additional amenities..."
                            rows={4}
                            maxLength={400}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="border-t pt-6">
                    <Label className="mb-4 block">Proximity to Key Locations</Label>
                    <div className="space-y-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <FormField
                          control={amenitiesForm.control}
                          name="airportDistance"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Airport Distance (km)</FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  type="number"
                                  placeholder="15"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={amenitiesForm.control}
                          name="railwayDistance"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Railway Station Distance (km)</FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  type="number"
                                  placeholder="3"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid gap-4 md:grid-cols-2">
                        <FormField
                          control={amenitiesForm.control}
                          name="schoolsNearby"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Schools Nearby</FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  placeholder="e.g., 5 schools within 2 km"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={amenitiesForm.control}
                          name="hospitalsNearby"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Hospitals Nearby</FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  placeholder="e.g., 3 hospitals within 3 km"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Form>
          )}

          {/* Step 5: Pricing & Media */}
          {currentStep === 5 && (
            <Form {...pricingMediaForm}>
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle>Pricing & Media</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {!isOptionalFieldsHidden && (
                    <FormField
                      control={pricingMediaForm.control}
                      name="paymentPlan"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Payment Plan Details</FormLabel>
                          <FormControl>
                            <Textarea
                              {...field}
                              placeholder="Describe the payment plan..."
                              rows={4}
                              maxLength={400}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <div className="border-t pt-6">
                    <div className="space-y-4">
                      <div>
                        <FormField
                          control={pricingMediaForm.control}
                          name="coverImage"
                          render={({ field }) => {
                            const currentValue = field.value
                            return (
                              <FormItem>
                                <FormLabel className="flex flex-row items-center gap-2">
                                  <span className="flex items-center gap-1">
                                    <span >
                                      Project/Cover Images *
                                    </span>
                                  </span>

                                  <span className="text-xs text-muted-foreground leading-snug">
                                    - {formatAcceptLabel(coverImgConfig.accept)} ·
                                    <span className="ml-1">Max {coverImgConfig.maxSizeMB}MB</span>
                                  </span>
                                </FormLabel>
                                <FormControl>
                                  <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                      <Input
                                        type="file"
                                        accept={coverImgConfig.accept}
                                        className="flex-1 cursor-pointer"
                                        onChange={async (e) => {
                                          const file = e.target.files?.[0];
                                          if (!file) return;

                                          const config = coverImgConfig;
                                          const entity: EntityType = "project";

                                          if (!config.mimeTypes.includes(file.type)) {
                                            toast.error(`Only ${config.accept} files are allowed`);
                                            return;
                                          }

                                          const sizeMB = file.size / (1024 * 1024);
                                          if (sizeMB > config.maxSizeMB) {
                                            toast.error(`File size must be < ${config.maxSizeMB}MB`);
                                            return;
                                          }

                                          await handleFileUpload(file, "Cover Image", field.onChange, config.s3Location[entity]);
                                        }}
                                      />

                                      <Button
                                        variant="outline"
                                        size="icon"
                                        type="button"
                                        disabled={uploadingFiles['Cover Image']}
                                      >
                                        {uploadingFiles['Cover Image'] ? (
                                          <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                          <Upload className="h-4 w-4" />
                                        )}
                                      </Button>
                                    </div>
                                    {currentValue && (
                                      <div className="flex items-center gap-2 text-sm">
                                        <div className="relative inline-block">
                                          <Image
                                            src={appendS3Base(currentValue)}
                                            alt="Cover Image"
                                            width={200}
                                            height={150}
                                            className="rounded-lg border object-cover"
                                          />
                                          <Button
                                            size="icon"
                                            variant="destructive"
                                            className="absolute top-2 right-2"
                                            onClick={() => field.onChange('')}
                                            type="button"
                                          >
                                            <X className="h-4 w-4" />
                                          </Button>
                                        </div>
                                        <a
                                          href={appendS3Base(currentValue)}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="text-blue-600 underline"
                                        >
                                          View current
                                        </a>
                                      </div>
                                    )}
                                  </div>
                                </FormControl>
                                {uploadErrors['Cover Image'] && (
                                  <p className="mt-2 text-sm text-red-600">{uploadErrors['Cover Image']}</p>
                                )}
                                <FormMessage />
                              </FormItem>
                            )
                          }}
                        />
                      </div>
                      {!isOptionalFieldsHidden && (
                        <div>
                          <FormField
                            control={pricingMediaForm.control}
                            name="galleryImages"
                            render={({ field }) => {
                              const currentValues = field.value || []
                              return (
                                <FormItem>
                                  <FormLabel className="flex flex-row items-center gap-2">
                                    <span className="flex items-center gap-1">
                                      <span >
                                        Gallery Images
                                      </span>
                                    </span>

                                    <span className="text-xs text-muted-foreground leading-snug">
                                      - {formatAcceptLabel(galleryConfig.accept)} ·
                                      <span className="ml-1">Max {galleryConfig.maxSizeMB}MB</span>
                                    </span>
                                  </FormLabel>
                                  <FormControl>
                                    <div className="space-y-3">
                                      <div className="flex items-center gap-2">
                                        <Input
                                          type="file"
                                          accept={galleryConfig.accept}
                                          multiple
                                          className="flex-1 cursor-pointer"
                                          onChange={async (e) => {
                                            const files = Array.from(e.target.files || []);
                                            if (files.length === 0) return;

                                            const config = galleryConfig;
                                            const entity: EntityType = "project";

                                            for (const file of files) {
                                              if (!config.mimeTypes.includes(file.type)) {
                                                toast.error(`Only ${config.accept} files are allowed`);
                                                return;
                                              }
                                              if (file.size / 1024 / 1024 > config.maxSizeMB) {
                                                toast.error(`Each image must be < ${config.maxSizeMB}MB`);
                                                return;
                                              }
                                            }

                                            const uploaded = await Promise.all(
                                              files.map(
                                                (file, index) =>
                                                  new Promise<string>((resolve, reject) => {
                                                    handleFileUpload(
                                                      file,
                                                      `Gallery Image`,
                                                      resolve,
                                                      config.s3Location[entity]
                                                    ).catch(reject);
                                                  })
                                              )
                                            );

                                            field.onChange([...currentValues, ...uploaded]);
                                          }}
                                        />

                                        <Button
                                          variant="outline"
                                          size="icon"
                                          type="button"
                                          disabled={Object.keys(uploadingFiles).some(key => key.startsWith('Gallery Image') && uploadingFiles[key])}
                                        >
                                          {Object.keys(uploadingFiles).some(key => key.startsWith('Gallery Image') && uploadingFiles[key]) ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                          ) : (
                                            <Upload className="h-4 w-4" />
                                          )}
                                        </Button>
                                      </div>
                                      {currentValues.length > 0 && (
                                        <div className="space-y-2">
                                          <p className="text-sm text-green-600">✓ {currentValues.length} images uploaded</p>
                                          <div className="flex flex-wrap gap-2">
                                            {currentValues.map((image, index) => (
                                              <div key={index} className="relative">
                                                <Image
                                                  src={appendS3Base(image)}
                                                  alt={`Gallery image ${index + 1}`}
                                                  width={80}
                                                  height={80}
                                                  className="rounded border object-cover"
                                                />
                                                <Button
                                                  size="icon"
                                                  variant="destructive"
                                                  className="absolute -top-2 -right-1 h-4 w-4"
                                                  onClick={() => {
                                                    const newImages = currentValues.filter((_, i) => i !== index)
                                                    field.onChange(newImages)
                                                  }}
                                                  type="button"
                                                >
                                                  <X className="h-3 w-3" />
                                                </Button>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                  {!isOptionalFieldsHidden && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="videoUrl">Project Video URL (YouTube)</Label>
                        <Input id="videoUrl" placeholder="https://youtube.com/..." />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="virtualTour">360° Virtual Tour URL</Label>
                        <Input id="virtualTour" placeholder="https://..." />
                      </div>

                      <div className="space-y-2">
                        <FormField
                          control={pricingMediaForm.control}
                          name="projectBrochure"
                          render={({ field }) => {
                            const currentValue = field.value
                            return (
                              <FormItem>
                                <FormLabel className="flex flex-row items-center gap-2">
                                  <span className="flex items-center gap-1">
                                    <span >
                                      Project Brochure
                                    </span>
                                  </span>

                                  <span className="text-xs text-muted-foreground leading-snug">
                                    - {formatAcceptLabel(brochureConfig.accept)} ·
                                    <span className="ml-1">Max {brochureConfig.maxSizeMB}MB</span>
                                  </span>
                                </FormLabel>
                                <FormControl>
                                  <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                      <Input
                                        type="file"
                                        accept={brochureConfig.accept}
                                        className="flex-1 cursor-pointer"
                                        onChange={async (e) => {
                                          const file = e.target.files?.[0];
                                          if (!file) return;

                                          const config = brochureConfig;
                                          const entity: EntityType = "project";

                                          if (!config.mimeTypes.includes(file.type)) {
                                            toast.error(`Only PDF files are allowed`);
                                            return;
                                          }

                                          const sizeMB = file.size / 1024 / 1024;
                                          if (sizeMB > config.maxSizeMB) {
                                            toast.error(`Max size: ${config.maxSizeMB}MB`);
                                            return;
                                          }

                                          await handleFileUpload(file, "Project Brochure", field.onChange, config.s3Location[entity]);
                                        }}
                                      />

                                      <Button
                                        variant="outline"
                                        size="icon"
                                        type="button"
                                        disabled={uploadingFiles['Project Brochure']}
                                      >
                                        {uploadingFiles['Project Brochure'] ? (
                                          <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                          <Upload className="h-4 w-4" />
                                        )}
                                      </Button>
                                    </div>
                                    {currentValue && (
                                      <div className="flex items-center gap-2 text-sm">
                                        <a
                                          href={appendS3Base(currentValue)}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="text-blue-600 underline"
                                        >
                                          View current brochure
                                        </a>
                                        <Button
                                          size="icon"
                                          variant="ghost"
                                          onClick={() => field.onChange('')}
                                          type="button"
                                        >
                                          <X className="h-4 w-4" />
                                        </Button>
                                      </div>
                                    )}
                                  </div>
                                </FormControl>
                                {uploadErrors['Project Brochure'] && (
                                  <p className="mt-2 text-sm text-red-600">{uploadErrors['Project Brochure']}</p>
                                )}
                                <FormMessage />
                              </FormItem>
                            )
                          }}
                        />
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </Form>
          )}

          {/* Step 6: Legal & Approvals */}
          {currentStep === 6 && (
            <Form {...legalApprovalsForm}>
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle>{!isOptionalFieldsHidden ? 'Legal & Approvals' : 'Contact Information'}</CardTitle>
                </CardHeader>

                <CardContent className="space-y-6">
                  {!isOptionalFieldsHidden && (
                    <>
                      {/* RERA Certificate */}
                      <FormField
                        control={legalApprovalsForm.control}
                        name="reraDoc"
                        render={({ field }) => {
                          const value = field.value
                          return (
                            <FormItem>
                              <FormLabel className="flex flex-row items-center gap-2">
                                <span className="flex items-center gap-1">
                                  <span >
                                    RERA Certificate Upload
                                  </span>
                                </span>

                                <span className="text-xs text-muted-foreground leading-snug">
                                  - {formatAcceptLabel(reraConfig.accept)} ·
                                  <span className="ml-1">Max {reraConfig.maxSizeMB}MB</span>
                                </span>
                              </FormLabel>
                              <FormControl>
                                <div className="space-y-3">
                                  <div className="flex items-center gap-2">
                                    <Input
                                      type="file"
                                      accept={reraConfig.accept}
                                      className="flex-1"
                                      onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;

                                        const config = reraConfig;
                                        const entity: EntityType = "project";

                                        if (!config.mimeTypes.includes(file.type)) {
                                          toast.error("Only PDF allowed");
                                          return;
                                        }
                                        const sizeMB = file.size / 1024 / 1024;
                                        if (sizeMB > config.maxSizeMB) {
                                          toast.error(`Max size: ${config.maxSizeMB}MB`);
                                          return;
                                        }
                                        await handleFileUpload(file, "RERA Certificate", field.onChange, config.s3Location[entity]);
                                      }}
                                    />


                                    <Button
                                      variant="outline"
                                      size="icon"
                                      disabled={uploadingFiles["RERA Certificate"]}
                                      type="button"
                                    >
                                      {uploadingFiles["RERA Certificate"] ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <Upload className="h-4 w-4" />
                                      )}
                                    </Button>
                                  </div>


                                  {value && (
                                    <div className="flex items-center gap-2 text-sm">
                                      <a
                                        href={appendS3Base(value)}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-blue-600 underline"
                                      >
                                        View current document
                                      </a>

                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        type="button"
                                        onClick={() => field.onChange("")}
                                      >
                                        <X className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              </FormControl>

                              {uploadErrors["RERA Certificate"] && (
                                <p className="mt-2 text-sm text-red-600">
                                  {uploadErrors["RERA Certificate"]}
                                </p>
                              )}

                              <FormMessage />
                            </FormItem>
                          )
                        }}
                      />

                      {/* Approved Building Plan */}
                      <FormField
                        control={legalApprovalsForm.control}
                        name="approvalDoc"
                        render={({ field }) => {
                          const value = field.value
                          return (
                            <FormItem>
                              <FormLabel className="flex flex-row items-center gap-2">
                                <span className="flex items-center gap-1">
                                  <span >
                                    Approved Building Plan
                                  </span>
                                </span>

                                <span className="text-xs text-muted-foreground leading-snug">
                                  - {formatAcceptLabel(buildingPlanConfig.accept)} ·
                                  <span className="ml-1">Max {buildingPlanConfig.maxSizeMB}MB</span>
                                </span>
                              </FormLabel>
                              <FormControl>
                                <div className="space-y-3">
                                  <div className="flex items-center gap-2">
                                    <Input
                                      type="file"
                                      accept={buildingPlanConfig.accept}
                                      className="flex-1"
                                      onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;

                                        const config = buildingPlanConfig;
                                        const entity: EntityType = "project";

                                        if (!config.mimeTypes.includes(file.type)) {
                                          toast.error("Only PDF allowed");
                                          return;
                                        }
                                        const sizeMB = file.size / 1024 / 1024;
                                        if (sizeMB > config.maxSizeMB) {
                                          toast.error(`Max size: ${config.maxSizeMB}MB`);
                                          return;
                                        }
                                        await handleFileUpload(file, "Building Plan", field.onChange, config.s3Location[entity]);
                                      }}
                                    />


                                    <Button
                                      variant="outline"
                                      size="icon"
                                      disabled={uploadingFiles["Building Plan"]}
                                      type="button"
                                    >
                                      {uploadingFiles["Building Plan"] ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <Upload className="h-4 w-4" />
                                      )}
                                    </Button>
                                  </div>


                                  {value && (
                                    <div className="flex items-center gap-2 text-sm">
                                      <a
                                        href={appendS3Base(value)}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-blue-600 underline"
                                      >
                                        View current document
                                      </a>

                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        type="button"
                                        onClick={() => field.onChange("")}
                                      >
                                        <X className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              </FormControl>

                              {uploadErrors["Building Plan"] && (
                                <p className="mt-2 text-sm text-red-600">
                                  {uploadErrors["Building Plan"]}
                                </p>
                              )}

                              <FormMessage />
                            </FormItem>
                          )
                        }}
                      />

                      {/* Occupancy Certificate */}
                      <FormField
                        control={legalApprovalsForm.control}
                        name="occupancyCert"
                        render={({ field }) => {
                          const value = field.value
                          return (
                            <FormItem>
                              <FormLabel className="flex flex-row items-center gap-2">
                                <span className="flex items-center gap-1">
                                  <span >
                                    Occupancy Certificate (if applicable)
                                  </span>
                                </span>

                                <span className="text-xs text-muted-foreground leading-snug">
                                  - {formatAcceptLabel(occupancyConfig.accept)} ·
                                  <span className="ml-1">Max {occupancyConfig.maxSizeMB}MB</span>
                                </span>
                              </FormLabel>
                              <FormControl>
                                <div className="space-y-3">
                                  <div className="flex items-center gap-2">
                                    <Input
                                      type="file"
                                      accept={occupancyConfig.accept}
                                      className="flex-1"
                                      onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;

                                        const config = occupancyConfig;
                                        const entity: EntityType = "project";

                                        if (!config.mimeTypes.includes(file.type)) {
                                          toast.error("Only PDF allowed");
                                          return;
                                        }
                                        const sizeMB = file.size / 1024 / 1024;
                                        if (sizeMB > config.maxSizeMB) {
                                          toast.error(`Max size: ${config.maxSizeMB}MB`);
                                          return;
                                        }
                                        await handleFileUpload(file, "Occupancy Certificate", field.onChange, config.s3Location[entity]);
                                      }}
                                    />


                                    <Button
                                      variant="outline"
                                      size="icon"
                                      disabled={uploadingFiles["Occupancy Certificate"]}
                                      type="button"
                                    >
                                      {uploadingFiles["Occupancy Certificate"] ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <Upload className="h-4 w-4" />
                                      )}
                                    </Button>
                                  </div>


                                  {value && (
                                    <div className="flex items-center gap-2 text-sm">
                                      <a
                                        href={appendS3Base(value)}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-blue-600 underline"
                                      >
                                        View current document
                                      </a>

                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        type="button"
                                        onClick={() => field.onChange("")}
                                      >
                                        <X className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              </FormControl>

                              {uploadErrors["Occupancy Certificate"] && (
                                <p className="mt-2 text-sm text-red-600">
                                  {uploadErrors["Occupancy Certificate"]}
                                </p>
                              )}

                              <FormMessage />
                            </FormItem>
                          )
                        }}
                      />

                      {/* Environment Clearance */}
                      <FormField
                        control={legalApprovalsForm.control}
                        name="environmentClearance"
                        render={({ field }) => {
                          const value = field.value
                          return (
                            <FormItem>
                              <FormLabel className="flex flex-row items-center gap-2">
                                <span className="flex items-center gap-1">
                                  <span >
                                    Environment Clearance
                                  </span>
                                </span>

                                <span className="text-xs text-muted-foreground leading-snug">
                                  - {formatAcceptLabel(envClearanceConfig.accept)} ·
                                  <span className="ml-1">Max {envClearanceConfig.maxSizeMB}MB</span>
                                </span>
                              </FormLabel>
                              <FormControl>
                                <div className="space-y-3">
                                  <div className="flex items-center gap-2">
                                    <Input
                                      type="file"
                                      accept={envClearanceConfig.accept}
                                      className="flex-1"
                                      onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;

                                        const config = envClearanceConfig;
                                        const entity: EntityType = "project";

                                        if (!config.mimeTypes.includes(file.type)) {
                                          toast.error("Only PDF allowed");
                                          return;
                                        }
                                        const sizeMB = file.size / 1024 / 1024;
                                        if (sizeMB > config.maxSizeMB) {
                                          toast.error(`Max size: ${config.maxSizeMB}MB`);
                                          return;
                                        }
                                        await handleFileUpload(file, "Environment Clearance", field.onChange, config.s3Location[entity]);
                                      }}
                                    />


                                    <Button
                                      variant="outline"
                                      size="icon"
                                      disabled={uploadingFiles["Environment Clearance"]}
                                      type="button"
                                    >
                                      {uploadingFiles["Environment Clearance"] ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <Upload className="h-4 w-4" />
                                      )}
                                    </Button>
                                  </div>


                                  {value && (
                                    <div className="flex items-center gap-2 text-sm">
                                      <a
                                        href={appendS3Base(value)}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-blue-600 underline"
                                      >
                                        View current document
                                      </a>

                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        type="button"
                                        onClick={() => field.onChange("")}
                                      >
                                        <X className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              </FormControl>

                              {uploadErrors["Environment Clearance"] && (
                                <p className="mt-2 text-sm text-red-600">
                                  {uploadErrors["Environment Clearance"]}
                                </p>
                              )}

                              <FormMessage />
                            </FormItem>
                          )
                        }}
                      />
                    </>
                  )}
                  {/* Contact Details – unchanged */}
                  <div className="border-t pt-6">
                    {!isOptionalFieldsHidden && <h4 className="mb-4 text-gray-900">Contact Information</h4>}

                    <div className="grid gap-6 md:grid-cols-2">
                      <FormField
                        control={legalApprovalsForm.control}
                        name="salesPerson"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Sales Contact Person *</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={legalApprovalsForm.control}
                        name="salesNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Contact Number *</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="+91 XXXXX XXXXX" type='number' />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={legalApprovalsForm.control}
                      name="salesEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact Email *</FormLabel>
                          <FormControl>
                            <Input {...field} type="email" placeholder="sales@example.com" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            </Form>
          )}

          {/* Navigation Buttons */}
          <div className="mt-8 flex justify-between">
            <Button variant="outline" onClick={currentStep === 1 ? onCancel : handlePrevious}>
              {currentStep === 1 ? 'Cancel' : 'Previous'}
            </Button>
            {currentStep === 6 ? (
              <Button
                onClick={handleSubmit}
                disabled={isCreating || Object.values(uploadingFiles).some(uploading => uploading)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isCreating ? 'Creating Project...' :
                  Object.values(uploadingFiles).some(uploading => uploading) ? 'Uploading files...' :
                    'Submit'}
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Next
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const page = () => {
  return <AddProjectForm />
}

export default page
