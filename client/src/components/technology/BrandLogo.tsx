import { useState } from "react";
import type { TechnologyBrand } from "@/data/technologyData";

interface BrandLogoProps {
  brand: TechnologyBrand;
  size?: number;
  className?: string;
}

export default function BrandLogo({
  brand,
  size = 36,
  className = "",
}: BrandLogoProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);

  const failed = failedSource === brand.logo;

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center ${className}`}
      style={{
        width: size,
        height: size,
      }}
    >
      {!failed ? (
        <img
          src={brand.logo}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setFailedSource(brand.logo)}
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
