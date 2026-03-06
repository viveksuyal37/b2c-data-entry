'use client'

import { getStatusBadgeClass } from '@/components/common/Additional'
import { CityFilterSelector } from '@/components/common/CityFilterSelector'
import { DeleteDialog } from '@/components/common/DeleteDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DataTable, DataTableColumn } from '@/components/ui/data-table'
import { Input } from '@/components/ui/input'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { usePagination } from '@/hooks/usePagination'
import { appendS3Base } from '@/lib/helpers/appendS3Base'
import { BrokerInfo, useDeleteBrokerMutation, useGetBrokersQuery } from '@/rtk/services/brokerService'
import { Edit, Plus, Search, Trash } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

const page = () => {
  return <BrokerListingPage />
}

export default page

function BrokerListingPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCityId, setSelectedCityId] = useState<string>('')
  const router = useRouter()
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    id: "",
    name: "",
  })

  // Delete broker mutation
  const [deleteBroker, { isLoading: isDeleting }] = useDeleteBrokerMutation()

  // Server-side pagination using usePagination hook
  const { pagination, actions } = usePagination(0, {
    pageSize: 10,
    initialPage: 1,
  })


  // Fetch brokers from API with pagination, search, and filters
  const { data: brokersData, isLoading, error } = useGetBrokersQuery({
    page: pagination.currentPage,
    limit: pagination.pageSize,
    search: searchTerm || undefined,
    cityId: selectedCityId || undefined,
  })

  const brokers = brokersData?.brokers || []

  // Update pagination total when data changes
  useEffect(() => {
    if (brokersData?.total !== undefined) {
      actions.setTotalItems(brokersData.total)
    }
  }, [brokersData?.total, actions])

  // No need for client-side filtering since we're using server-side filtering
  const filteredBrokers = brokers

  // Handler functions for actions
  const handleView = (brokerId: string) => {
    router.push(`/brokers/${brokerId}`)
  }

  const handleEdit = (brokerId: string) => {
    router.push(`/brokers/${brokerId}/edit`)
  }

  const openDeleteDialog = (id: string, name: string) => {
    setDeleteDialog({ open: true, id, name })
  }

  const handleDelete = async () => {
    try {
      await deleteBroker(deleteDialog.id).unwrap()
      toast.success('Broker deleted successfully')
    } catch (error: any) {
      console.error('Error deleting broker:', error)
      toast.error(error?.data?.error || 'Failed to delete broker')
    } finally {
      setDeleteDialog({ open: false, id: "", name: "" })
    }
  }


  const columns: DataTableColumn<BrokerInfo>[] = [
    {
      key: 'srNo',
      header: 'S.No.',
      className: 'text-center text-gray-600 w-12',
      render: (_value, _row, index) => index + 1,
    },
    {
      key: 'picture',
      header: 'Logo',
      render: (value, row) => (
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
              {row.agencyName?.charAt(0) || 'B'}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'agencyName',
      header: 'Agency Name',
      className: 'text-gray-900',
    },
    {
      key: 'contactPerson',
      header: 'Contact Person',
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
      key: 'emailId',
      header: 'Email Id',
      className: 'text-gray-600',
    },
    {
      key: 'contactPersonPhone',
      header: 'Contact Person Phone',
      className: 'text-gray-600',
    },
    {
      key: 'firmType',
      header: 'Firm Type',
      className: 'text-gray-600',
    },
    {
      key: 'status',
      header: 'Status',
      render: (value) => (
        <Badge className={getStatusBadgeClass(value)}>
          {value}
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
                    openDeleteDialog(row.id, row.agencyName);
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
          Error loading brokers. Please try again.
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-lg p-8 border border-gray-200 bg-white shadow-sm">
      <div className="flex justify-end">
        <Link href="/brokers/add">
          <Button><Plus />Add Broker</Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="border-b border-gray-200 p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search by agency name, contact person, or email id"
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
        data={filteredBrokers}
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
        emptyMessage="No brokers found matching your criteria"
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
