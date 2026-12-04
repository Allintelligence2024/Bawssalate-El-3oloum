// src/components/masari/ExplorerMascotSvg.tsx
// المستكشف الأخضر الوفيّ — الصورة الشفافة عالية الدقة (دون خلفية) موحّدة عبر المسار والمنهجية.

interface Props {
  className?: string;
}

export default function ExplorerMascotSvg({ className = 'w-full h-auto drop-shadow-md' }: Props) {
  return (
    <img
      src="/mascotte.webp"
      alt=""
      aria-hidden="true"
      decoding="async"
      draggable={false}
      className={`object-contain select-none ${className}`}
    />
  );
}
