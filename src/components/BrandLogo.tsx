interface BrandLogoProps {
  compact?: boolean;
}

export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <img
      src="/assets/aistudio/Smart_Gadget_BD_Logo_582b3caa.png"
      alt="Smart Gadget BD — Smarter Choice, Better Life"
      className={`w-auto object-contain select-none mix-blend-multiply ${
        compact ? 'h-9' : 'h-12'
      }`}
    />
  );
}
