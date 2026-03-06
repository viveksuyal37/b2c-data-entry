'use client'

import { brokerRequiredSteps, brokerSteps } from '@/app/(authenticated)/brokers/add/page'
import { deepFilterObjectValues, formatAcceptLabel, safeValue, setCustomMultiSelectVal } from '@/components/common/Additional'
import { AddressInput } from '@/components/common/AddressInput'
import { CityFormSelector } from '@/components/common/CityFormSelector'
import CitiesMultiSelector from '@/components/common/CityMultiSelector'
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
import { Textarea } from '@/components/ui/textarea'
import { FirmType, PropertySpecialization } from '@/enums'
import { EntityType, UploadField, UploadFieldConfig } from '@/enums/mediaConfig.enums'
import { appendS3Base } from '@/lib/helpers/appendS3Base'
import { useGetBrokerByIdQuery, useUpdateBrokerMutation } from '@/rtk/services/brokerService'
import { useGetGeneralSettingsQuery } from '@/rtk/services/generalSettingService'
import { City } from '@/rtk/services/locationService'
import { uploadFile, useGeneratePresignedUrlMutation } from '@/rtk/services/s3Service'
import { BrokerBasicDetailsFormData, BrokerCompanyDetailsFormData, BrokerLegalVerificationFormData, BrokerSocialMediaFormData, brokerStepSchemas } from '@/zodSchemas'
import { UpdateBrokerData } from '@/zodSchemas/broker-api.schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Loader2, Upload, X } from 'lucide-react'
import Image from 'next/image'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

const [
  basicDetailsSchema,
  legalVerificationSchema,
  professionalProfileSchema,
  companyDetailsSchema,
  socialMediaSchema
] = brokerStepSchemas

