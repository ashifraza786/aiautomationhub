import { useState } from "react";
import type { TechnologyBrand } from "@/data/technologyData";

interface BrandLogoProps {
  brand: TechnologyBrand;
  size?: number;
  className?: string;
  loading?: "eager" | "lazy";
}

export default function BrandLogo({
  brand,
  size = 36,
  className = "",
  loading = "lazy",
}: BrandLogoProps) {
  const [failedSources, setFailedSources] = useState<string[]>([]);

  const failed = !brand.logo || failedSources.includes(brand.logo);

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center ${className}`}
      style={{
        width: size,
        height: size,
        flexShrink: 0,
      }}
    >
      {!failed ? (
        <img
          src={brand.logo}
          alt=""
          width={size}
          height={size}
          loading={loading}
          decoding="async"
          draggable={false}
          onError={() => {
            setFailedSources((previous) =>
              previous.includes(brand.logo)
                ? previous
                : [...previous, brand.logo],
            );

            if (import.meta.env.DEV) {
              console.warn(
                `[BrandLogo] SVG unavailable: ${brand.name}`,
                brand.logo,
              );
            }
          }}
          style={{
            display: "block",
            width: "100%",
            height: "100%",
            objectFit: "contain",
          }}
        />
      ) : (
        <span
          className="font-semibold"
          style={{
            fontSize: size * 0.38,
            color: "currentColor",
          }}
        >
          {brand.name.slice(0, 2).toUpperCase()}
        </span>
      )}
    </span>
  );
}
