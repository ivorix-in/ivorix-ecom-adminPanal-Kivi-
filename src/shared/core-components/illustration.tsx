import { useId, useState } from 'react';

/** Soft gradient behind every product picture. */
// The single definite grid track keeps a photo from stretching its frame.
export const artBackdrop =
  'grid-cols-1 grid-rows-1 overflow-hidden bg-linear-to-b from-[#eff0f3] to-[#dcdfe5] dark:from-[#2a2e42] dark:to-[#212436]';

export interface Art {
  body: string;
  trim: string;
  detail: string;
  color: string;
  /** Photo URL, e.g. "/products/LS-101.jpg". The drawing is used when it is missing or broken. */
  image?: string;
}

/** Product photo, or a layered flat drawing that stands in for it. */
export function Illustration({ art, size }: { art: Art; size: number }) {
  const shade = useId();
  const [failedImage, setFailedImage] = useState<string>();

  if (art.image && art.image !== failedImage) {
    return (
      <img
        src={art.image}
        alt=""
        loading="lazy"
        onError={() => {
          setFailedImage(art.image);
        }}
        // Fills the frame it sits in; `size` only applies to the drawing.
        className="size-full rounded-[inherit] object-cover"
      />
    );
  }
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className="flex-none drop-shadow-md"
    >
      <defs>
        <linearGradient id={shade} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".42" />
          <stop offset=".5" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#1b1208" stopOpacity=".26" />
        </linearGradient>
      </defs>
      <path d={art.body} fill={art.color} />
      <path d={art.trim} fill={art.color} />
      <path d={art.trim} fill="#1b1208" fillOpacity=".16" />
      <path d={art.body} fill={`url(#${shade})`} />
      <path
        d={art.detail}
        fill="none"
        stroke="#1b1208"
        strokeOpacity=".3"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Rounded tile that frames an illustration in tables and lists. */
export function ArtTile({ art }: { art: Art }) {
  return (
    <span className={`grid size-[46px] flex-none place-items-center rounded-xl ${artBackdrop}`}>
      <Illustration art={art} size={36} />
    </span>
  );
}
