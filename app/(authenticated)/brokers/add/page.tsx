'use client'

import { deepFilterObjectValues, formatAcceptLabel, setCustomMultiSelectVal } from '@/components/common/Additional'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { FirmType, PropertySpecialization } from '@/enums'
import { UploadField, UploadFieldConfig } from '@/enums/mediaConfig.enums'
import { appendS3Base } from '@/lib/helpers/appendS3Base'
import { useCreateBrokerMutation } from '@/rtk/services/brokerService'
import { useLazyCheckBrokerExistsQuery } from '@/rtk/services/existValidateService'
import { useGetGeneralSettingsQuery } from '@/rtk/services/generalSettingService'
import { City } from '@/rtk/services/locationService'
import { uploadFile, useGeneratePresignedUrlMutation } from '@/rtk/services/s3Service'
import {
  brokerStepSchemas,
  type BrokerBasicDetailsFormData,
  type BrokerCompanyDetailsFormData,
  type BrokerLegalVerificationFormData,
  type BrokerProfessionalProfileFormData,
  type BrokerSocialMediaFormData,
} from '@/zodSchemas'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Upload, X } from 'lucide-react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

const page = () => {
  return <AddBrokerForm />
}

export default page

export const brokerSteps = [
  { number: 1, title: 'Basic Details', description: 'Agency information' },
  { number: 2, title: 'Legal & Verification', description: 'Documents & compliance' },
  { number: 3, title: 'Professional Profile', description: 'Experience & specialization' },
  { number: 4, title: 'Company Details', description: 'Team & branches' },
  { number: 5, title: 'Social Media', description: 'Online presence' },
]
export const brokerRequiredSteps = [
  { number: 1, title: 'Basic Details', description: 'Agency information' },
  { number: 3, title: 'Professional Profile', description: 'Experience & specialization' },
]
function AddBrokerForm() {
  const { push } = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [selectedCity, setSelectedCity] = useState<City | null>(null)
  const [isGoogleAddress, setIsGoogleAddress] = useState(false);
  const [generatePresignedUrl] = useGeneratePresignedUrlMutation()
  const [createBroker, { isLoading: isCreatingBroker }] = useCreateBrokerMutation()
  const [checkBrokerExistsTrigger] = useLazyCheckBrokerExistsQuery();
  const { data } = useGetGeneralSettingsQuery()
  const isOptionalFieldsHidden = data?.isOptionalFieldsHidden
  // File upload states
  const [uploadingFiles, setUploadingFiles] = useState<Record<string, boolean>>({})
  const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({})

  // Handle file upload to S3 using the reusable uploadFile utility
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

  // Form instances for each step
  const basicDetailsForm = useForm<BrokerBasicDetailsFormData>({
    mode: 'onChange',
    resolver: zodResolver(brokerStepSchemas[0]) as any,
    defaultValues: {
      agencyName: '',
      contactPerson: '',
      contactPersonEmail: '',
      contactPersonPhone: '',
      firmType: undefined,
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
    resolver: zodResolver(brokerStepSchemas[1]) as any,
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

  const professionalProfileForm = useForm<BrokerProfessionalProfileFormData>({
    mode: 'onChange',
    resolver: zodResolver(brokerStepSchemas[2]) as any,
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
    resolver: zodResolver(brokerStepSchemas[3]) as any,
    defaultValues: {
      teamSize: 0,
      branches: 0,
      branchDetails: '',
      teamDetails: '',
    },
  })

  const socialMediaForm = useForm<BrokerSocialMediaFormData>({
    mode: 'onChange',
    resolver: zodResolver(brokerStepSchemas[4]) as any,
    defaultValues: {
      facebook: '',
      instagram: '',
      linkedin: '',
      youtube: '',
    },
  })


  // Get current form based on step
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

  const handleNext = async () => {
    const currentForm = getCurrentForm();
    const isValid = await currentForm.trigger();

    if (isValid && currentStep === 1) {
      const { agencyName, contactPersonEmail } = basicDetailsForm.getValues();

      if (agencyName || contactPersonEmail) {
        try {
          const { exists } = await checkBrokerExistsTrigger({
            email: contactPersonEmail,
            agencyName: agencyName,
          }).unwrap();
          if (exists) {
            toast.error('This contact person email or agency name is already in use.');
            return;
          }
        } catch (error: any) {
          console.error('Error checking broker existence:', error);
          toast.error('Failed to validate broker existence. Please try again.');
          return;
        }
      }
      if (isOptionalFieldsHidden) {
        setCurrentStep(3);
        return;
      }
    }
    if (currentStep === 3 && isOptionalFieldsHidden) {
      setCurrentStep(6);
      return;
    }
    if (isValid && currentStep < 5) {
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
        // Collect all form data and flatten it for API
        const basicDetails = basicDetailsForm.getValues()
        const legalVerification = legalVerificationForm.getValues()
        const professionalProfile = professionalProfileForm.getValues()
        const companyDetails = companyDetailsForm.getValues()
        const socialMedia = socialMediaForm.getValues()


        const brokerData = {
          ...basicDetails,
          cityId: basicDetails.cityId.id || "",
          ...legalVerification,
          ...professionalProfile,
          locations: setCustomMultiSelectVal(professionalProfile.locations),
          ...companyDetails,
          ...socialMedia,
        }

        console.log('Submitting broker data:', brokerData)

        // Create broker using the API
        await createBroker(deepFilterObjectValues(brokerData)).unwrap()

        toast.success('Broker registration completed successfully!', {
          description: `${basicDetails.agencyName} has been registered successfully.`
        })
        push('/brokers')
      } catch (error: any) {
        console.error('Error creating broker:', error)
        toast.error(error?.data?.message || 'Failed to create broker. Please try again.')
      }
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

  const reraConfig = UploadFieldConfig[UploadField.RERA];
  const gstConfig = UploadFieldConfig[UploadField.GST_CERTIFICATE];
  const panConfig = UploadFieldConfig[UploadField.PAN_DOCUMENT];
  const aadhaarConfig = UploadFieldConfig[UploadField.AADHAAR_DOCUMENT];
  const agencyConfig = UploadFieldConfig[UploadField.AGENCY_REGISTRATION];
  const signConfig = UploadFieldConfig[UploadField.SIGNATORY_ID];
  const profilePicConfig = UploadFieldConfig[UploadField.PROFILE_PICTURE];

  const onCancel = () => {
    push('/brokers')
  }

  return (
    <div className="flex h-full">
      <StepperSidebar steps={isOptionalFieldsHidden ? brokerRequiredSteps : brokerSteps} currentStep={currentStep} />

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
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Firm Type *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select firm type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value={FirmType.INDIVIDUAL}>Individual</SelectItem>
                              <SelectItem value={FirmType.PARTNERSHIP}>Partnership</SelectItem>
                              <SelectItem value={FirmType.PRIVATE_LIMITED}>Private Limited</SelectItem>
                              <SelectItem value={FirmType.LLP}>LLP</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={basicDetailsForm.control}
                      name="yearEstablished"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Year of Establishment *</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="2010" {...field} />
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
            </Form>
          )}

          {/* Step 2: Legal & Verification */}
          {currentStep === 2 && !isOptionalFieldsHidden && (
            <Form {...legalVerificationForm}>
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle>Legal & Verification</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                      control={legalVerificationForm.control}
                      name="rera"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>RERA Number</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter RERA number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={legalVerificationForm.control}
                      name="reraUpload"
                      render={({ field }) => {
                        const currentValue = field.value ? appendS3Base(field.value) : "";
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
                                      if (!config.mimeTypes.includes(file.type)) {
                                        toast.error(`Only ${config.accept} files are allowed`);
                                        return;
                                      }
                                      const fileSizeMB = file.size / (1024 * 1024);
                                      if (fileSizeMB > config.maxSizeMB) {
                                        toast.error(`File size must be less than ${config.maxSizeMB}MB`);
                                        return;
                                      }
                                      await handleFileUpload(
                                        file,
                                        "RERA Certificate",
                                        field.onChange,
                                        config.s3Location.broker
                                      );
                                    }}
                                  />

                                  <Button
                                    variant="outline"
                                    size="icon"
                                    type="button"
                                    disabled={uploadingFiles["RERA Certificate"]}
                                  >
                                    {uploadingFiles["RERA Certificate"] ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <Upload className="h-4 w-4" />
                                    )}
                                  </Button>
                                </div>

                                {/* PREVIEW */}
                                {currentValue && (
                                  <div className="flex items-center gap-2 text-sm">
                                    <a
                                      href={currentValue}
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
                              <p className="text-sm text-red-600">{uploadErrors["RERA Certificate"]}</p>
                            )}
                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />

                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                      control={legalVerificationForm.control}
                      name="pan"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>PAN Number </FormLabel>
                          <FormControl>
                            <Input placeholder="ABCDE1234F" {...field}
                              onChange={(e) =>
                                field.onChange(e.target.value.toUpperCase())
                              } />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={legalVerificationForm.control}
                      name="panUpload"
                      render={({ field }) => {
                        const currentValue = field.value ? appendS3Base(field.value) : "";
                        return (
                          <FormItem>
                            <FormLabel className="flex flex-row items-center gap-2">
                              <span className="flex items-center gap-1">
                                <span >
                                  PAN Upload
                                </span>
                              </span>

                              <span className="text-xs text-muted-foreground leading-snug">
                                - {formatAcceptLabel(panConfig.accept)} ·
                                <span className="ml-1">Max {panConfig.maxSizeMB}MB</span>
                              </span>
                            </FormLabel>
                            <FormControl>
                              <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                  <Input
                                    type="file"
                                    accept={panConfig.accept}
                                    className="flex-1"
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const config = panConfig;

                                        // Validate file type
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
                                          "PAN Document",
                                          field.onChange,
                                          config.s3Location?.broker
                                        );
                                      }
                                    }}
                                  />


                                  <Button
                                    variant="outline"
                                    size="icon"
                                    type="button"
                                    disabled={uploadingFiles["PAN Document"]}
                                  >
                                    {uploadingFiles["PAN Document"] ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <Upload className="h-4 w-4" />
                                    )}
                                  </Button>
                                </div>

                                {/* PREVIEW */}
                                {currentValue && (
                                  <div className="flex items-center gap-2 text-sm">
                                    <a
                                      href={currentValue}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-blue-600 underline"
                                    >
                                      View current document
                                    </a>
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      onClick={() => field.onChange("")}
                                      type="button"
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </FormControl>
                            {uploadErrors["PAN Document"] && (
                              <p className="text-sm text-red-600">{uploadErrors["PAN Document"]}</p>
                            )}
                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />

                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                      control={legalVerificationForm.control}
                      name="gst"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>GST Number</FormLabel>
                          <FormControl>
                            <Input placeholder="22AAAAA0000A1Z5" {...field}
                              onChange={(e) =>
                                field.onChange(e.target.value.toUpperCase())
                              } />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={legalVerificationForm.control}
                      name="gstUpload"
                      render={({ field }) => {
                        const currentValue = field.value ? appendS3Base(field.value) : "";
                        return (
                          <FormItem>
                            <FormLabel className="flex flex-row items-center gap-2">
                              <span className="flex items-center gap-1">
                                <span >
                                  GST Certificate Upload
                                </span>
                              </span>

                              <span className="text-xs text-muted-foreground leading-snug">
                                - {formatAcceptLabel(gstConfig.accept)} ·
                                <span className="ml-1">Max {gstConfig.maxSizeMB}MB</span>
                              </span>
                            </FormLabel>
                            <FormControl>
                              <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                  <Input
                                    type="file"
                                    accept={gstConfig.accept}
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const config = gstConfig;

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
                                          "GST Certificate",
                                          field.onChange,
                                          config.s3Location?.broker
                                        );
                                      }
                                    }}
                                  />


                                  <Button
                                    variant="outline"
                                    size="icon"
                                    disabled={uploadingFiles["GST Certificate"]}
                                    type="button"
                                  >
                                    {uploadingFiles["GST Certificate"] ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <Upload className="h-4 w-4" />
                                    )}
                                  </Button>
                                </div>

                                {/* PREVIEW */}
                                {currentValue && (
                                  <div className="flex items-center gap-2 text-sm">
                                    <a
                                      href={currentValue}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-blue-600 underline"
                                    >
                                      View current document
                                    </a>
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      onClick={() => field.onChange("")}
                                      type="button"
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </FormControl>

                            {uploadErrors["GST Certificate"] && (
                              <p className="text-sm text-red-600">{uploadErrors["GST Certificate"]}</p>
                            )}

                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />

                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                      control={legalVerificationForm.control}
                      name="aadhaar"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Aadhaar Number </FormLabel>
                          <FormControl>
                            <Input placeholder="XXXX XXXX XXXX" {...field} type='number' />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={legalVerificationForm.control}
                      name="aadhaarUpload"
                      render={({ field }) => {
                        const currentValue = field.value ? appendS3Base(field.value) : "";
                        return (
                          <FormItem>
                            <FormLabel className="flex flex-row items-center gap-2">
                              <span className="flex items-center gap-1">
                                <span >
                                  Aadhaar Upload
                                </span>
                              </span>

                              <span className="text-xs text-muted-foreground leading-snug">
                                - {formatAcceptLabel(aadhaarConfig.accept)} ·
                                <span className="ml-1">Max {aadhaarConfig.maxSizeMB}MB</span>
                              </span>
                            </FormLabel>
                            <FormControl>
                              <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                  <Input
                                    type="file"
                                    accept={aadhaarConfig.accept}
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const config = aadhaarConfig;

                                        // Validate file type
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
                                          "Aadhaar Document",
                                          field.onChange,
                                          config.s3Location?.broker
                                        );
                                      }
                                    }}
                                  />


                                  <Button
                                    variant="outline"
                                    size="icon"
                                    disabled={uploadingFiles["Aadhaar Document"]}
                                    type="button"
                                  >
                                    {uploadingFiles["Aadhaar Document"] ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <Upload className="h-4 w-4" />
                                    )}
                                  </Button>
                                </div>

                                {/* PREVIEW */}
                                {currentValue && (
                                  <div className="flex items-center gap-2 text-sm">
                                    <a
                                      href={currentValue}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-blue-600 underline"
                                    >
                                      View current document
                                    </a>
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      onClick={() => field.onChange("")}
                                      type="button"
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </FormControl>

                            {uploadErrors["Aadhaar Document"] && (
                              <p className="text-sm text-red-600">{uploadErrors["Aadhaar Document"]}</p>
                            )}

                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />

                  </div>

                  <FormField
                    control={legalVerificationForm.control}
                    name="agencyReg"
                    render={({ field }) => {
                      const currentValue = field.value ? appendS3Base(field.value) : "";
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
                                  disabled={uploadingFiles["Agency Registration"]}
                                  type="button"
                                >
                                  {uploadingFiles["Agency Registration"] ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Upload className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>

                              {/* PREVIEW */}
                              {currentValue && (
                                <div className="flex items-center gap-2 text-sm">
                                  <a
                                    href={currentValue}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-blue-600 underline"
                                  >
                                    View current document
                                  </a>
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => field.onChange("")}
                                    type="button"
                                  >
                                    <X className="h-4 w-4" />
                                  </Button>
                                </div>
                              )}
                            </div>
                          </FormControl>

                          {uploadErrors["Agency Registration"] && (
                            <p className="text-sm text-red-600">
                              {uploadErrors["Agency Registration"]}
                            </p>
                          )}

                          <FormMessage />
                        </FormItem>
                      );
                    }}
                  />


                  <div className="border-t pt-6">
                    <h4 className="mb-4 text-gray-900">Authorized Signatory</h4>
                    <div className="grid gap-6 md:grid-cols-2">
                      <FormField
                        control={legalVerificationForm.control}
                        name="signatory"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Authorized Signatory Name </FormLabel>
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
                          const currentValue = field.value ? appendS3Base(field.value) : "";
                          return (
                            <FormItem>
                              <FormLabel className="flex flex-row items-center gap-2">
                                <span className="flex items-center gap-1">
                                  <span >
                                    ID Proof Upload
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
                                      disabled={uploadingFiles["Signatory ID"]}
                                      type="button"
                                    >
                                      {uploadingFiles["Signatory ID"] ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <Upload className="h-4 w-4" />
                                      )}
                                    </Button>
                                  </div>

                                  {/* PREVIEW */}
                                  {currentValue && (
                                    <div className="flex items-center gap-2 text-sm">
                                      <a
                                        href={currentValue}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-blue-600 underline"
                                      >
                                        View current document
                                      </a>
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        onClick={() => field.onChange("")}
                                        type="button"
                                      >
                                        <X className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              </FormControl>

                              {uploadErrors["Signatory ID"] && (
                                <p className="text-sm text-red-600">{uploadErrors["Signatory ID"]}</p>
                              )}

                              <FormMessage />
                            </FormItem>
                          );
                        }}
                      />

                    </div>
                  </div>
                </CardContent>
              </Card>
            </Form>
          )}

          {/* Step 3: Professional Profile */}
          {currentStep === 3 && (
            <Form {...professionalProfileForm}>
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
                            <Input type="number" placeholder="5" {...field} />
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
                                    field.onChange(currentValue.filter((value) => value !== spec))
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
                              <Input type="number" placeholder="0" {...field} />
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
            </Form>
          )}

          {/* Step 4: Company Details */}
          {currentStep === 4 && !isOptionalFieldsHidden && (
            <Form {...companyDetailsForm}>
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
                            <Input type="number" placeholder="10" {...field} />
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
                            <Input type="number" placeholder="2" {...field} />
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
            </Form>
          )}

          {/* Step 5: Social Media */}
          {currentStep === 5 && !isOptionalFieldsHidden && (
            <Form {...socialMediaForm}>
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle>Social Media Links</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={socialMediaForm.control}
                    name="facebook"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Facebook</FormLabel>
                        <FormControl>
                          <Input placeholder="https://facebook.com/yourpage" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={socialMediaForm.control}
                    name="instagram"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Instagram</FormLabel>
                        <FormControl>
                          <Input placeholder="https://instagram.com/yourprofile" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={socialMediaForm.control}
                    name="linkedin"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>LinkedIn</FormLabel>
                        <FormControl>
                          <Input placeholder="https://linkedin.com/in/yourprofile" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={socialMediaForm.control}
                    name="youtube"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>YouTube</FormLabel>
                        <FormControl>
                          <Input placeholder="https://youtube.com/yourchannel" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </Form>
          )}

          {/* Navigation Buttons */}
          <div className="mt-8 flex justify-between">
            <Button variant="outline" onClick={currentStep === 1 ? onCancel : handlePrevious}>
              {currentStep === 1 ? 'Cancel' : 'Previous'}
            </Button>
            <Button
              onClick={isSubmitStep ? handleSubmit : handleNext}
              className="bg-blue-600 hover:bg-blue-700"
              disabled={Object.values(uploadingFiles).some(uploading => uploading) || isCreatingBroker}
            >
              {isSubmitStep ? (
                isCreatingBroker ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Broker...
                  </>
                ) : Object.values(uploadingFiles).some(uploading => uploading) ? (
                  'Uploading files...'
                ) : (
                  'Submit'
                )
              ) : 'Next'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}