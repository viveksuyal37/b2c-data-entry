// TODO: added for saving tokens for now
'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { deepFilterObjectValues, formatAcceptLabel } from '@/components/common/Additional'
import { AddressInput } from '@/components/common/AddressInput'
import { CityFormSelector } from '@/components/common/CityFormSelector'
import { StepperSidebar } from '@/components/layout/formStepper'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { CompanyType, ContactPersonDesignation } from '@/enums'
import { EntityType, UploadField, UploadFieldConfig } from '@/enums/mediaConfig.enums'
import { appendS3Base } from '@/lib/helpers/appendS3Base'
import { useCreateBuilderMutation } from '@/rtk/services/builderService'
import { useLazyCheckBuilderExistsQuery } from '@/rtk/services/existValidateService'
import { useGetGeneralSettingsQuery } from '@/rtk/services/generalSettingService'
import { City } from '@/rtk/services/locationService'
import { uploadFile, useGeneratePresignedUrlMutation } from '@/rtk/services/s3Service'
import {
  BasicFormData,
  stepSchemas,
  type CompanyProfileFormData,
  type LegalVerificationFormData,
  type SocialMediaFormData,
} from '@/zodSchemas'
import { Loader2, Upload, X } from 'lucide-react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'

const page = () => {
  return <AddBuilderForm />
}

export default page

export const builderSteps = [
  { number: 1, title: 'Basic Details', description: 'Company information' },
  { number: 2, title: 'Legal & Verification', description: 'Documents & compliance' },
  { number: 3, title: 'Company Profile', description: 'Branding & projects' },
  { number: 4, title: 'Social Media', description: 'Online presence' },
]
export const builderRequiredSteps = [
  { number: 1, title: 'Basic Details', description: 'Company information' },
  { number: 2, title: 'Company Profile', description: 'Branding & projects' },
]

