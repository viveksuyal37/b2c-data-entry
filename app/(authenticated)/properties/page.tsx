'use client'

import { DeleteDialog } from '@/components/common/DeleteDialog'
import { PropertyCard } from '@/components/property-form/view/propertyCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DataTable, DataTableColumn } from '@/components/ui/data-table'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { ListingType, PropertyCategory } from '@/enums'
import { usePagination } from '@/hooks/usePagination'
import { appendS3Base } from '@/lib/helpers/appendS3Base'
import { getEnumEntries } from '@/lib/helpers/enumLabel'
import {
  CommercialProperty,
  useDeleteCommercialPropertyMutation,
  useGetCommercialPropertiesQuery
} from '@/rtk/services/commercialService'
import {
  LandProperty,
  useDeleteLandPropertyMutation,
  useGetLandPropertiesQuery
} from '@/rtk/services/landService'
import {
  ResidentialProperty,
  useDeleteResidentialPropertyMutation,
  useGetResidentialPropertiesQuery
} from '@/rtk/services/residentialService'
import { Edit, Eye, Inbox, LayoutGrid, LayoutList, Plus, Search, Trash } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'


export type UnifiedProperty = (ResidentialProperty | CommercialProperty | LandProperty) & {
  propertyType: PropertyCategory
  projectId: string;
  projectName: string;
  project: any;
}

const page = () => {
  return <PropertyListingPage />
}

export default page

function PropertyListingPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    id: "",
    name: "",
  })
  const [viewType, setViewType] = useState<'table' | 'grid'>('table')
  const [propertyType, setPropertyType] = useState<PropertyCategory>(PropertyCategory.RESIDENTIAL)
  const router = useRouter()

  // Pagination setup
  const { pagination, actions } = usePagination(0, {
    pageSize: 10, initialPage: 1
  })

  // Delete mutations
  const [deleteResidentialProperty, { isLoading: isDeletingResidential }] = useDeleteResidentialPropertyMutation()
  const [deleteCommercialProperty, { isLoading: isDeletingCommercial }] = useDeleteCommercialPropertyMutation()
  const [deleteLandProperty, { isLoading: isDeletingLand }] = useDeleteLandPropertyMutation()

  const isDeleting = isDeletingResidential || isDeletingCommercial || isDeletingLand

  // Debounce search term to avoid excessive API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchTerm])

  // Reset pagination when search term or property type changes
  useEffect(() => {
    actions.goToPage(1)
  }, [debouncedSearch, propertyType, actions])

  // RTK Query hooks based on property type
  const {
    data: residentialData,
    isLoading: residentialLoading,
    error: residentialError
  } = useGetResidentialPropertiesQuery(
    {
      page: pagination.currentPage,
      limit: pagination.pageSize,
      search: debouncedSearch
    },
    { skip: propertyType !== PropertyCategory.RESIDENTIAL }
  )

  const {
    data: commercialData,
    isLoading: commercialLoading,
    error: commercialError
  } = useGetCommercialPropertiesQuery(
    {
      page: pagination.currentPage,
      limit: pagination.pageSize,
      search: debouncedSearch
    },
    { skip: propertyType !== PropertyCategory.COMMERCIAL }
  )

  const {
    data: landData,
    isLoading: landLoading,
    error: landError
  } = useGetLandPropertiesQuery(
    {
      page: pagination.currentPage,
      limit: pagination.pageSize,
      search: debouncedSearch
    },
    { skip: propertyType !== PropertyCategory.LAND }
  )

  // Determine current data and loading state
  const currentData = useMemo(() => {
    switch (propertyType) {
      case PropertyCategory.RESIDENTIAL:
        return residentialData
      case PropertyCategory.COMMERCIAL:
        return commercialData
      case PropertyCategory.LAND:
        return landData
      default:
        return null
    }
  }, [propertyType, residentialData, commercialData, landData])

  const isLoading = residentialLoading || commercialLoading || landLoading
  const error = residentialError || commercialError || landError

  // Update pagination total when data changes
  useEffect(() => {
    if (currentData?.pagination) {
      actions.setTotalItems(currentData.pagination.total)
    }
  }, [currentData?.pagination, actions])

  // Transform data to unified format (search is now handled by API)
  const unifiedProperties: UnifiedProperty[] = useMemo(() => {
    if (!currentData?.data) return []

    return currentData.data.map((property: any) => ({
      ...property,
      propertyType
    }))
  }, [currentData?.data, propertyType])
  // Handler functions for actions
  const handleView = (propertyId: string) => {
    const basePath = propertyType === PropertyCategory.RESIDENTIAL
      ? 'residential'
      : propertyType === PropertyCategory.COMMERCIAL
        ? 'commercial'
        : 'land'
    router.push(`/properties/${basePath}/${propertyId}`)
  }

  const handlePreView = (propertyId: string) => {
    const basePath = propertyType === PropertyCategory.RESIDENTIAL
      ? 'residential'
      : propertyType === PropertyCategory.COMMERCIAL
        ? 'commercial'
        : 'land'
    router.push(`/properties/${basePath}/view/${propertyId}`)
  }

  const handleEdit = (propertyId: string) => {
    const basePath = propertyType === PropertyCategory.RESIDENTIAL
      ? 'residential'
      : propertyType === PropertyCategory.COMMERCIAL
        ? 'commercial'
        : 'land'
    router.push(`/properties/${basePath}/${propertyId}/edit`)
  }

  const openDeleteDialog = (id: string, name: string) => {
    setDeleteDialog({ open: true, id, name })
  }

  const handleDelete = async () => {
    try {
      let result
      switch (propertyType) {
        case PropertyCategory.RESIDENTIAL:
          result = await deleteResidentialProperty(deleteDialog.id).unwrap()
          break
        case PropertyCategory.COMMERCIAL:
          result = await deleteCommercialProperty(deleteDialog.id).unwrap()
          break
        case PropertyCategory.LAND:
          result = await deleteLandProperty(deleteDialog.id).unwrap()
          break
        default:
          throw new Error('Invalid property type')
      }
      toast.success('Property deleted successfully', {
        description: `${deleteDialog.name} has been deleted successfully.`
      })
    } catch (error: any) {
      console.error('Error deleting property:', error)
      toast.error(error?.data?.message || 'Failed to delete property')
    } finally {
      setDeleteDialog({ open: false, id: "", name: "" })
    }
  }

  const showProjectColumn =
    propertyType === PropertyCategory.RESIDENTIAL ||
    propertyType === PropertyCategory.COMMERCIAL;


  const projectColumn: DataTableColumn<UnifiedProperty> = {
    key: "project",
    header: "Project",
    className: "w-64",
    render: (_, row) => {

      if (row.projectId) {
        return (
          <div className="flex flex-col gap-1 justify-center">
            <span className="inline-block w-fit text-green-700 bg-green-100 px-2 py-0.5 rounded-md text-xs font-medium">
              Linked Project
            </span>

            <div className='flex items-center gap-2'>

              <span className="block max-w-[150px] truncate font-medium text-sm text-gray-900 line-clamp-2">
                {row.project.projectName}
              </span>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/projects/${row.projectId}`);
                }}
                className="mt-1 text-xs flex items-center gap-1 text-blue-600 hover:text-blue-800 cursor-pointer"
              >
                <Eye className="w-4 h-4" /> View
              </button>
            </div>
          </div>
        );
      }

      if (row.projectName && !row.projectId) {
        return (
          <div className="flex flex-col gap-1 justify-center">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="inline-block w-fit text-yellow-700 border-yellow-200 bg-yellow-50 px-2 py-0.5 rounded-md text-xs font-medium">
                    UnLinked Project
                  </span>
                </TooltipTrigger>

                <div className='flex items-center gap-2'>
                  <span className="font-medium text-gray-900 text-sm">
                    {row.projectName}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(
                        `/projects/add?projectName=${encodeURIComponent(row.projectName)}`
                      );
                    }}
                    className="mt-1 text-xs flex items-center gap-1 text-blue-600 hover:text-blue-800 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Create
                  </button>

                </div>
                <TooltipContent className="text-xs">
                  This property was created using the project name:
                  <span className="font-semibold text-gray-800"> "{row?.projectName}" </span>.<br />
                  However, there is no actual project record linked yet.
                  You can create the project Now.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div >
        );
      }

      return (
        <span className="inline-block text-gray-600 bg-gray-100 px-2 py-1 rounded-md text-xs font-medium">
          No Project
        </span>
      );
    },
  };

  const columns: DataTableColumn<UnifiedProperty>[] = [
    {
      key: 'srNo',
      header: 'S.No.',
      className: 'text-center text-gray-600 w-12',
      render: (_value, _row, index) => index + 1,
    },
    {
      key: 'images',
      header: 'Image',
      render: (value: string[], row) => (
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 text-purple-600 text-sm font-medium">
          {value && value.length > 0 ? (
            <Image
              src={value[0] ? appendS3Base(value[0]) : ''}
              alt="Property"
              width={48}
              height={48}
              className="h-12 w-12 rounded-lg object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                target.nextElementSibling!.textContent = 'IMG';
              }}
            />
          ) : (
            'IMG'
          )}
        </div>
      ),
      className: 'w-16'
    },
    {
      key: 'propertyTitle',
      header: 'Property Title',
      render: (_, row) => {
        return (
          <div className="max-w-xs">
            <div className="font-medium text-gray-900 truncate">
              {row?.propertyTitle || 'Untitled Property'}
            </div>
            <div title={row?.description} className="text-sm text-gray-500 truncate">
              {row.description?.substring(0, 50)}...
            </div>
          </div>
        )
      }
    },
    {
      key: 'propertyType',
      header: 'Type',
      render: (value: PropertyCategory, row) => (
        <Badge variant="outline" className="capitalize">
          {value}
        </Badge>
      )
    },
    ...(showProjectColumn ? [projectColumn] : []),
    {
      key: 'locality.name',
      header: 'Locality',
      render: (value: string, row) => (
        <div className="text-gray-600">
          <div>{value}</div>
          <div className="text-sm text-gray-400">{row.locality?.name}</div>
        </div>
      )
    },
    {
      key: 'expectedPrice',
      header: 'Price',
      render: (value: string, row) => (
        <div className="font-medium text-gray-900">
          {row.listingType === ListingType.SALE ? `₹${(Number(value) / 100000).toFixed(1)}L` : `${row.monthlyRent} / month`}
        </div>
      )
    },
    {
      key: 'area',
      header: 'Area',
      render: (value: number, row) => {
        // Handle different area fields based on property type
        const area = row.propertyType === PropertyCategory.RESIDENTIAL
          ? (row as ResidentialProperty).carpetArea
          : row.propertyType === PropertyCategory.COMMERCIAL
            ? (row as CommercialProperty).carpetArea
            : (row as LandProperty).area

        const unit = row.propertyType === PropertyCategory.LAND
          ? (row as LandProperty).areaUnit
          : 'sq.ft'

        return area ? `${area} ${unit}` : 'N/A'
      }
    },
    {
      key: 'postedBy',
      header: 'Posted By',
      render: (value: string, row) => (
        <div className="text-gray-600 capitalize">
          {value || 'Owner'}
        </div>
      )
    },
    {
      key: 'createdAt',
      header: 'Posted Date',
      render: (value: string) => (
        <div className="text-gray-600">
          {new Date(value).toLocaleDateString()}
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      headerClassName: 'text-center',
      render: (_, row) => {
        const title = row.propertyType === PropertyCategory.RESIDENTIAL
          ? (row as ResidentialProperty).propertyTitle
          : row.propertyType === PropertyCategory.COMMERCIAL
            ? (row as CommercialProperty).address
            : (row as LandProperty).propertyTitle

        return (
          <div className="flex justify-center items-center gap-1">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-blue-600 hover:bg-blue-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePreView(row.id);
                    }}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>View</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-blue-600 hover:bg-blue-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(row.id);
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Edit</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-red-600 hover:bg-red-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      openDeleteDialog(row.id, title || 'Untitled Property');
                    }}
                    disabled={isDeleting}
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Delete</TooltipContent>
              </Tooltip>

            </TooltipProvider>
          </div>
        )
      },
    }
  ]
  console.log('unifiedProperties', unifiedProperties)
  return (
    <div className="rounded-lg p-8 border border-gray-200 bg-white shadow-sm">
      <div className="flex justify-end mb-6">
        <Link href="/properties/add">
          <Button variant="default"><Plus />Add Property</Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="border-b border-gray-200 pb-6 mb-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search by property title, locality, or description"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-3">
            <div className="flex items-center gap-1 border rounded-md p-1">
              <Button
                variant={viewType === 'table' ? 'default' : 'ghost'}
                size="icon"
                onClick={() => setViewType('table')}
              >
                <LayoutList className="w-4 h-4" />
              </Button>
              <Button
                variant={viewType === 'grid' ? 'default' : 'ghost'}
                size="icon"
                onClick={() => setViewType('grid')}
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
            </div>

            <Select value={propertyType} onValueChange={(value: PropertyCategory) => setPropertyType(value)}>
              <SelectTrigger className="w-48 cursor-pointer">
                <SelectValue placeholder="Property Type" />
              </SelectTrigger>
              <SelectContent>
                {getEnumEntries(PropertyCategory).map(({ value, label }) => (
                  <SelectItem className='cursor-pointer' key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Error handling */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">Error loading properties. Please try again.</p>
        </div>
      )}

      {viewType === 'table' ? (
        < DataTable
          data={unifiedProperties}
          columns={columns}
          loading={isLoading}
          onRowClick={(row: any) => handleView(row.id)}
          emptyMessage={
            debouncedSearch
              ? `No ${propertyType.toLowerCase()} properties found matching "${debouncedSearch}"`
              : `No ${propertyType.toLowerCase()} properties found`
          }
          pagination={{
            state: pagination,
            actions,
            showInfo: true,
            showPageSizeSelector: true,
            pageSizeOptions: [5, 10, 20, 50]
          }}
        />
      ) : (
        <>
          {unifiedProperties && unifiedProperties.length > 0 ? (
            <div className="grid grid-cols-1  gap-6 py-6">
              {unifiedProperties.map((p) => (
                <PropertyCard
                  key={p.id}
                  properties={p}
                  onView={() => handleView(p.id)}
                  onPreview={() => handlePreView(p.id)}
                  onEdit={() => handleEdit(p.id)}
                  onDelete={() => openDeleteDialog(p.id, p.propertyType === PropertyCategory.RESIDENTIAL
                    ? (p as ResidentialProperty).propertyTitle
                    : p.propertyType === PropertyCategory.COMMERCIAL
                      ? (p as CommercialProperty).address
                      : (p as LandProperty).propertyTitle)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-10">
              <div className="flex items-center justify-center h-16 w-16 rounded-full bg-muted/40 mb-3">
                <Inbox className="h-8 w-8" />
              </div>
              <p className="text-sm font-medium">
                No property found matching your criteria
              </p>
            </div>
          )}
        </>

      )}

      <DeleteDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog(prev => ({ ...prev, open }))}
        itemName={deleteDialog.name}
        loading={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
