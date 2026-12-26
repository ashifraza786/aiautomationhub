import { useState } from "react";
import { ImageOff } from "lucide-react";

interface OptimizedImageProps {
  src?: string;
  alt: string;
  className?: string;
  priority?: boolean;
  width?: number;
  height?: number;
}

export default function OptimizedImage({
  src,
  alt,
  className = "",
  priority = false,
  width,
  height,
}: OptimizedImageProps) {
  const [failedSrc, setFailedSrc] = useState<string>();

  if (!src || failedSrc === src) {
    return (
      <div
        role="img"
        aria-label={`${alt} — preview unavailable`}
        className={[
          "flex aspect-video w-full flex-col",
          "items-center justify-center gap-3",
          "bg-background text-muted-foreground",
          className,
        ].join(" ")}
      >
        <ImageOff className="h-8 w-8" aria-hidden="true" />

        <span className="text-xs font-medium">Preview unavailable</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}
