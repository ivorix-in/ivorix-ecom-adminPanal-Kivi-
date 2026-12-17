import { Icon } from './icon';

/** Dashed button that opens the file picker. */
export function UploadBox({
  title,
  hint,
  accept,
  multiple = true,
  onFiles,
}: {
  title: string;
  hint: string;
  accept: string;
  /** Allow picking several files at once. Turn off for a single picture such as a logo. */
  multiple?: boolean;
  onFiles: (files: File[]) => void;
}) {
  return (
    <label className="flex min-h-[92px] cursor-pointer items-center justify-center gap-3.5 rounded-[18px] border-[1.5px] border-dashed border-primary/45 bg-accent/40 p-3.5 focus-within:ring-4 focus-within:ring-accent hover:bg-accent/70">
      <input
        type="file"
        multiple={multiple}
        accept={accept}
        className="sr-only"
        onChange={(event) => {
          onFiles(Array.from(event.target.files ?? []));
          // Lets the same file be picked again after a failed upload.
          event.target.value = '';
        }}
      />
      <span className="grid size-[42px] flex-none place-items-center rounded-[13px] bg-accent text-accent-foreground">
        <Icon name="upload" />
      </span>
      <span>
        <strong className="block font-semibold">{title}</strong>
        <span className="text-[13px] text-muted-foreground">{hint}</span>
      </span>
    </label>
  );
}
