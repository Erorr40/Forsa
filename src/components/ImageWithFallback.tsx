import { useState, type ImgHTMLAttributes } from "react";
import { ImageOff } from "lucide-react";

const POSTER_PATHS = new Set([
  "/images/elsewedy-iats.jpg",
  "/images/mobica-iats.jpg",
  "/images/eva-iats.jpg",
  "/images/tedx.jpg",
  "/images/explorex.jpg",
  "/images/fanni-mobtaker.jpg",
  "/images/isef.jpg",
  "/images/egyptian-food-bank.jpg",
  "/images/open-doors.jpg",
  "/images/canada-idp.jpg",
]);

export function isPosterAsset(src?: string): boolean {
  return Boolean(src && POSTER_PATHS.has(src));
}

interface ImageWithFallbackProps extends ImgHTMLAttributes<HTMLImageElement> {
  fallbackLabel?: string;
  posterPaddingClass?: string;
}

export default function ImageWithFallback({
  src,
  alt,
  className = "",
  fallbackLabel,
  posterPaddingClass = "p-3",
  ...rest
}: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt ?? fallbackLabel ?? "Image placeholder"}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1C1C26] via-[#15151C] to-[#26141A] text-content-muted ${className}`}
      >
        <ImageOff className="h-6 w-6 opacity-50" />
        {fallbackLabel && (
          <span className="mt-1.5 text-[11px] font-medium px-3 text-center line-clamp-1 opacity-70">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  if (isPosterAsset(src)) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#121218]">
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover blur-2xl opacity-95"
        />
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className={`relative z-10 h-full w-full object-contain ${posterPaddingClass}`}
          {...rest}
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
      {...rest}
    />
  );
}