function AddBuilderForm() {
  const { push } = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [selectedCity, setSelectedCity] = useState<City | null>(null)
  const [isGoogleAddress, setIsGoogleAddress] = useState(false);
  const [createBuilder, { isLoading }] = useCreateBuilderMutation()
  const [generatePresignedUrl] = useGeneratePresignedUrlMutation()
  const [triggerCheckBuilderExists] = useLazyCheckBuilderExistsQuery()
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
    folder: string = 'builders'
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

  // Form instances for each step
  const basicDetailsForm = useForm<BasicFormData>({
    mode: 'onChange',
    resolver: zodResolver(stepSchemas[0]) as any,
    defaultValues: {
      builderName: '',
      brandName: '',
      companyType: undefined,
      yearEstablished: new Date().getFullYear(),
      headOffice: '',
      lat: 0,
      long: 0,
      corporateOffice: '',
      city: {
        id: "",
        name: "",
      },
      contactPerson: '',
      designation: '',
      contactPersonEmail: '',
      contactPersonPhone: '',
      mobile: '',
      altMobile: '',
      altEmail: '',
      website: '',
    },
  })

  const legalVerificationForm = useForm<LegalVerificationFormData>({
    mode: 'onChange',
    resolver: zodResolver(stepSchemas[1]) as any,
    defaultValues: {
      pan: '',
      panUpload: '',
      gst: '',
      gstUpload: '',
      cin: '',
      cinUpload: '',
      signatory: '',
      signatoryId: '',
    },
  })

  const companyProfileForm = useForm<CompanyProfileFormData>({
    mode: 'onChange',
    resolver: zodResolver(stepSchemas[2]) as any,
    defaultValues: {
      logo: '',
      banner: '',
      about: '',
      mission: '',
      completed: 0,
      ongoing: 0,
      upcoming: 0,
      highlights: '',
      awards: '',
      brochure: '',
    },
  })

  const socialMediaForm = useForm<SocialMediaFormData>({
    mode: 'onChange',
    resolver: zodResolver(stepSchemas[3]) as any,
    defaultValues: {
      facebook: '',
      instagram: '',
      linkedin: '',
      youtube: '',
      twitter: '',
    },
  })


  // Get current form based on step
  const getCurrentForm = () => {
    switch (currentStep) {
      case 1: return basicDetailsForm
      case 2: return legalVerificationForm
      case 3: return companyProfileForm
      case 4: return socialMediaForm
      default: return basicDetailsForm
    }
  }
  const fileUrl = (value?: string) =>
    value ? appendS3Base(value) : "";

  const handleNext = async () => {
    const currentForm = getCurrentForm();
    const isValid = await currentForm.trigger();

    if (!isValid) return;

    if (currentStep === 1) {
      const { contactPersonEmail } = basicDetailsForm.getValues();

      if (contactPersonEmail) {
        try {
          const { exists } = await triggerCheckBuilderExists({
            email: contactPersonEmail,
          }).unwrap();

          if (exists) {
            toast.error(
              "This contact person email is already registered with another builder."
            );
            return;
          }
        } catch (err) {
          console.error(err);
          toast.error("Failed to validate email!");
          return;
        }
      }

      if (isOptionalFieldsHidden) {
        setCurrentStep(3);
        return;
      }
    }

    if (currentStep === 2) {
      const { pan, gst, cin } = legalVerificationForm.getValues();

      const fieldsToCheck = [
        { key: "pan", value: pan, msg: "PAN already exists." },
        { key: "gst", value: gst, msg: "GST already exists." },
        { key: "cin", value: cin, msg: "CIN already exists." },
      ];

      for (const item of fieldsToCheck) {
        if (!item.value) continue;

        try {
          const { exists } = await triggerCheckBuilderExists({
            [item.key]: item.value,
          }).unwrap();

          if (exists) {
            toast.error(item.msg);
            return;
          }
        } catch (err) {
          console.error(err);
          toast.error("Validation failed! Try again.");
          return;
        }
      }
    }
    if (currentStep < 4) {
      setCurrentStep((prev) => prev + 1);
    }
  };


  const handlePrevious = () => {
    if (currentStep === 3 && isOptionalFieldsHidden) {
      setCurrentStep(1);
      return;
    }
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const isSubmitStep =
    currentStep === 4 || (currentStep === 3 && isOptionalFieldsHidden);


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
        const companyProfile = companyProfileForm.getValues()
        const socialMedia = socialMediaForm.getValues()

        const builderData = {
          ...basicDetails,
          city: basicDetails.city?.id || "",
          ...legalVerification,
          ...companyProfile,
          ...socialMedia,
        }

        console.log('Submitting builder data:', builderData)

        await createBuilder(deepFilterObjectValues(builderData)).unwrap()

        toast.success('Builder registration completed successfully!', {
          description: `${basicDetails.builderName} has been registered successfully.`
        })
        push('/builders')
      } catch (error: any) {
        console.error('Error creating builder:', error)
        toast.error(error?.data?.message || 'Failed to create builder. Please try again.')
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

  const panConfig = UploadFieldConfig[UploadField.PAN_DOCUMENT];
  const gstConfig = UploadFieldConfig[UploadField.GST_CERTIFICATE];
  const cinConfig = UploadFieldConfig[UploadField.CIN_CERTIFICATE];
  const signConfig = UploadFieldConfig[UploadField.SIGNATORY_ID];
  const profilePicConfig = UploadFieldConfig[UploadField.PROFILE_PICTURE];
  const companyBrochureConfig = UploadFieldConfig[UploadField.COMPANY_BROCHURE];

  const onCancel = () => {
    push('/builders')
  }

  return (
    <div className="flex h-full">
      <StepperSidebar steps={isOptionalFieldsHidden ? builderRequiredSteps : builderSteps} currentStep={currentStep} />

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
                      name="builderName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Builder Name *</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter builder name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={basicDetailsForm.control}
                      name="brandName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Brand/Display Name *</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter brand name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                      control={basicDetailsForm.control}
                      name="companyType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company Type *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select company type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value={CompanyType.PRIVATE_LIMITED}>Private Limited</SelectItem>
                              <SelectItem value={CompanyType.PUBLIC_LIMITED}>Public Limited</SelectItem>
                              <SelectItem value={CompanyType.LLP}>LLP</SelectItem>
                              <SelectItem value={CompanyType.PARTNERSHIP}>Partnership</SelectItem>
                              <SelectItem value={CompanyType.PROPRIETORSHIP}>Proprietorship</SelectItem>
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
                    <CityFormSelector control={basicDetailsForm.control} onSelect={onSelectCity} name="city" />
                  </div>

                  {basicDetailsForm.watch('city')?.id ? (
                    <AddressInput
                      control={basicDetailsForm.control}
                      name="headOffice"
                      label="Head Office Address *"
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
                      name="headOffice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Head Office Address *</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Enter head office address"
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
                    <FormField
                      control={basicDetailsForm.control}
                      name="corporateOffice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Corporate Office Address</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Enter corporate office address" rows={3} {...field} maxLength={400} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <div className="border-t pt-6">
                    <h4 className="mb-4 text-gray-900">Contact Person Details</h4>
                    <div className="grid gap-6 md:grid-cols-2">
                      <FormField
                        control={basicDetailsForm.control}
                        name="contactPerson"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Contact Person Name *</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={basicDetailsForm.control}
                        name="designation"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Designation *</FormLabel>
                            <FormControl>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select designation" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {
                                    Object.values(ContactPersonDesignation).map((designation) => (
                                      <SelectItem key={designation} value={designation}>{designation}</SelectItem>
                                    ))
                                  }
                                </SelectContent>
                              </Select>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="mt-6 grid gap-6 md:grid-cols-2">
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

                    <div className="mt-6 grid gap-6 md:grid-cols-2">
                      <FormField
                        control={basicDetailsForm.control}
                        name="mobile"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Mobile Number *</FormLabel>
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
                    {!isOptionalFieldsHidden && (
                      <div className="mt-6 grid gap-6 md:grid-cols-2">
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
                        <FormField
                          control={basicDetailsForm.control}
                          name="website"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Website URL</FormLabel>
                              <FormControl>
                                <Input placeholder="https://example.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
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
                      name="pan"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>PAN Number</FormLabel>
                          <FormControl>
                            <Input placeholder="ABCDE1234F" {...field}
                              onChange={(e) =>
                                field.onChange(e.target.value.toUpperCase())
                              }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={legalVerificationForm.control}
                      name="panUpload"
                      render={({ field }) => (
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
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;

                                    const config = panConfig;
                                    const entity: EntityType = 'builder';

                                    // Validate MIME type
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

                                    await handleFileUpload(file, "PAN Document", field.onChange, config.s3Location[entity]);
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

                              {field.value && (
                                <div className="flex items-center gap-2 text-sm">
                                  <a
                                    href={fileUrl(field.value)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-blue-600 underline"
                                  >
                                    View current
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

                          {uploadErrors["PAN Document"] && (
                            <p className="text-sm text-red-600">
                              {uploadErrors["PAN Document"]}
                            </p>
                          )}

                          <FormMessage />
                        </FormItem>
                      )}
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
                            <Input placeholder="22AAAAA0000A1Z5" {...field} onChange={(e) =>
                              field.onChange(e.target.value.toUpperCase())
                            }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={legalVerificationForm.control}
                      name="gstUpload"
                      render={({ field }) => (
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
                                    if (!file) return;

                                    const config = gstConfig;
                                    const entity: EntityType = 'builder';

                                    if (!config.mimeTypes.includes(file.type)) {
                                      toast.error(`Only ${config.accept} files are allowed`);
                                      return;
                                    }

                                    const fileSizeMB = file.size / (1024 * 1024);
                                    if (fileSizeMB > config.maxSizeMB) {
                                      toast.error(`File size must be less than ${config.maxSizeMB}MB`);
                                      return;
                                    }

                                    await handleFileUpload(file, "GST Certificate", field.onChange, config.s3Location[entity]);
                                  }}
                                />


                                <Button
                                  variant="outline"
                                  size="icon"
                                  type="button"
                                  disabled={uploadingFiles["GST Certificate"]}
                                >
                                  {uploadingFiles["GST Certificate"] ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Upload className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>

                              {field.value && (
                                <div className="flex items-center gap-2 text-sm">
                                  <a
                                    href={fileUrl(field.value)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-blue-600 underline"
                                  >
                                    View current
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

                          {uploadErrors["GST Certificate"] && (
                            <p className="text-sm text-red-600">
                              {uploadErrors["GST Certificate"]}
                            </p>
                          )}

                          <FormMessage />
                        </FormItem>
                      )}
                    />

                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                      control={legalVerificationForm.control}
                      name="cin"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>CIN Number</FormLabel>
                          <FormControl>
                            <Input placeholder="U12345MH2010PTC123456" {...field}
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
                      name="cinUpload"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex flex-row items-center gap-2">
                            <span className="flex items-center gap-1">
                              <span >
                                CIN Upload
                              </span>
                            </span>

                            <span className="text-xs text-muted-foreground leading-snug">
                              - {formatAcceptLabel(cinConfig.accept)} ·
                              <span className="ml-1">Max {cinConfig.maxSizeMB}MB</span>
                            </span>
                          </FormLabel>
                          <FormControl>
                            <div className="space-y-3">
                              <div className="flex items-center gap-2">
                                <Input
                                  type="file"
                                  accept={cinConfig.accept}
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;

                                    const config = cinConfig;
                                    const entity: EntityType = 'builder';

                                    if (!config.mimeTypes.includes(file.type)) {
                                      toast.error(`Only ${config.accept} files are allowed`);
                                      return;
                                    }

                                    const fileSizeMB = file.size / (1024 * 1024);
                                    if (fileSizeMB > config.maxSizeMB) {
                                      toast.error(`File size must be less than ${config.maxSizeMB}MB`);
                                      return;
                                    }

                                    await handleFileUpload(file, "CIN Certificate", field.onChange, config.s3Location[entity]);
                                  }}
                                />


                                <Button
                                  variant="outline"
                                  size="icon"
                                  type="button"
                                  disabled={uploadingFiles["CIN Certificate"]}
                                >
                                  {uploadingFiles["CIN Certificate"] ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Upload className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>

                              {field.value && (
                                <div className="flex items-center gap-2 text-sm">
                                  <a
                                    href={fileUrl(field.value)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-blue-600 underline"
                                  >
                                    View current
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

                          {uploadErrors["CIN Certificate"] && (
                            <p className="text-sm text-red-600">
                              {uploadErrors["CIN Certificate"]}
                            </p>
                          )}

                          <FormMessage />
                        </FormItem>
                      )}
                    />

                  </div>

                  <div className="border-t pt-6">
                    <h4 className="mb-4 text-gray-900">Authorized Signatory</h4>
                    <div className="grid gap-6 md:grid-cols-2">
                      <FormField
                        control={legalVerificationForm.control}
                        name="signatory"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Authorized Signatory Name</FormLabel>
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
                        render={({ field }) => (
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
                                      if (!file) return;

                                      const config = signConfig;
                                      const entity: EntityType = 'builder';

                                      if (!config.mimeTypes.includes(file.type)) {
                                        toast.error(`Only ${config.accept} files are allowed`);
                                        return;
                                      }

                                      const fileSizeMB = file.size / (1024 * 1024);
                                      if (fileSizeMB > config.maxSizeMB) {
                                        toast.error(`File size must be less than ${config.maxSizeMB}MB`);
                                        return;
                                      }

                                      await handleFileUpload(file, "Signatory ID", field.onChange, config.s3Location[entity]);
                                    }}
                                  />


                                  <Button
                                    variant="outline"
                                    size="icon"
                                    type="button"
                                    disabled={uploadingFiles["Signatory ID"]}
                                  >
                                    {uploadingFiles["Signatory ID"] ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <Upload className="h-4 w-4" />
                                    )}
                                  </Button>
                                </div>

                                {field.value && (
                                  <div className="flex items-center gap-2 text-sm">
                                    <a
                                      href={fileUrl(field.value)}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-blue-600 underline"
                                    >
                                      View current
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

                            {uploadErrors["Signatory ID"] && (
                              <p className="text-sm text-red-600">
                                {uploadErrors["Signatory ID"]}
                              </p>
                            )}

                            <FormMessage />
                          </FormItem>
                        )}
                      />

                    </div>
                  </div>
                </CardContent>
              </Card>
            </Form>
          )}

          {/* Step 3: Company Profile */}
          {currentStep === 3 && (
            <Form {...companyProfileForm}>
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle>Company Profile & Branding</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {['logo', 'banner']
                    .slice(0, isOptionalFieldsHidden ? 1 : 2)
                    .map((field) => {
                      const label = field === 'logo' ? 'Company Logo' : 'Company Banner'
                      const currentValue = companyProfileForm.watch(field as any)
                      return (
                        <FormField
                          key={field}
                          control={companyProfileForm.control}
                          name={field as any}
                          render={({ field: imgField }) => (
                            <FormItem>
                              <FormLabel className="flex flex-row items-center gap-2">
                                <span className="flex items-center gap-1">
                                  <span >
                                    {label} {field === 'logo' ? '*' : ''}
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
                                        if (!file) return;

                                        const config = profilePicConfig;
                                        const entity: EntityType = 'builder';

                                        if (!config.mimeTypes.includes(file.type)) {
                                          toast.error(`Only ${config.accept} files are allowed`);
                                          return;
                                        }

                                        const fileSizeMB = file.size / (1024 * 1024);
                                        if (fileSizeMB > config.maxSizeMB) {
                                          toast.error(`File size must be less than ${config.maxSizeMB}MB`);
                                          return;
                                        }

                                        await handleFileUpload(file, label, imgField.onChange, config.s3Location[entity]);
                                      }}
                                    />

                                    <Button
                                      variant="outline"
                                      size="icon"
                                      disabled={uploadingFiles[label]}
                                      type="button"
                                    >
                                      {uploadingFiles[label] ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <Upload className="h-4 w-4" />
                                      )}
                                    </Button>
                                  </div>
                                  {currentValue && (
                                    <div
                                      className={
                                        field === 'logo'
                                          ? 'relative w-[180px] aspect-square'
                                          : 'relative w-full max-w-[700px] aspect-[16/5]'
                                      }
                                    >
                                      <Image
                                        src={appendS3Base(currentValue)}
                                        alt={label}
                                        fill
                                        className={
                                          field === 'logo'
                                            ? 'rounded-lg border object-contain bg-muted'
                                            : 'rounded-lg border object-cover bg-muted'
                                        }
                                      />

                                      <Button
                                        size="icon"
                                        variant="destructive"
                                        className="absolute top-2 right-2"
                                        onClick={() => imgField.onChange('')}
                                        type="button"
                                      >
                                        <X className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )
                    })}

                  <FormField
                    control={companyProfileForm.control}
                    name="about"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>About / Overview *</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Describe your company..." rows={4} {...field} maxLength={400} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {!isOptionalFieldsHidden && (
                    <>
                      <FormField
                        control={companyProfileForm.control}
                        name="mission"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Mission & Vision</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Your mission and vision..." rows={4} {...field} maxLength={400} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="border-t pt-6">
                        <h4 className="mb-4 text-gray-900">Projects</h4>
                        <div className="grid gap-6 md:grid-cols-3">
                          <FormField
                            control={companyProfileForm.control}
                            name="completed"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Projects Completed</FormLabel>
                                <FormControl>
                                  <Input type="number" placeholder="0" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={companyProfileForm.control}
                            name="ongoing"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Ongoing Projects</FormLabel>
                                <FormControl>
                                  <Input type="number" placeholder="0" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={companyProfileForm.control}
                            name="upcoming"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Upcoming Projects</FormLabel>
                                <FormControl>
                                  <Input type="number" placeholder="0" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      <FormField
                        control={companyProfileForm.control}
                        name="highlights"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Key Projects Highlights</FormLabel>
                            <FormControl>
                              <Textarea placeholder="List your key projects..." rows={3} {...field} maxLength={400} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={companyProfileForm.control}
                        name="awards"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Awards & Recognition</FormLabel>
                            <FormControl>
                              <Textarea placeholder="List awards and recognition..." rows={3} {...field} maxLength={400} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={companyProfileForm.control}
                        name="brochure"
                        render={({ field }) => {
                          const currentValue = field.value
                          return (
                            <FormItem>
                              <FormLabel className="flex flex-row items-center gap-2">
                                <span className="flex items-center gap-1">
                                  <span >
                                    Company Brochure
                                  </span>
                                </span>

                                <span className="text-xs text-muted-foreground leading-snug">
                                  - {formatAcceptLabel(companyBrochureConfig.accept)} ·
                                  <span className="ml-1">Max {companyBrochureConfig.maxSizeMB}MB</span>
                                </span>
                              </FormLabel>
                              <FormControl>
                                <div className="space-y-3">
                                  <div className="flex items-center gap-2">
                                    <Input
                                      type="file"
                                      accept={companyBrochureConfig.accept}
                                      onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;

                                        const config = companyBrochureConfig;
                                        const entity: EntityType = 'builder';

                                        if (!config.mimeTypes.includes(file.type)) {
                                          toast.error(`Only ${config.accept} files are allowed`);
                                          return;
                                        }

                                        const fileSizeMB = file.size / (1024 * 1024);
                                        if (fileSizeMB > config.maxSizeMB) {
                                          toast.error(`File size must be less than ${config.maxSizeMB}MB`);
                                          return;
                                        }

                                        await handleFileUpload(file, "Company Brochure", field.onChange, config.s3Location[entity]);
                                      }}
                                    />

                                    <Button
                                      variant="outline"
                                      size="icon"
                                      disabled={uploadingFiles['Company Brochure']}
                                      type="button"
                                    >
                                      {uploadingFiles['Company Brochure'] ? (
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
                              <FormMessage />
                            </FormItem>
                          )
                        }}
                      />
                    </>
                  )}
                </CardContent>
              </Card>
            </Form>
          )}

          {/* Step 4: Social Media */}
          {currentStep === 4 && !isOptionalFieldsHidden && (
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
                          <Input placeholder="https://linkedin.com/company/yourcompany" {...field} />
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

                  <FormField
                    control={socialMediaForm.control}
                    name="twitter"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Twitter / X</FormLabel>
                        <FormControl>
                          <Input placeholder="https://twitter.com/yourhandle" {...field} />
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
              disabled={isLoading || Object.values(uploadingFiles).some(uploading => uploading)}
            >
              {isSubmitStep ? (
                isLoading ? 'Submitting...' :
                  Object.values(uploadingFiles).some(uploading => uploading) ? 'Uploading files...' :
                    'Submit'
              ) : 'Next'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
