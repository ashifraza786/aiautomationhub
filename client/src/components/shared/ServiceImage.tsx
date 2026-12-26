import { useState, type CSSProperties } from "react";

interface ServiceImageProps {
  src: string;
  alt?: string;
  size?: number;
  className?: string;
  style?: CSSProperties;
  fallbackSrc?: string;
  loading?: "eager" | "lazy";
}

export default function ServiceImage({
  src,
  alt = "",
  size = 28,
  className = "",
  style,
  fallbackSrc,
  loading = "lazy",
}: ServiceImageProps) {
  const [failedAssets, setFailedAssets] = useState<string[]>([]);

  const activeSrc = [src, fallbackSrc].find(
    (asset): asset is string =>
      typeof asset === "string" &&
      asset.length > 0 &&
      !failedAssets.includes(asset),
  );

  if (!activeSrc) {
    return (
      <span
        aria-hidden="true"
        className={className}
        style={{
          display: "inline-block",
          width: size,
          height: size,
          flexShrink: 0,
          ...style,
        }}
      />
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      width={size}
      height={size}
      loading={loading}
      decoding="async"
      draggable={false}
      className={`inline-block shrink-0 object-contain ${className}`}
      style={{
        width: size,
        height: size,
        objectFit: "contain",
        flexShrink: 0,
        ...style,
      }}
      onError={() => {
        setFailedAssets((previous) => [...previous, activeSrc]);

        if (import.meta.env.DEV) {
          console.warn("SVG asset unavailable:", activeSrc);
        }
      }}
    />
  );
}
