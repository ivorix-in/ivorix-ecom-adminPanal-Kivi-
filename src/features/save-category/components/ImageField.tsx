import { useState } from 'react';
import { CategoryImage } from '@/entities/category';
import { ApiError } from '@/shared/api';
import { Button, Spinner, UploadBox } from '@/shared/core-components';
import { useUploadCategoryImage } from '../hooks/useSaveCategory';

export interface UploadedImage {
  key: string;
  url: string;
}

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ['image/png', 'image/jpeg', 'image/webp'];

function problemWith(file: File): string | null {
  if (!TYPES.includes(file.type)) return 'Use a PNG, JPEG or WebP image.';
  if (file.size > MAX_BYTES) return 'The image is larger than 2 MB.';
  return null;
}

function uploadMessage(failure: Error): string {
  if (!(failure instanceof ApiError)) return 'The upload failed. Try again.';
  if (failure.status === 413) return 'The image is larger than 2 MB.';
  if (failure.code === 'VALIDATION_ERROR') return failure.details[0]?.message ?? failure.message;
  // The backend words this one for people ("Image storage is not available right now...").
  if (failure.code === 'SERVICE_UNAVAILABLE') return failure.message;
  return 'The upload failed. Try again.';
}

/** Picks and uploads the label image straight away, then shows it with a way to remove it. */
export function ImageField({
  categoryName,
  value,
  error,
  onChange,
}: {
  categoryName: string;
  value: UploadedImage | null;
  /** A problem reported by the API for the saved image. */
  error?: string | undefined;
  onChange: (image: UploadedImage | null) => void;
}) {
  const upload = useUploadCategoryImage();
  const [localError, setLocalError] = useState<string | null>(null);

  const pick = ([file]: File[]) => {
    if (!file) return;
    const problem = problemWith(file);
    setLocalError(problem);
    if (problem) return;
    upload.mutate(file, {
      onSuccess: (image) => {
        onChange({ key: image.key, url: image.url });
      },
      onError: (failure) => {
        setLocalError(uploadMessage(failure));
      },
    });
  };

  const message = localError ?? error;

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">Label image</span>
      {value ? (
        <div className="flex items-center gap-4 rounded-2xl bg-muted p-3">
          <CategoryImage
            category={{ name: categoryName || 'Category', image: value }}
            className="size-20"
          />
          <div className="flex flex-1 flex-wrap gap-2">
            <Button
              type="button"
              variant="surface"
              size="pill-sm"
              onClick={() => {
                onChange(null);
              }}
            >
              Remove image
            </Button>
          </div>
        </div>
      ) : upload.isPending ? (
        <div
          role="status"
          className="flex min-h-[92px] items-center justify-center gap-3 rounded-[18px] border border-dashed bg-muted"
        >
          <Spinner className="size-5 text-primary" />
          <span>Uploading image</span>
        </div>
      ) : (
        <UploadBox
          title="Upload a label image"
          hint="PNG, JPEG or WebP, up to 2 MB"
          accept="image/png,image/jpeg,image/webp"
          multiple={false}
          onFiles={pick}
        />
      )}
      {message && (
        <span role="alert" className="text-[13px] text-(--danger-text)">
          {message}
        </span>
      )}
    </div>
  );
}
