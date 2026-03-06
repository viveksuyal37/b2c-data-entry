'use client'

import { formatCurrency, formatDate, getStatusBadgeClass } from '@/components/common/Additional'
import { CityFilterSelector } from '@/components/common/CityFilterSelector'
import { DeleteDialog } from '@/components/common/DeleteDialog'
import ProjectCard from '@/components/project-form/projectCard'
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
import { ProjectStatus, ProjectType } from '@/enums'
import { usePagination } from '@/hooks/usePagination'
import { appendS3Base } from '@/lib/helpers/appendS3Base'
import {
  ProjectInfo,
  useDeleteProjectMutation,
  useGetProjectsQuery
} from '@/rtk/services/projectService'
import { Edit, Eye, Inbox, LayoutGrid, LayoutList, Plus, Search, Trash } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'


const page = () => {
  return <ProjectListingPage />
}

export default page

function ProjectListingPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [viewType, setViewType] = useState<'table' | 'grid'>('table')
  const [selectedCityId, setSelectedCityId] = useState<string>('')
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    id: "",
    name: "",
  })

  const router = useRouter()


  // Delete project mutation
  const [deleteProject, { isLoading: isDeleting }] = useDeleteProjectMutation()

  // Server-side pagination using usePagination hook
  const { pagination, actions } = usePagination(0, {
    pageSize: 10,
    initialPage: 1,
  })

  // Fetch projects from API with pagination, search, and filters
  const { data: projectsData, isLoading, error } = useGetProjectsQuery({
    page: pagination.currentPage,
    limit: pagination.pageSize,
    search: searchTerm || undefined,
    projectType: typeFilter !== 'all' ? typeFilter : undefined,
    projectStatus: statusFilter !== 'all' ? statusFilter : undefined,
    cityId: selectedCityId || undefined,
  })

  // Update total items when data changes
  // const totalItems = projectsData?.total || 0
  const projects = projectsData?.projects || []


  // Update pagination total when data changes
  useEffect(() => {
    if (projectsData?.total !== undefined) {
      actions.setTotalItems(projectsData.total)
    }
  }, [projectsData?.total, actions])

  // Handler functions for actions
  const handleView = (projectId: string) => {
    router.push(`/projects/${projectId}`)
  }
  const handlePreView = (projectId: string) => {
    router.push(`/projects/view/${projectId}`)
  }

  const handleEdit = (projectId: string) => {
    router.push(`/projects/${projectId}/edit`)
  }

  const openDeleteDialog = (id: string, name: string) => {
    setDeleteDialog({ open: true, id, name })
  }


  const handleDelete = async () => {
    try {
      await deleteProject(deleteDialog.id).unwrap()
      toast.success('Project deleted successfully')
    } catch (error: any) {
      console.error('Error deleting project:', error)
      toast.error(error?.data?.error || 'Failed to delete project')
    } finally {
      setDeleteDialog({ open: false, id: "", name: "" })
    }
  }


  const columns: DataTableColumn<ProjectInfo>[] = [
    {
      key: 'srNo',
      header: 'S.No.',
      className: 'text-center text-gray-600 w-12',
      render: (_value, _row, index) => index + 1,
    },
    {
      key: 'coverImage',
      header: 'Image',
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
              {row.projectName.substring(0, 2).toUpperCase()}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'projectName',
      header: 'Project Name',
      className: 'text-gray-900',
    },
    {
      key: 'builder',
      header: 'Builder Name',
      render: (_, row) => (
        <span className="text-gray-600">{row.builder.builderName}</span>
      ),
    },
    {
      key: 'brand',
      header: 'Brand Name',
      render: (_, row) => (
        <span className="text-gray-600">{row.builder.brandName}</span>
      ),
    },
    {
      key: 'locality',
      header: 'Locality',
      render: (_, row) => (
        <span className="text-gray-600">{row?.locality?.name}</span>
      ),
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
      key: 'projectType',
      header: 'Type',
      render: (value) => (
        <span className="text-gray-600 capitalize">{value}</span>
      ),
    },
    {
      key: 'totalUnits',
      header: 'Total Units',
      className: 'text-gray-600',
    },
    {
      key: 'startingPrice',
      header: 'Starting Price',
      render: (value) => (
        <span className="text-gray-900">{formatCurrency(value)}</span>
      ),
    },
    {
      key: 'launchDate',
      header: 'Launch Date',
      render: (value) => (
        <span className="text-gray-600">{formatDate(value)}</span>
      ),
    },
    {
      key: 'projectStatus',
      header: 'Status',
      render: (value) => (
        <Badge className={getStatusBadgeClass(value)}>
          {value.replace('-', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-center',
      className: 'text-right',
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
                    openDeleteDialog(row.id, row.projectName);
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
      ),
    },
  ]

  if (error) {
    return (
      <div className="p-8 rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="text-center text-red-600">
          Error loading projects. Please try again.
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-lg border p-8 border-gray-200 bg-white shadow-sm">

      <div className="flex justify-end">
        <Link href="/projects/add">
          <Button variant="default"><Plus />Add Projects</Button>
        </Link>
      </div>

      <div className="border-b border-gray-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search by project name, builder name, locality, or city"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* RIGHT SIDE: FILTERS + VIEW TOGGLE */}
          <div className="flex gap-3 items-center">

            {/* VIEW SWITCH BUTTONS */}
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

            {/* FILTER DROPDOWNS */}
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-40 cursor-pointer">
                <SelectValue placeholder="Project Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem className='cursor-pointer' value="all">All Types</SelectItem>
                {
                  Object.values(ProjectType).map((type) => (
                    <SelectItem key={type} value={type} className='cursor-pointer'>
                      {type.charAt(0).toUpperCase() + type.slice(1).toLowerCase()}
                    </SelectItem>
                  ))
                }

              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40 cursor-pointer">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem className='cursor-pointer' value="all">All Status</SelectItem>
                {
                  Object.values(ProjectStatus).map((type) => (
                    <SelectItem key={type} value={type} className='cursor-pointer'>
                      {type.charAt(0).toUpperCase() + type.slice(1).toLowerCase()}
                    </SelectItem>
                  ))
                }
              </SelectContent>
            </Select>

            <CityFilterSelector
              value={selectedCityId}
              onChange={setSelectedCityId}
              placeholder="Search cities..."
            />
          </div>
        </div>
      </div>

      {viewType === 'table' ? (
        <DataTable
          data={projects}
          columns={columns}
          loading={isLoading}
          onRowClick={(row: any) => handleView(row.id)}
          pagination={{
            state: pagination,  // No need to override manually anymore
            actions: actions,
            showInfo: true,
            showPageSizeSelector: true,
            pageSizeOptions: [5, 10, 20, 50],
          }}
          emptyMessage="No projects found matching your criteria"
        />
      ) : (
        <>
          {projects && projects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6">
              {projects.map((p) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  onView={() => handleView(p.id)}
                  onPreview={() => handlePreView(p.id)}
                  onEdit={() => handleEdit(p.id)}
                  onDelete={() => openDeleteDialog(p.id, p.projectName)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-10">
              <div className="flex items-center justify-center h-16 w-16 rounded-full bg-muted/40 mb-3">
                <Inbox className="h-8 w-8" />
              </div>
              <p className="text-sm font-medium">
                No projects found matching your criteria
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
