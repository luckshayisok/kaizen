export function Logo({ className = "", showText = true }: { className?: string; showText?: boolean }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg width="48" height="48" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="46" fill="#EF9F27" />
        <text
          x="50"
          y="66"
          textAnchor="middle"
          fontSize="46"
          fontWeight="500"
          fill="#412402"
        >
          改
        </text>
      </svg>
      {showText && (
        <span
          className="text-2xl font-extrabold tracking-tight"
          style={{
            fontFamily: "manrope, sans-serif",
            color: "#ffffff",
            WebkitTextStroke: "3.5px #EF9F27",
            paintOrder: "stroke fill",
          }}
        >
          K A I Z E N
        </span>
      )}
    </div>
  );
}