'use client'

import { CityFilterSelector } from '@/components/common/CityFilterSelector'
import { DeleteDialog } from '@/components/common/DeleteDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DataTable, DataTableColumn } from '@/components/ui/data-table'
import { Input } from '@/components/ui/input'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Builder } from '@/entities/builder.entity'
import { usePagination } from '@/hooks/usePagination'
import { appendS3Base } from '@/lib/helpers/appendS3Base'
import { useDeleteBuilderMutation, useGetAllBuildersQuery } from '@/rtk/services/builderService'
import { Edit, Plus, Search, Trash } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

const page = () => {
  return <BuilderListingPage />
}

export default page

function BuilderListingPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCityId, setSelectedCityId] = useState<string>('')
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    id: "",
    name: "",
  })

  const router = useRouter()

  // Delete builder mutation
  const [deleteBuilder, { isLoading: isDeleting }] = useDeleteBuilderMutation()

  // Server-side pagination using usePagination hook
  const { pagination, actions } = usePagination(0, {
    pageSize: 10,
    initialPage: 1,
  })


  // Fetch builders from API with pagination, search, and filters
  const { data: buildersData, isLoading, error } = useGetAllBuildersQuery({
    page: pagination.currentPage,
    limit: pagination.pageSize,
    search: searchTerm || undefined,
    cityId: selectedCityId || undefined,
  },)

  // Update total items when data changes
  const builders = buildersData?.builders || []

  useEffect(() => {
    if (buildersData?.total !== undefined) {
      actions.setTotalItems(buildersData.total)
    }
  }, [buildersData?.total, actions])
  // No need for client-side filtering since we're using server-side filtering
  const filteredBuilders = builders

  // Handler functions for actions
  const handleView = (builderId: string) => {
    router.push(`/builders/${builderId}`)
  }

  const handleEdit = (builderId: string) => {
    router.push(`/builders/${builderId}/edit`)
  }

  const openDeleteDialog = (id: string, name: string) => {
    setDeleteDialog({ open: true, id, name })
  }

  const handleDelete = async () => {
    try {
      await deleteBuilder(deleteDialog.id).unwrap()
      toast.success("Builder deleted successfully")
    } catch (error: any) {
      toast.error(error?.data?.error || "Failed to delete builder")
    } finally {
      setDeleteDialog({ open: false, id: "", name: "" })
    }
  }

  const columns: DataTableColumn<Builder>[] = [
    {
      key: 'srNo',
      header: 'S.No.',
      className: 'text-center text-gray-600 w-12',
      render: (_value, _row, index) => index + 1,
    },
    {
      key: 'logo',
      header: 'Logo',
      render: (value) => (
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
          {value ? (
            <Image
              src={appendS3Base(value)}
              alt="Logo"
              width={32}
              height={32}
              className="rounded object-cover"
              sizes="32px"
            />
          ) : (
            <span className="text-xs font-medium">
              {builders.find(b => b.logo === value)?.builderName?.charAt(0) || 'B'}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'builderName',
      header: 'Builder Name',
      className: 'text-gray-900',
    },
    {
      key: 'brandName',
      header: 'Brand Name',
      className: 'text-gray-600',
    },
    {
      key: 'contactPersonEmail',
      header: 'Contact Person Email',
      className: 'text-gray-600',
    },
    {
      key: 'city',
      header: 'City / State',
      render: (_, row) => (
        <span className="text-gray-600">
          {row.city.name}, {row.state.name}
        </span>
      ),
    },
    {
      key: 'yearEstablished',
      header: 'Year Est.',
      className: 'text-gray-600',
    },
    {
      key: 'completed',
      header: 'Total Projects',
      render: (_, row) => (
        <div className="flex gap-2">
          <span className="rounded bg-green-100 px-2 py-1 text-green-700">
            {row.completed || 0} C
          </span>
          <span className="rounded bg-blue-100 px-2 py-1 text-blue-700">
            {row.ongoing || 0} O
          </span>
          <span className="rounded bg-orange-100 px-2 py-1 text-orange-700">
            {row.upcoming || 0} U
          </span>
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Status',
      render: () => (
        <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
          Active
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      headerClassName: "text-center",
      render: (_, row) => (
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
                    openDeleteDialog(row.id, row.builderName);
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
    }

  ]

  if (error) {
    return (
      <div className="p-8 rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="text-center text-red-600">
          Error loading builders. Please try again.
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 rounded-lg border border-gray-200 bg-white shadow-sm">
      <div className="flex justify-end items-center">
        <Link href="/builders/add">
          <Button variant="default"><Plus />Add Builder</Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="border-b border-gray-200 p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search by Builder Name, Brand Name, or Contact Person Email"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="relative flex-1 max-w-md">
            <CityFilterSelector
              value={selectedCityId}
              onChange={setSelectedCityId}
              placeholder="Search cities..."
            />
          </div>
        </div>
      </div>

      {/* Data Table with Server-side Pagination */}
      <DataTable
        data={filteredBuilders}
        columns={columns}
        loading={isLoading}
        onRowClick={(row: any) => handleView(row.id)}
        pagination={{
          state: pagination,
          actions: actions,
          showInfo: true,
          showPageSizeSelector: true,
          pageSizeOptions: [5, 10, 20, 50],
        }}
        emptyMessage="No builders found matching your criteria"
      />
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
