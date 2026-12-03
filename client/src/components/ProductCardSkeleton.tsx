/** Animated placeholder card matching ProductCard dimensions during loading. */
export default function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-[#e4ebe1] bg-white shadow-sm">
      <div className="h-52 animate-pulse bg-[#e8efe5]" />
      <div className="flex flex-1 flex-col p-5">
        <div className="h-5 w-20 animate-pulse rounded-full bg-[#edf3ea]" />
        <div className="mt-3 h-6 w-3/4 animate-pulse rounded-md bg-[#e8efe5]" />
        <div className="mt-2 h-4 w-full animate-pulse rounded-md bg-[#f1f5ef]" />
        <div className="mt-1.5 h-4 w-2/3 animate-pulse rounded-md bg-[#f1f5ef]" />
        <div className="mt-4 h-11 w-full animate-pulse rounded-xl bg-[#f3f7f1]" />
        <div className="mt-4 flex items-center justify-between border-t border-[#edf2ea] pt-4">
          <div className="space-y-1.5">
            <div className="h-6 w-24 animate-pulse rounded-md bg-[#e8efe5]" />
            <div className="h-3 w-12 animate-pulse rounded-md bg-[#f1f5ef]" />
          </div>
          <div className="h-9 w-28 animate-pulse rounded-lg bg-[#e8efe5]" />
        </div>
      </div>
    </div>
  );
}
