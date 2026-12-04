interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className }: BrandMarkProps) {
  return <img className={className} src="/qalamap-logo-v2.svg" alt="" aria-hidden="true" draggable="false" />;
}
