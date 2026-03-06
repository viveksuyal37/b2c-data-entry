'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useState } from 'react';

// You can replace this with your own Loader component
import { Loader2 } from 'lucide-react';
import Image from 'next/image';

interface ImageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageUrl: string;
  title?: string;
  alt?: string;
  maxWidth?: string;
  maxHeight?: string;
}

const ImageDialog = ({
  open,
  onOpenChange,
  imageUrl,
  title = 'Preview',
  alt = 'preview-image',
  maxWidth = '90vw',
  maxHeight = '90vh',
}: ImageDialogProps) => {
  const [loading, setLoading] = useState(true);

  if (!imageUrl) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={`sm:max-w-[${maxWidth}] sm:max-h-[${maxHeight}]`}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className="relative flex items-center justify-center">
          {loading && (
            <div className="absolute flex h-[600px] w-[800px] items-center justify-center">
              <Loader2 className="h-10 w-10 animate-spin text-gray-500" />
            </div>
          )}
          <Image
            width={800}
            height={600}
            src={imageUrl}
            className={`max-h-[${maxHeight}] max-w-[${maxWidth}] rounded-xl object-contain`}
            alt={alt}
            onLoadingComplete={() => setLoading(false)}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ImageDialog;
