import { Aperture } from 'lucide-react';

export function PageLoader({ label, className = '' }) {
  return (
    <div
      role="status"
      className={`flex min-h-64 flex-col items-center justify-center gap-4 px-4 py-8 text-center ${className}`}
    >
      <span
        aria-hidden="true"
        className="relative grid size-16 place-items-center rounded-full bg-[#f3ece1] text-[#ad3309] dark:bg-[#30241d] dark:text-[#ff986d]"
      >
        <span className="absolute inset-0 rounded-full border-2 border-current/20 border-t-current motion-safe:animate-spin" />
        <Aperture size={26} strokeWidth={1.7} />
      </span>
      <span className="text-sm font-medium text-[#60584f] dark:text-[#c5b8ab]">{label}</span>
    </div>
  );
}
