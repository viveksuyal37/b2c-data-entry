"use client"

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface DeleteDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    itemName: string
    onConfirm: () => void
    loading?: boolean
}

export function DeleteDialog({
    open,
    onOpenChange,
    itemName,
    onConfirm,
    loading,
}: DeleteDialogProps) {
    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete {itemName}?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the selected item.
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter className="flex flex-row justify-end gap-3">
                    <button
                        disabled={loading}
                        onClick={() => onOpenChange(false)}
                        className="
      cursor-pointer
      h-10 px-5
      rounded-md
      border border-input
      bg-gray-200
      text-sm
      font-medium
      hover:bg-accent hover:text-accent-foreground
      transition
      disabled:opacity-50 disabled:cursor-not-allowed
    "
                    >
                        Cancel
                    </button>

                    <button
                        disabled={loading}
                        onClick={onConfirm}
                        className="
      cursor-pointer
      h-10 px-5
      rounded-md
      text-sm
      font-medium
      bg-red-600 
      text-white
      hover:bg-red-700
      transition
      disabled:opacity-70 disabled:cursor-not-allowed
    "
                    >
                        {loading ? "Deleting…" : "Delete"}
                    </button>
                </AlertDialogFooter>

            </AlertDialogContent>
        </AlertDialog>
    )
}
