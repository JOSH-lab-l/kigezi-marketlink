import { BusinessCardSkeleton, Skeleton } from '@/components/ui/Skeleton';

export default function BusinessesLoading() {
  return (
    <div>
      <div className="bg-forest-deep">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <Skeleton className="h-3.5 w-36 opacity-25" />
          <Skeleton className="mt-4 h-12 w-96 max-w-full opacity-25" />
          <Skeleton className="mt-4 h-5 w-[32rem] max-w-full opacity-20" />
        </div>
      </div>
      <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        <Skeleton className="h-32 w-full" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <BusinessCardSkeleton key={idx} />
          ))}
        </div>
      </div>
    </div>
  );
}
