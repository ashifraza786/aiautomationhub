import { useState } from "react";

interface ServiceImageProps {
  src: string;
  alt?: string;
  size?: number;
  className?: string;
}

export default function ServiceImage({
  src,
  alt = "",
  size = 32,
  className = "",
}: ServiceImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (failedSrc === src) {
    return (
      <span
        aria-hidden="true"
        style={{ width: size, height: size }}
        className="inline-block shrink-0"
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => {
        setFailedSrc(src);
        console.warn("Missing service image:", src);
      }}
      className={`shrink-0 object-contain ${className}`}
    />
  );
}
