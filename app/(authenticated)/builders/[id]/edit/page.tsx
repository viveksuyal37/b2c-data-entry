'use client'

import { builderRequiredSteps, builderSteps } from '@/app/(authenticated)/builders/add/page'
import { deepFilterObjectValues, formatAcceptLabel, safeValue } from '@/components/common/Additional'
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
import { UploadField, UploadFieldConfig } from '@/enums/mediaConfig.enums'
import { appendS3Base } from '@/lib/helpers/appendS3Base'
import {
  useGetBuilderByIdQuery,
  useUpdateBuilderMutation,
} from '@/rtk/services/builderService'
import { useGetGeneralSettingsQuery } from '@/rtk/services/generalSettingService'
import { City } from '@/rtk/services/locationService'
import { uploadFile, useGeneratePresignedUrlMutation } from '@/rtk/services/s3Service'
import {
  BasicFormData,
  CompanyProfileFormData,
  LegalVerificationFormData,
  SocialMediaFormData,
  stepSchemas,
} from '@/zodSchemas'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Loader2, Upload, X } from 'lucide-react'
import Image from 'next/image'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'


export default function EditBuilderForm() {
  const { push } = useRouter()
  const { id: builderId } = useParams()
  const [currentStep, setCurrentStep] = useState(1)
  const [selectedCity, setSelectedCity] = useState<City | null>(null)
  const [isGoogleAddress, setIsGoogleAddress] = useState(false);
  const { data: builder, isLoading: loadingBuilder } = useGetBuilderByIdQuery(builderId as string)
  const [updateBuilder, { isLoading: isUpdating }] = useUpdateBuilderMutation()
  const [generatePresignedUrl] = useGeneratePresignedUrlMutation()
  const { data } = useGetGeneralSettingsQuery()
  const isOptionalFieldsHidden = data?.isOptionalFieldsHidden
  const [uploadingFiles, setUploadingFiles] = useState<Record<string, boolean>>({})
  const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({})

  // Initialize forms with proper default values to prevent uncontrolled to controlled warnings
  const basicDetailsForm = useForm<BasicFormData>({
    mode: 'onChange',
    resolver: zodResolver(stepSchemas[0]) as any,
    defaultValues: {
      builderName: '',
      brandName: '',
      companyType: '' as CompanyType,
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
      designation: '' as ContactPersonDesignation,
      contactPersonEmail: '',
      contactPersonPhone: '',
      mobile: '',
      altMobile: '',
      altEmail: '',
      website: '',
    }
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
    }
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
    }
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
    }
  })

  // Reusable file upload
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
      const result = await uploadFile(
        file,
        async (request) => {
          const response = await generatePresignedUrl(request)
          if ('error' in response) throw new Error('Failed to generate presigned URL')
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
      const msg = error instanceof Error ? error.message : 'Upload failed'
      setUploadErrors(prev => ({ ...prev, [fieldName]: msg }))
      toast.error(`Failed to upload ${fieldName}`)
    } finally {
      setUploadingFiles(prev => ({ ...prev, [fieldName]: false }))
    }
  }

  // Populate forms when data loads
  useEffect(() => {
    if (!builder) return


    basicDetailsForm.reset({
      builderName: safeValue(builder.builderName, ''),
      brandName: safeValue(builder.brandName, ''),
      companyType: safeValue(builder.companyType, '' as CompanyType),
      yearEstablished: safeValue(builder.yearEstablished, new Date().getFullYear()),
      headOffice: safeValue(builder.headOffice, ''),
      lat: safeValue(builder.lat, 0),
      long: safeValue(builder.long, 0),
      corporateOffice: safeValue(builder.corporateOffice, ''),
      city: safeValue({ id: builder.city?.id, name: builder.city?.name }, { id: '', name: '' }),
      contactPerson: safeValue(builder.contactPerson, ''),
      designation: safeValue(builder.designation, '' as ContactPersonDesignation),
      contactPersonEmail: safeValue(builder.contactPersonEmail, ''),
      contactPersonPhone: safeValue(builder.contactPersonPhone, ''),
      mobile: safeValue(builder.mobile, ''),
      altMobile: safeValue(builder.altMobile, ''),
      altEmail: safeValue(builder.altEmail, ''),
      website: safeValue(builder.website, ''),
    })

    legalVerificationForm.reset({
      pan: safeValue(builder.pan, ''),
      panUpload: safeValue(builder.panUpload, ''),
      gst: safeValue(builder.gst, ''),
      gstUpload: safeValue(builder.gstUpload, ''),
      cin: safeValue(builder.cin, ''),
      cinUpload: safeValue(builder.cinUpload, ''),
      signatory: safeValue(builder.signatory, ''),
      signatoryId: safeValue(builder.signatoryId, ''),
    })

    companyProfileForm.reset({
      logo: safeValue(builder.logo, ''),
      banner: safeValue(builder.banner, ''),
      about: safeValue(builder.about, ''),
      mission: safeValue(builder.mission, ''),
      completed: safeValue(builder.completed, 0),
      ongoing: safeValue(builder.ongoing, 0),
      upcoming: safeValue(builder.upcoming, 0),
      highlights: safeValue(builder.highlights, ''),
      awards: safeValue(builder.awards, ''),
      brochure: safeValue(builder.brochure, ''),
    })

    socialMediaForm.reset({
      facebook: safeValue(builder.facebook, ''),
      instagram: safeValue(builder.instagram, ''),
      linkedin: safeValue(builder.linkedin, ''),
      youtube: safeValue(builder.youtube, ''),
      twitter: safeValue(builder.twitter, ''),
    })
  }, [builder, basicDetailsForm, legalVerificationForm, companyProfileForm, socialMediaForm])

  const getCurrentForm = () => {
    switch (currentStep) {
      case 1: return basicDetailsForm
      case 2: return legalVerificationForm
      case 3: return companyProfileForm
      case 4: return socialMediaForm
      default: return basicDetailsForm
    }
  }

  const handleNext = async () => {
    const form = getCurrentForm();
    const valid = await form.trigger();

    if (!valid) {
      const firstError = Object.keys(form.formState.errors)[0];
      const element = document.querySelector(`[name="${firstError}"]`);
      element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (currentStep === 1 && isOptionalFieldsHidden) {
      setCurrentStep(3);
      return;
    }
    if (currentStep < 4) {
      setCurrentStep((prev) => prev + 1);
    }
  };


  const handlePrevious = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
    if (currentStep === 3 && isOptionalFieldsHidden) {
      setCurrentStep(1);
      return;
    }
  }

  const isSubmitStep =
    currentStep === 4 || (currentStep === 3 && isOptionalFieldsHidden);

  const handleSubmit = async () => {
    const forms = [basicDetailsForm, legalVerificationForm, companyProfileForm, socialMediaForm]
    const allValid = await Promise.all(forms.map(form => form.trigger()))

    if (!allValid.every(Boolean)) {
      toast.error('Please fix errors in all steps')
      // Find the first step with errors and navigate to it
      const firstInvalidStep = allValid.findIndex(valid => !valid) + 1
      setCurrentStep(firstInvalidStep)
      return
    }

    if (Object.values(uploadingFiles).some(Boolean)) {
      toast.error('Please wait for uploads to complete')
      return
    }

    try {
      const basic = basicDetailsForm.getValues()
      const legal = legalVerificationForm.getValues()
      const profile = companyProfileForm.getValues()
      const social = socialMediaForm.getValues()

      await updateBuilder(deepFilterObjectValues({
        id: builderId as string,
        ...basic,
        city: basic.city?.id || "",
        ...legal,
        ...profile,
        ...social,
      })).unwrap()

      toast.success('Builder updated successfully!', {
        description: `${basic.builderName} has been updated.`
      })

      push(`/builders/${builderId}`)
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to update builder')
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

  if (loadingBuilder) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex h-full">
      <StepperSidebar steps={isOptionalFieldsHidden ? builderRequiredSteps : builderSteps} currentStep={currentStep} />

      <div className="flex-1 overflow-y-auto p-8">
        <div className="mx-auto max-w-4xl">
          {/* Header */}
          <div className="mb-6 flex items-center gap-4">
            <Button variant="ghost" onClick={() => push(`/builders/${builderId}`)}>
              <ArrowLeft className="size-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Edit Builder</h1>
              <p className="text-gray-600">{builder?.builderName}</p>
            </div>
          </div>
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
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                            disabled
                          >
                            <FormControl>
                              <SelectTrigger disabled>
                                <SelectValue placeholder="Select company type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.values(CompanyType).map(type => (
                                <SelectItem key={type} value={type} disabled>
                                  {type.replace(/_/g, " ")}
                                </SelectItem>
                              ))}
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
                            <Input
                              type="number"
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
                    <h4 className="mb-4 text-lg font-semibold text-gray-900">Contact Person Details</h4>
                    <div className="grid gap-6 md:grid-cols-2">
                      <FormField
                        control={basicDetailsForm.control}
                        name="contactPerson"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Contact Person Name *</FormLabel>
                            <FormControl>
                              <Input {...field} />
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
                            <Select
                              onValueChange={field.onChange}
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select designation" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {Object.values(ContactPersonDesignation).map(d => (
                                  <SelectItem key={d} value={d}>
                                    {d}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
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
                              <Input type="email" {...field} />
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
                              <Input {...field} type='number' />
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
                              <Input {...field} type='number' />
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
                                <Input {...field} placeholder='Enter Alternate Mobile' type='number' />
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
                                <Input type="email" {...field} placeholder='Enter Alternate Email' />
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
                                <Input {...field} placeholder='Enter Website URL' />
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
              <form className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Legal & Verification</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {[
                      { name: 'pan', label: 'PAN', uploadField: 'panUpload', config: UploadField.PAN_DOCUMENT },
                      { name: 'gst', label: 'GST', uploadField: 'gstUpload', config: UploadField.GST_CERTIFICATE },
                      { name: 'cin', label: 'CIN', uploadField: 'cinUpload', config: UploadField.CIN_CERTIFICATE },
                    ].map(({ name, label, uploadField, config }) => {
                      const currentValue = legalVerificationForm.watch(uploadField as any);
                      const fieldConfig = UploadFieldConfig[config];
                      const required = fieldConfig.required ?? false;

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
                                  <Input placeholder={`Enter ${label} number`} {...field}
                                    onChange={(e) =>
                                      field.onChange(e.target.value.toUpperCase())
                                    } />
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
                                      {label} Upload
                                    </span>

                                    {required && (
                                      <span className=" text-sm">*</span>
                                    )}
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
                                            fieldConfig.s3Location?.builder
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
                                          View current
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


                    <div className="border-t pt-6">
                      <h4 className="mb-4 text-lg font-semibold text-gray-900">Authorized Signatory</h4>
                      <div className="grid gap-6 md:grid-cols-2">
                        <FormField
                          control={legalVerificationForm.control}
                          name="signatory"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Name</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder='Enter Name' />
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
                                      ID Proof Upload
                                    </span>
                                  </span>

                                  <span className="text-xs text-muted-foreground leading-snug">
                                    - {formatAcceptLabel(UploadFieldConfig[UploadField.SIGNATORY_ID].accept)} ·
                                    <span className="ml-1">Max {UploadFieldConfig[UploadField.SIGNATORY_ID].maxSizeMB}MB</span>
                                  </span>
                                </FormLabel>
                                <FormControl>
                                  <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                      <Input
                                        type="file"
                                        accept={UploadFieldConfig[UploadField.SIGNATORY_ID].accept}
                                        onChange={async (e) => {
                                          const file = e.target.files?.[0];
                                          if (!file) return;

                                          const config = UploadFieldConfig[UploadField.SIGNATORY_ID];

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

                                          await handleFileUpload(file, "Signatory ID", field.onChange, config.s3Location?.builder);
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
                                          View current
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

          {/* Step 3: Company Profile */}
          {currentStep === 3 && (
            <Form {...companyProfileForm}>
              <form className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Company Profile & Branding</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {['logo', 'banner']
                      .slice(0, isOptionalFieldsHidden ? 1 : 2)
                      .map((field) => {
                        const label = field === 'logo' ? 'Company Logo' : 'Company Banner';
                        const currentValue = companyProfileForm.watch(field as any);
                        const config = UploadFieldConfig[UploadField.PROFILE_PICTURE];
                        const required = field === 'logo';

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
                                      {label} {required ? '*' : ''}
                                    </span>
                                  </span>

                                  <span className="text-xs text-muted-foreground leading-snug">
                                    - {formatAcceptLabel(config.accept)} ·
                                    <span className="ml-1">Max {config.maxSizeMB}MB</span>
                                  </span>
                                </FormLabel>
                                <FormControl>
                                  <div className="space-y-4">
                                    <div className="flex items-center gap-2">
                                      <Input
                                        type="file"
                                        accept={config.accept}
                                        onChange={async (e) => {
                                          const file = e.target.files?.[0];
                                          if (!file) return;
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
                                            label,
                                            imgField.onChange,
                                            config.s3Location?.builder
                                          );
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
                        );
                      })}


                    <FormField
                      control={companyProfileForm.control}
                      name="about"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>About / Overview *</FormLabel>
                          <FormControl>
                            <Textarea rows={4} {...field} maxLength={400} />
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
                                <Textarea rows={4} {...field} maxLength={400} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="border-t pt-6">
                          <h4 className="mb-4 text-lg font-semibold text-gray-900">Projects</h4>
                          <div className="grid gap-6 md:grid-cols-3">
                            {(['completed', 'ongoing', 'upcoming'] as const).map(proj => (
                              <FormField
                                key={proj}
                                control={companyProfileForm.control}
                                name={proj}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>
                                      {proj.charAt(0).toUpperCase() + proj.slice(1)} Projects
                                    </FormLabel>
                                    <FormControl>
                                      <Input
                                        type="number"
                                        value={field.value}
                                        onChange={e => field.onChange(Number(e.target.value))}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            ))}
                          </div>
                        </div>

                        <FormField
                          control={companyProfileForm.control}
                          name="highlights"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Key Projects Highlights</FormLabel>
                              <FormControl>
                                <Textarea rows={3} {...field} maxLength={400} />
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
                                <Textarea rows={3} {...field} maxLength={400} />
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
                                    - {formatAcceptLabel(UploadFieldConfig[UploadField.COMPANY_BROCHURE].accept)} ·
                                    <span className="ml-1">Max {UploadFieldConfig[UploadField.COMPANY_BROCHURE].maxSizeMB}MB</span>
                                  </span>
                                </FormLabel>
                                <FormControl>
                                  <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                      <Input
                                        type="file"
                                        accept={UploadFieldConfig[UploadField.COMPANY_BROCHURE].accept}
                                        onChange={async (e) => {
                                          const file = e.target.files?.[0];
                                          if (!file) return;

                                          const config = UploadFieldConfig[UploadField.COMPANY_BROCHURE];

                                          if (!config.mimeTypes.includes(file.type)) {
                                            toast.error(`Only ${config.accept} files are allowed`);
                                            return;
                                          }

                                          const fileSizeMB = file.size / (1024 * 1024);
                                          if (fileSizeMB > config.maxSizeMB) {
                                            toast.error(`File size must be less than ${config.maxSizeMB}MB`);
                                            return;
                                          }

                                          await handleFileUpload(file, "Company Brochure", field.onChange, config.s3Location.builder);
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
              </form>
            </Form>
          )}

          {/* Step 4: Social Media */}
          {currentStep === 4 && !isOptionalFieldsHidden && (
            <Form {...socialMediaForm}>
              <form className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Social Media Links</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {(['facebook', 'instagram', 'linkedin', 'youtube', 'twitter'] as const).map(social => (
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

          {/* Navigation */}
          <div className="mt-8 flex justify-between">
            <Button
              variant="outline"
              onClick={currentStep === 1 ? () => push('/builders') : handlePrevious}
              type="button"
            >
              {currentStep === 1 ? 'Cancel' : 'Previous'}
            </Button>
            <Button
              onClick={isSubmitStep ? handleSubmit : handleNext}
              disabled={isUpdating || Object.values(uploadingFiles).some(Boolean)}
              className="bg-blue-600 hover:bg-blue-700"
              type="button"
            >
              {isSubmitStep
                ? (isUpdating ? 'Updating...' : 'Update Builder')
                : 'Next'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}