export default function EditBrokerPage() {
  const params = useParams()
  const router = useRouter()
  const brokerId = params.id as string

  const [currentStep, setCurrentStep] = useState(1)
  const [uploadingFiles, setUploadingFiles] = useState<Record<string, boolean>>({})
  const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({})
  const [selectedCity, setSelectedCity] = useState<City | null>(null)
  const [isGoogleAddress, setIsGoogleAddress] = useState(false);
  const { data: broker, isLoading: brokerLoading, error: brokerError } = useGetBrokerByIdQuery(brokerId)
  const [updateBroker, { isLoading: isUpdating }] = useUpdateBrokerMutation()
  const [generatePresignedUrl] = useGeneratePresignedUrlMutation()
  const { data } = useGetGeneralSettingsQuery()
  const isOptionalFieldsHidden = data?.isOptionalFieldsHidden

  const handleFileUpload = async (
    file: File,
    fieldName: string,
    onChange: (value: string) => void,
    folder: string = 'brokers'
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

  const basicDetailsForm = useForm<BrokerBasicDetailsFormData>({
    mode: 'onChange',
    resolver: zodResolver(basicDetailsSchema) as any,
    defaultValues: {
      agencyName: '',
      contactPerson: '',
      contactPersonEmail: '',
      contactPersonPhone: '',
      firmType: FirmType.PRIVATE_LIMITED,
      yearEstablished: new Date().getFullYear(),
      mobile: '',
      altMobile: '',
      emailId: '',
      altEmail: '',
      address1: '',
      lat: 0,
      long: 0,
      address2: '',
      cityId: {
        id: "",
        name: "",
      },
      pincode: '',
      website: '',
    },
  })

  const legalVerificationForm = useForm<BrokerLegalVerificationFormData>({
    mode: 'onChange',
    resolver: zodResolver(legalVerificationSchema) as any,
    defaultValues: {
      rera: '',
      reraUpload: '',
      pan: '',
      panUpload: '',
      gst: '',
      gstUpload: '',
      aadhaar: '',
      aadhaarUpload: '',
      agencyReg: '',
      signatory: '',
      signatoryId: '',
    },
  })

  const professionalProfileForm = useForm<any>({
    mode: 'onChange',
    resolver: zodResolver(professionalProfileSchema) as any,
    defaultValues: {
      picture: '',
      bio: '',
      experience: 0,
      license: '',
      specialization: [],
      locations: [],
      propertiesListed: 0,
      languages: '',
    },
  })

  const companyDetailsForm = useForm<BrokerCompanyDetailsFormData>({
    mode: 'onChange',
    resolver: zodResolver(companyDetailsSchema) as any,
    defaultValues: {
      teamSize: 0,
      branches: 0,
      branchDetails: '',
      teamDetails: '',
    },
  })

  const socialMediaForm = useForm<BrokerSocialMediaFormData>({
    mode: 'onChange',
    resolver: zodResolver(socialMediaSchema) as any,
    defaultValues: {
      facebook: '',
      instagram: '',
      linkedin: '',
      youtube: '',
    },
  })

  const getCurrentForm = () => {
    switch (currentStep) {
      case 1: return basicDetailsForm
      case 2: return legalVerificationForm
      case 3: return professionalProfileForm
      case 4: return companyDetailsForm
      case 5: return socialMediaForm
      default: return basicDetailsForm
    }
  }

  useEffect(() => {
    if (!broker) return

    // Basic Details
    basicDetailsForm.reset({
      agencyName: safeValue(broker.agencyName, ''),
      contactPerson: safeValue(broker.contactPerson, ''),
      contactPersonEmail: safeValue(broker.contactPersonEmail, ''),
      contactPersonPhone: safeValue(broker.contactPersonPhone, ''),
      firmType: broker.firmType as FirmType,
      yearEstablished: safeValue(broker.yearEstablished, new Date().getFullYear()),
      mobile: safeValue(broker.mobile, ''),
      altMobile: safeValue(broker.altMobile, ''),
      emailId: safeValue(broker.emailId, ''),
      altEmail: safeValue(broker.altEmail, ''),
      address1: safeValue(broker.address1, ''),
      lat: safeValue(broker.lat, 0),
      long: safeValue(broker.long, 0),
      address2: safeValue(broker.address2, ''),
      cityId: safeValue({ id: broker.city?.id, name: broker.city?.name }, { id: '', name: '' }),
      pincode: safeValue(broker.pincode, ''),
      website: safeValue(broker.website, ''),
    })

    // Legal & Verification
    legalVerificationForm.reset({
      rera: safeValue(broker.rera, ''),
      reraUpload: safeValue(broker.reraUpload, ''),
      pan: safeValue(broker.pan, ''),
      panUpload: safeValue(broker.panUpload, ''),
      gst: safeValue(broker.gst, ''),
      gstUpload: safeValue(broker.gstUpload, ''),
      aadhaar: safeValue(broker.aadhaar, ''),
      aadhaarUpload: safeValue(broker.aadhaarUpload, ''),
      agencyReg: safeValue(broker.agencyReg, ''),
      signatory: safeValue(broker.signatory, ''),
      signatoryId: safeValue(broker.signatoryId, ''),
    })
    const mapped = broker?.locations?.map((loc) => ({
      _id: loc.id,
      name: loc.name,
    })) ?? [];
    // Professional Profile
    professionalProfileForm.reset({
      picture: safeValue(broker.picture, ''),
      bio: safeValue(broker.bio, ''),
      experience: safeValue(broker.experience, 0),
      license: safeValue(broker.license, ''),
      specialization: safeValue(broker.specialization, []),
      locations: mapped,
      propertiesListed: safeValue(broker.propertiesListed, 0),
      languages: safeValue(broker.languages, ''),
    })

    // Company Details
    companyDetailsForm.reset({
      teamSize: safeValue(broker.teamSize, 0),
      branches: safeValue(broker.branches, 0),
      branchDetails: safeValue(broker.branchDetails, ''),
      teamDetails: safeValue(broker.teamDetails, ''),
    })

    // Social Media
    socialMediaForm.reset({
      facebook: safeValue(broker.facebook, ''),
      instagram: safeValue(broker.instagram, ''),
      linkedin: safeValue(broker.linkedin, ''),
      youtube: safeValue(broker.youtube, ''),
    })
  }, [broker, basicDetailsForm, legalVerificationForm, professionalProfileForm, companyDetailsForm, socialMediaForm])

  const handleNext = async () => {
    const currentForm = getCurrentForm();
    const isValid = await currentForm.trigger();

    console.log('isValid', isValid, currentForm.formState.errors);
    console.log('current', currentForm.getValues());

    if (!isValid) {
      const firstError = Object.keys(currentForm.formState.errors)[0];
      const element = document.querySelector(`[name="${firstError}"]`);
      element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (isOptionalFieldsHidden) {
      if (currentStep === 1) {
        setCurrentStep(3);
        return;
      }

      if (currentStep === 3) {
        setCurrentStep(6);
        return;
      }
    }

    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (isOptionalFieldsHidden) {
      if (currentStep === 3) {
        setCurrentStep(1);
        return;
      }

      if (currentStep === 6) {
        setCurrentStep(3);
        return;
      }
    }

    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const isSubmitStep =
    currentStep === 5 || (currentStep === 3 && isOptionalFieldsHidden);


  const handleSubmit = async () => {
    const forms = [basicDetailsForm, legalVerificationForm, professionalProfileForm, companyDetailsForm, socialMediaForm]
    const allValid = await Promise.all(forms.map(form => form.trigger()))

    if (!allValid.every(Boolean)) {
      toast.error('Please fix errors in all steps')
      const firstInvalidStep = allValid.findIndex(valid => !valid) + 1
      setCurrentStep(firstInvalidStep)
      return
    }

    const isUploading = Object.values(uploadingFiles).some(uploading => uploading)
    if (isUploading) {
      toast.error('Please wait for all file uploads to complete before submitting.')
      return
    }

    try {
      const basicDetails = basicDetailsForm.getValues()
      const legalVerification = legalVerificationForm.getValues()
      const professionalProfile = professionalProfileForm.getValues()
      const companyDetails = companyDetailsForm.getValues()
      const socialMedia = socialMediaForm.getValues()


      const brokerData = {
        ...basicDetails,
        phone: basicDetails.contactPersonPhone,
        email: basicDetails.contactPersonEmail,
        cityId: basicDetails.cityId.id || "",
        ...legalVerification,
        ...professionalProfile,
        locations: setCustomMultiSelectVal(professionalProfile.locations),
        ...companyDetails,
        ...socialMedia,
      } as UpdateBrokerData

      console.log('Updating broker data:', brokerData)

      await updateBroker({
        id: brokerId,
        data: deepFilterObjectValues(brokerData),
      }).unwrap()

      toast.success('Broker updated successfully!', {
        description: `${broker?.agencyName} has been updated.`
      })
      router.push(`/brokers/${brokerId}`)
    } catch (error: any) {
      console.error('Error updating broker:', error)
      toast.error(error?.data?.message || 'Failed to update broker. Please try again.')
    }
  }

  const onSelectCity = (city: City) => {
    setSelectedCity(city)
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

  const handleAddressSelect = (place: google.maps.places.PlaceResult) => {
    const lat = place.geometry?.location?.lat();
    const lng = place.geometry?.location?.lng();

    if (lat && lng) {
      basicDetailsForm.setValue('lat', lat);
      basicDetailsForm.setValue('long', lng);
      setIsGoogleAddress(true);
    }
  };


  // Create initialLocations from broker data
  const initialLocationsData = useMemo(() => {
    return broker?.locations?.map((loc) => ({
      _id: loc.id,
      name: loc.name,
    })) ?? [];
  }, [broker?.locations]);

  const agencyConfig = UploadFieldConfig[UploadField.AGENCY_REGISTRATION];
  const signConfig = UploadFieldConfig[UploadField.SIGNATORY_ID];
  const profilePicConfig = UploadFieldConfig[UploadField.PROFILE_PICTURE];

  const onCancel = () => {
    router.push(`/brokers/${brokerId}`)
  }

  if (brokerLoading) {
    return (
      <div className="flex h-full">
        <StepperSidebar steps={isOptionalFieldsHidden ? brokerRequiredSteps : brokerSteps} currentStep={currentStep} />
        <div className="flex-1 overflow-y-auto p-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (brokerError || !broker) {
    return (
      <div className="p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Broker Not Found</h1>
          <p className="text-gray-600 mb-6">The broker you're trying to edit doesn't exist or has been removed.</p>
          <Button onClick={() => router.push('/brokers')}>
            <ArrowLeft className="mr-2 size-4" />
            Back to Brokers
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full">
      <StepperSidebar steps={isOptionalFieldsHidden ? brokerRequiredSteps : brokerSteps} currentStep={currentStep} />

      <div className="flex-1 overflow-y-auto p-8">
        <div className="mx-auto max-w-4xl">
          {/* Header */}
          <div className="mb-6 flex items-center gap-4">
            <Button variant="ghost" onClick={onCancel}>
              <ArrowLeft className="size-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Edit Broker</h1>
              <p className="text-gray-600">{broker.agencyName}</p>
            </div>
          </div>

          {/* Step 1: Basic Details */}
          {currentStep === 1 && (
            <Form {...basicDetailsForm}>
              <form className="space-y-6">
                <Card className="border-gray-200">
                  <CardHeader>
                    <CardTitle>Basic Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <FormField
                        control={basicDetailsForm.control}
                        name="agencyName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Agency Name *</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter agency name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={basicDetailsForm.control}
                        name="contactPerson"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Contact Person *</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter contact person name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                      <FormField
                        control={basicDetailsForm.control}
                        name="contactPersonEmail"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Contact Person Email *</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="email@example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={basicDetailsForm.control}
                        name="contactPersonPhone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Contact Person Phone *</FormLabel>
                            <FormControl>
                              <Input placeholder="+91 XXXXX XXXXX" {...field} type='number' />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                      <FormField
                        control={basicDetailsForm.control}
                        name="firmType"
                        render={({ field }) => {
                          return (
                            <FormItem>
                              <FormLabel>Firm Type *</FormLabel>
                              <Input value={field.value} disabled className="bg-muted" />
                              <FormMessage />
                            </FormItem>
                          );
                        }}
                      />

                      <FormField
                        control={basicDetailsForm.control}
                        name="yearEstablished"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Year of Establishment *</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="2010"
                                value={field.value}
                                onChange={e => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                      <FormField
                        control={basicDetailsForm.control}
                        name="mobile"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Mobile *</FormLabel>
                            <FormControl>
                              <Input placeholder="+91 XXXXX XXXXX" {...field} type='number' />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {!isOptionalFieldsHidden && (
                        <FormField
                          control={basicDetailsForm.control}
                          name="altMobile"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Alternate Mobile</FormLabel>
                              <FormControl>
                                <Input placeholder="+91 XXXXX XXXXX" {...field} type='number' />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                      <FormField
                        control={basicDetailsForm.control}
                        name="emailId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email ID *</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="email@example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {!isOptionalFieldsHidden && (
                        <FormField
                          control={basicDetailsForm.control}
                          name="altEmail"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Alternate Email</FormLabel>
                              <FormControl>
                                <Input type="email" placeholder="email@example.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}
                    </div>

                    <div className="border-t pt-6">
                      <h4 className="mb-4 text-gray-900">Address Details</h4>
                      <div className="mb-4 grid gap-6 md:grid-cols-2">
                        <CityFormSelector control={basicDetailsForm.control} onSelect={onSelectCity} name="cityId" />
                        <FormField
                          control={basicDetailsForm.control}
                          name="pincode"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Pincode *</FormLabel>
                              <FormControl>
                                <Input placeholder="400001" {...field} type='number' />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {basicDetailsForm.watch('cityId')?.id ? (
                        <AddressInput
                          control={basicDetailsForm.control}
                          name="address1"
                          label="Address Line 1 *"
                          placeholder="Search address..."
                          onAddressSelect={handleAddressSelect}
                          bounds={selectedCity ? getAddressBounds(selectedCity, 0.5) : undefined}
                          onManualChange={() => {
                            setIsGoogleAddress(false);
                            basicDetailsForm.setValue('lat', 0);
                            basicDetailsForm.setValue('long', 0);
                          }}
                        />
                      ) : (
                        <FormField
                          control={basicDetailsForm.control}
                          name="address1"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Address Line 1 *</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter address line 1" {...field} maxLength={400} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}

                      <div className='grid gap-6 md:grid-cols-2 mt-4'>
                        <FormField
                          control={basicDetailsForm.control}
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
                          control={basicDetailsForm.control}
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
                      {!isOptionalFieldsHidden && (
                        <>
                          <div className="mt-4">
                            <FormField
                              control={basicDetailsForm.control}
                              name="address2"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Address Line 2</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Enter address line 2" {...field} maxLength={400} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          <div className="mt-4">
                            <FormField
                              control={basicDetailsForm.control}
                              name="website"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Website</FormLabel>
                                  <FormControl>
                                    <Input placeholder="https://example.com" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </form>
            </Form>
          )}

          {/* Step 2: Legal & Verification */}
          {currentStep === 2 && (
            <Form {...legalVerificationForm}>
              <form className="space-y-6">
                <Card className="border-gray-200">
                  <CardHeader>
                    <CardTitle>Legal & Verification</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {[
                      { name: 'rera', label: 'RERA', uploadField: 'reraUpload', config: UploadField.RERA },
                      { name: 'pan', label: 'PAN', uploadField: 'panUpload', config: UploadField.PAN_DOCUMENT },
                      { name: 'gst', label: 'GST', uploadField: 'gstUpload', config: UploadField.GST_CERTIFICATE },
                      { name: 'aadhaar', label: 'Aadhaar', uploadField: 'aadhaarUpload', config: UploadField.AADHAAR_DOCUMENT },
                    ].map(({ name, label, uploadField, config }) => {
                      const currentValue = legalVerificationForm.watch(uploadField as any);
                      const fieldConfig = UploadFieldConfig[config];
                      const entity: EntityType = 'broker';
                      const required = fieldConfig.required ?? false; // take required from config

                      return (
                        <div key={name} className="grid gap-6 md:grid-cols-2">
                          {/* Number Field */}
                          <FormField
                            control={legalVerificationForm.control}
                            name={name as any}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>
                                  {label} Number {required ? '*' : ''}
                                </FormLabel>
                                <FormControl>
                                  <Input placeholder={`Enter ${label} number`} {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          {/* File Upload Field */}
                          <FormField
                            control={legalVerificationForm.control}
                            name={uploadField as any}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="flex flex-row items-center gap-2">
                                  <span className="flex items-center gap-1">
                                    <span >
                                      {label} Upload {required ? '*' : ''}
                                    </span>
                                  </span>

                                  <span className="text-xs text-muted-foreground leading-snug">
                                    - {formatAcceptLabel(fieldConfig.accept)} ·
                                    <span className="ml-1">Max {fieldConfig.maxSizeMB}MB</span>
                                  </span>
                                </FormLabel>
                                <FormControl>
                                  <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                      <Input
                                        type="file"
                                        accept={fieldConfig.accept}
                                        onChange={async (e) => {
                                          const file = e.target.files?.[0];
                                          if (!file) return;

                                          // Validate MIME type
                                          if (!fieldConfig.mimeTypes.includes(file.type)) {
                                            toast.error(`Only ${fieldConfig.accept} files are allowed`);
                                            return;
                                          }

                                          // Validate size
                                          const fileSizeMB = file.size / (1024 * 1024);
                                          if (fileSizeMB > fieldConfig.maxSizeMB) {
                                            toast.error(`File size must be less than ${fieldConfig.maxSizeMB}MB`);
                                            return;
                                          }

                                          await handleFileUpload(
                                            file,
                                            `${label} Document`,
                                            field.onChange,
                                            fieldConfig.s3Location[entity] // <-- entity-aware s3 path
                                          );
                                        }}
                                      />
                                      <Button
                                        variant="outline"
                                        size="icon"
                                        disabled={uploadingFiles[`${label} Document`]}
                                        type="button"
                                      >
                                        {uploadingFiles[`${label} Document`] ? (
                                          <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                          <Upload className="h-4 w-4" />
                                        )}
                                      </Button>
                                    </div>

                                    {/* View current document */}
                                    {currentValue && (
                                      <div className="flex items-center gap-2 text-sm">
                                        <a
                                          href={appendS3Base(currentValue)}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="text-blue-600 underline"
                                        >
                                          View current document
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

                                {uploadErrors[`${label} Document`] && (
                                  <p className="text-sm text-red-600">{uploadErrors[`${label} Document`]}</p>
                                )}
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      );
                    })}





                    <FormField
                      control={legalVerificationForm.control}
                      name="agencyReg"
                      render={({ field }) => {
                        const currentValue = field.value
                        return (
                          <FormItem>
                            <FormLabel className="flex flex-row items-center gap-2">
                              <span className="flex items-center gap-1">
                                <span >
                                  Agency Registration Certificate Upload
                                </span>
                              </span>

                              <span className="text-xs text-muted-foreground leading-snug">
                                - {formatAcceptLabel(agencyConfig.accept)} ·
                                <span className="ml-1">Max {agencyConfig.maxSizeMB}MB</span>
                              </span>
                            </FormLabel>
                            <FormControl>
                              <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                  <Input
                                    type="file"
                                    accept={agencyConfig.accept}
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const config = agencyConfig;

                                        // Validate type
                                        if (!config.mimeTypes.includes(file.type)) {
                                          toast.error(`Only ${config.accept} files are allowed`);
                                          return;
                                        }

                                        // Validate size
                                        const fileSizeMB = file.size / (1024 * 1024);
                                        if (fileSizeMB > config.maxSizeMB) {
                                          toast.error(`File size must be less than ${config.maxSizeMB}MB`);
                                          return;
                                        }

                                        await handleFileUpload(
                                          file,
                                          "Agency Registration",
                                          field.onChange,
                                          config.s3Location?.broker
                                        );
                                      }
                                    }}
                                  />

                                  <Button
                                    variant="outline"
                                    size="icon"
                                    disabled={uploadingFiles['Agency Registration']}
                                    type="button"
                                  >
                                    {uploadingFiles['Agency Registration'] ? (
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
                                      View current document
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
                            {uploadErrors['Agency Registration'] && (
                              <p className="text-sm text-red-600">{uploadErrors['Agency Registration']}</p>
                            )}
                            <FormMessage />
                          </FormItem>
                        )
                      }}
                    />

                    <div className="border-t pt-6">
                      <h4 className="mb-4 text-lg font-semibold text-gray-900">Authorized Signatory</h4>
                      <div className="grid gap-6 md:grid-cols-2">
                        <FormField
                          control={legalVerificationForm.control}
                          name="signatory"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Authorized Signatory Name *</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={legalVerificationForm.control}
                          name="signatoryId"
                          render={({ field }) => {
                            const currentValue = field.value
                            return (
                              <FormItem>
                                <FormLabel className="flex flex-row items-center gap-2">
                                  <span className="flex items-center gap-1">
                                    <span >
                                      ID Proof Upload *
                                    </span>
                                  </span>

                                  <span className="text-xs text-muted-foreground leading-snug">
                                    - {formatAcceptLabel(signConfig.accept)} ·
                                    <span className="ml-1">Max {signConfig.maxSizeMB}MB</span>
                                  </span>
                                </FormLabel>
                                <FormControl>
                                  <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                      <Input
                                        type="file"
                                        accept={signConfig.accept}
                                        onChange={async (e) => {
                                          const file = e.target.files?.[0];
                                          if (file) {
                                            const config = signConfig;

                                            // Validate type
                                            if (!config.mimeTypes.includes(file.type)) {
                                              toast.error(`Only ${config.accept} files are allowed`);
                                              return;
                                            }

                                            // Validate size
                                            const fileSizeMB = file.size / (1024 * 1024);
                                            if (fileSizeMB > config.maxSizeMB) {
                                              toast.error(`File size must be less than ${config.maxSizeMB}MB`);
                                              return;
                                            }

                                            await handleFileUpload(
                                              file,
                                              "Signatory ID",
                                              field.onChange,
                                              config.s3Location?.broker
                                            );
                                          }
                                        }}
                                      />

                                      <Button
                                        variant="outline"
                                        size="icon"
                                        disabled={uploadingFiles['Signatory ID']}
                                        type="button"
                                      >
                                        {uploadingFiles['Signatory ID'] ? (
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
                                          View current document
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
                                {uploadErrors['Signatory ID'] && (
                                  <p className="text-sm text-red-600">{uploadErrors['Signatory ID']}</p>
                                )}
                                <FormMessage />
                              </FormItem>
                            )
                          }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </form>
            </Form>
          )}

          {/* Step 3: Professional Profile */}
          {currentStep === 3 && (
            <Form {...professionalProfileForm}>
              <form className="space-y-6">
                <Card className="border-gray-200">
                  <CardHeader>
                    <CardTitle>Professional Profile</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <FormField
                      control={professionalProfileForm.control}
                      name="picture"
                      render={({ field }) => {
                        const currentValue = field.value
                        return (
                          <FormItem>
                            <FormLabel className="flex flex-row items-center gap-2">
                              <span className="flex items-center gap-1">
                                <span >
                                  Picture / Logo Upload *
                                </span>
                              </span>

                              <span className="text-xs text-muted-foreground leading-snug">
                                - {formatAcceptLabel(profilePicConfig.accept)} ·
                                <span className="ml-1">Max {profilePicConfig.maxSizeMB}MB</span>
                              </span>
                            </FormLabel>
                            <FormControl>
                              <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                  <Input
                                    type="file"
                                    accept={profilePicConfig.accept}
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const config = profilePicConfig;

                                        // Validate type
                                        if (!config.mimeTypes.includes(file.type)) {
                                          toast.error(`Only ${config.accept} files are allowed`);
                                          return;
                                        }

                                        // Validate size
                                        const fileSizeMB = file.size / (1024 * 1024);
                                        if (fileSizeMB > config.maxSizeMB) {
                                          toast.error(`File size must be less than ${config.maxSizeMB}MB`);
                                          return;
                                        }

                                        await handleFileUpload(
                                          file,
                                          "Profile Picture",
                                          field.onChange,
                                          config.s3Location?.broker
                                        );
                                      }
                                    }}
                                  />

                                  <Button
                                    variant="outline"
                                    size="icon"
                                    disabled={uploadingFiles['Profile Picture']}
                                    type="button"
                                  >
                                    {uploadingFiles['Profile Picture'] ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <Upload className="h-4 w-4" />
                                    )}
                                  </Button>
                                </div>
                                {currentValue && (
                                  <div className="relative inline-block">
                                    <Image
                                      src={appendS3Base(currentValue)}
                                      alt="Profile Picture"
                                      width={200}
                                      height={200}
                                      className="rounded-lg border object-contain"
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
                                )}
                              </div>
                            </FormControl>
                            {uploadErrors['Profile Picture'] && (
                              <p className="text-sm text-red-600">{uploadErrors['Profile Picture']}</p>
                            )}
                            <FormMessage />
                          </FormItem>
                        )
                      }}
                    />

                    <FormField
                      control={professionalProfileForm.control}
                      name="bio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>About / Bio *</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Tell us about yourself and your agency..."
                              rows={5}
                              {...field}
                              maxLength={400}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid gap-6 md:grid-cols-2">
                      <FormField
                        control={professionalProfileForm.control}
                        name="experience"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Experience (Years) *</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="5"
                                value={field.value}
                                onChange={e => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {!isOptionalFieldsHidden && (
                        <FormField
                          control={professionalProfileForm.control}
                          name="license"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>License Number</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter license number" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}
                    </div>

                    <FormField
                      control={professionalProfileForm.control}
                      name="specialization"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Specialization *</FormLabel>
                          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                            {Object.values(PropertySpecialization).map((spec) => (
                              <div key={spec} className="flex items-center space-x-2">
                                <Checkbox
                                  id={spec}
                                  checked={field.value?.includes(spec)}
                                  onCheckedChange={(checked) => {
                                    const currentValue = field.value || []
                                    if (checked) {
                                      field.onChange([...currentValue, spec])
                                    } else {
                                      field.onChange(currentValue.filter((value: any) => value !== spec))
                                    }
                                  }}
                                />
                                <label
                                  htmlFor={spec}
                                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 capitalize"
                                >
                                  {spec}
                                </label>
                              </div>
                            ))}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className='grid gap-6 md:grid-cols-2'>
                      <FormField
                        control={professionalProfileForm.control}
                        name="locations"
                        render={() => (
                          <FormItem>
                            <CitiesMultiSelector
                              control={professionalProfileForm.control}
                              name="locations"
                              label="Operating Locations"
                              required
                              initialOptions={initialLocationsData}
                            />
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {!isOptionalFieldsHidden && (
                      <div className="grid gap-6 md:grid-cols-2">
                        <FormField
                          control={professionalProfileForm.control}
                          name="propertiesListed"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Total Properties Listed</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  placeholder="0"
                                  value={field.value}
                                  onChange={e => field.onChange(Number(e.target.value))}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={professionalProfileForm.control}
                          name="languages"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Languages Spoken</FormLabel>
                              <FormControl>
                                <Input placeholder="English, Hindi, Marathi" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>
              </form>
            </Form>
          )}

          {/* Step 4: Company Details */}
          {currentStep === 4 && (
            <Form {...companyDetailsForm}>
              <form className="space-y-6">
                <Card className="border-gray-200">
                  <CardHeader>
                    <CardTitle>Company / Team Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <FormField
                        control={companyDetailsForm.control}
                        name="teamSize"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Team Size</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="10"
                                value={field.value}
                                onChange={e => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={companyDetailsForm.control}
                        name="branches"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Number of Branch Offices</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="2"
                                value={field.value}
                                onChange={e => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={companyDetailsForm.control}
                      name="branchDetails"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Branch Office Details</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="List branch office locations and addresses..."
                              rows={5}
                              {...field}
                              maxLength={400}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={companyDetailsForm.control}
                      name="teamDetails"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Team Details (Optional)</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Describe your team structure and key members..."
                              rows={5}
                              {...field}
                              maxLength={400}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </form>
            </Form>
          )}

          {/* Step 5: Social Media */}
          {currentStep === 5 && (
            <Form {...socialMediaForm}>
              <form className="space-y-6">
                <Card className="border-gray-200">
                  <CardHeader>
                    <CardTitle>Social Media Links</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {(['facebook', 'instagram', 'linkedin', 'youtube'] as const).map(social => (
                      <FormField
                        key={social}
                        control={socialMediaForm.control}
                        name={social}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              {social.charAt(0).toUpperCase() + social.slice(1)}
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder={`https://${social}.com/...`}
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    ))}
                  </CardContent>
                </Card>
              </form>
            </Form>
          )}

          <div className="mt-8 flex justify-between">
            <Button variant="outline" onClick={currentStep === 1 ? onCancel : handlePrevious}>
              {currentStep === 1 ? 'Cancel' : 'Previous'}
            </Button>
            <Button
              onClick={isSubmitStep ? handleSubmit : handleNext}
              className="bg-blue-600 hover:bg-blue-700"
              disabled={Object.values(uploadingFiles).some(uploading => uploading) || isUpdating}
            >
              {isSubmitStep ? (
                isUpdating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating Broker...
                  </>
                ) : Object.values(uploadingFiles).some(uploading => uploading) ? (
                  'Uploading files...'
                ) : (
                  'Update Broker'
                )
              ) : 'Next'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}