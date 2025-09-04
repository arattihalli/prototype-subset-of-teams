export default function Loading() {
  return (
    <div className="flex h-screen w-full bg-[#F4F5F7] text-slate-800">
      <div className="flex w-64 flex-col border-r border-slate-200 bg-[#F4F5F7]">
        <div className="h-16 border-b border-slate-200" />
        <div className="flex-1 p-4">
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-8 bg-slate-200 rounded animate-pulse" />
            ))}
          </div>
        </div>
      </div>
      <div className="flex-1">
        <div className="h-16 border-b border-slate-200 bg-white" />
        <div className="p-6">
          <div className="space-y-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-4">
                <div className="h-6 bg-slate-200 rounded w-48 animate-pulse" />
                <div className="grid grid-cols-4 gap-4">
                  {Array.from({ length: 4 }).map((_, j) => (
                    <div key={j} className="h-32 bg-slate-200 rounded animate-pulse" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
