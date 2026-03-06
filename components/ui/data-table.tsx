'use client'

import { Button } from '@/components/ui/button'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { PaginationActions, PaginationState } from '@/hooks/usePagination'
import { Inbox } from 'lucide-react'
import { ReactNode } from 'react'

export interface DataTableColumn<T> {
    key: keyof T | string
    header: string
    render?: (value: any, row: T, index: number) => ReactNode
    className?: string
    headerClassName?: string
}

export interface PaginationProps {
    state: PaginationState
    actions: PaginationActions
    showInfo?: boolean
    showPageSizeSelector?: boolean
    pageSizeOptions?: number[]
}

export interface DataTableProps<T> {
    data: T[]
    columns: DataTableColumn<T>[]
    pagination?: PaginationProps
    className?: string
    emptyMessage?: string
    loading?: boolean
    onRowClick?: (row: T) => void
}

export function DataTable<T extends Record<string, any>>({
    data,
    columns,
    pagination,
    className = '',
    emptyMessage = 'No data available',
    loading = false,
    onRowClick
}: DataTableProps<T>) {
    const displayData = data

    const renderCell = (column: DataTableColumn<T>, row: T, index: number) => {
        if (column.render) {
            return column.render(row[column.key as keyof T], row, index)
        }
        return row[column.key as keyof T]
    }

    const renderPaginationNumbers = () => {
        if (!pagination) return []

        const { currentPage, totalPages } = pagination.state
        const pages = []
        const maxVisiblePages = 5

        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2))
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1)

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1)
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(
                <Button
                    key={i}
                    variant="outline"
                    size="sm"
                    onClick={() => pagination.actions.goToPage(i)}
                    className={
                        i === currentPage
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : ''
                    }
                >
                    {i}
                </Button>
            )
        }

        return pages
    }

    if (loading) {
        return (
            <div className={`space-y-4 ${className}`}>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                {columns.map((column, index) => (
                                    <TableHead key={index} className={column.headerClassName}>
                                        {column.header}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {Array.from({ length: 5 }).map((_, index) => (
                                <TableRow key={index}>
                                    {columns.map((_, colIndex) => (
                                        <TableCell key={colIndex}>
                                            <div className="h-4 bg-gray-200 rounded animate-pulse" />
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </div>
        )
    }

    return (
        <div className={`space-y-4 ${className}`}>
            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            {columns.map((column, index) => (
                                <TableHead key={index} className={column.headerClassName}>
                                    {column.header}
                                </TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {displayData.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length}
                                    className="py-10"
                                >
                                    <div className="flex flex-col items-center justify-center text-center text-muted-foreground">
                                        <div className="flex items-center justify-center h-16 w-16 rounded-full bg-muted/40 mb-3">
                                            <Inbox className="h-8 w-8" />
                                        </div>

                                        <p className="text-sm font-medium">{emptyMessage}</p>
                                    </div>
                                </TableCell>
                            </TableRow>

                        ) : (
                            displayData.map((row, index) => (
                                <TableRow
                                    key={index}
                                    className={onRowClick ? "cursor-pointer hover:bg-gray-100" : ""}
                                    onClick={() => onRowClick?.(row)}
                                >
                                    {columns.map((column, colIndex) => (
                                        <TableCell
                                            key={colIndex}
                                            className={column.className}
                                            onClick={(e) => {
                                                const target = e.target as HTMLElement
                                                if (target.closest("button, a, svg")) {
                                                    e.stopPropagation()
                                                }
                                            }}
                                        >
                                            {renderCell(column, row, index)}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))

                        )}
                    </TableBody>
                </Table>
            </div>

            {pagination && (
                <div className="flex items-center justify-between border-t border-gray-200 pt-4">
                    {pagination.showInfo !== false && (
                        <div className="flex items-center gap-4">
                            <p className="text-gray-600">
                                Showing {pagination.state.startIndex + 1} to{' '}
                                {pagination.state.endIndex} of {pagination.state.totalItems} entries
                            </p>

                            {pagination.showPageSizeSelector && (
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-gray-600">Show:</span>
                                    <select
                                        value={pagination.state.pageSize}
                                        onChange={(e) => pagination.actions.setPageSize(Number(e.target.value))}
                                        className="border border-gray-300 rounded px-2 py-1 text-sm"
                                    >
                                        {(pagination.pageSizeOptions || [5, 10, 20, 50]).map((size) => (
                                            <option key={size} value={size}>
                                                {size}
                                            </option>
                                        ))}
                                    </select>
                                    <span className="text-sm text-gray-600">entries</span>
                                </div>
                            )}
                        </div>
                    )}

                    {pagination.state.totalPages > 1 && (
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={pagination.actions.previousPage}
                                disabled={!pagination.state.hasPreviousPage}
                            >
                                Previous
                            </Button>

                            {renderPaginationNumbers()}

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={pagination.actions.nextPage}
                                disabled={!pagination.state.hasNextPage}
                            >
                                Next
                            </Button>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
