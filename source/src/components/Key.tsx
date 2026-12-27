export function Key({ className, children }: { className: string; children: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`h-4 rounded-sm ${className.includes('border') ? '' : 'w-4'} ${className}`} aria-hidden />
      {children}
    </span>
  )
}
