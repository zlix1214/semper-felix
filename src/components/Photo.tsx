/** SVG filter that maps luminance to ink → acid green. Rendered once in the root layout. */
export function DuotoneFilter() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <filter id="duotone-acid" colorInterpolationFilters="sRGB">
        <feColorMatrix
          type="matrix"
          values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0"
        />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.043 0.776" />
          <feFuncG type="table" tableValues="0.043 1" />
          <feFuncB type="table" tableValues="0.043 0.239" />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}

export function Photo({
  src,
  alt,
  className = "",
}: {
  src: string | null;
  alt: string;
  className?: string;
}) {
  return (
    <div className={`photo ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} />
      ) : (
        <div className="flex h-full w-full items-center justify-center font-mono text-xs text-mute">
          photo
        </div>
      )}
    </div>
  );
}
