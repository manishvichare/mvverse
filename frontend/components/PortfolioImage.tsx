import Image, { type ImageProps } from "next/image";
import { resolvePortfolioImage } from "@/lib/portfolio-image";

export default function PortfolioImage({ src, ...props }: ImageProps) {
  if (typeof src !== "string") return <Image src={src} {...props} />;
  const image = resolvePortfolioImage(src);
  return <Image src={image.src} {...props} unoptimized={image.direct || props.unoptimized} />;
}
