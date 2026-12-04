interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className }: BrandMarkProps) {
  return <img className={className} src="/qalamap-mark.svg" alt="" aria-hidden="true" draggable="false" />;
}
