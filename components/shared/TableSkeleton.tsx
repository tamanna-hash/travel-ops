export function TableSkeleton({ rows = 5, cols = 6 }: { rows?: number; cols?: number }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-4 px-4 py-3 border-b border-gray-200 bg-gray-50">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-3 bg-gray-200 rounded animate-pulse flex-1" />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 px-4 py-4 border-b border-gray-100 last:border-0"
        >
          <div className="w-4 h-4 bg-gray-200 rounded animate-pulse flex-shrink-0" />
          {Array.from({ length: cols - 1 }).map((_, j) => (
            <div
              key={j}
              className="h-3 bg-gray-200 rounded animate-pulse"
              style={{ flex: j === 0 ? "0 0 80px" : 1 }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
