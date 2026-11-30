export default function AdminLoading() {
  return (
    <div className="grid gap-6 animate-pulse" aria-busy="true" aria-label="Loading dashboard data">
      {/* Header skeleton */}
      <header className="border-b border-[#E5E8DD] pb-3">
        <div className="h-8 w-56 rounded-md bg-[#E5E8DD]" />
        <div className="mt-2 h-4 w-72 rounded bg-[#EBECE3]" />
      </header>

      {/* 5 Stats Cards Skeleton */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="rounded-xl border border-[#E5E8DD] bg-white p-4 shadow-2xs">
            <div className="flex justify-between items-center mb-2">
              <div className="h-3 w-12 rounded bg-[#EBECE3]" />
              <div className="h-2 w-2 rounded-full bg-[#E5E8DD]" />
            </div>
            <div className="h-7 w-16 rounded bg-[#E5E8DD]" />
            <div className="mt-2 h-3 w-24 rounded bg-[#EBECE3]" />
          </div>
        ))}
      </div>

      {/* Two Progress Charts Skeleton */}
      <div className="grid gap-5 lg:grid-cols-2">
        {[1, 2].map((i) => (
          <section key={i} className="rounded-xl border border-[#E5E8DD] bg-white p-5 shadow-2xs">
            <div className="mb-4 h-4 w-44 rounded bg-[#E5E8DD]" />
            <div className="space-y-3">
              {[1, 2, 3, 4].map((j) => (
                <div key={j} className="grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-3">
                  <div className="h-3.5 w-20 rounded bg-[#EBECE3]" />
                  <div className="h-2.5 w-full rounded-full bg-[#EBECE3]" />
                  <div className="h-3.5 w-6 rounded bg-[#EBECE3] justify-self-end" />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Tables Skeleton */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        <section className="lg:col-span-7 rounded-xl border border-[#E5E8DD] bg-white p-5 shadow-2xs">
          <div className="mb-4 h-4 w-32 rounded bg-[#E5E8DD]" />
          <div className="space-y-2.5">
            <div className="h-4 w-full rounded bg-[#EBECE3]" />
            <div className="h-4 w-full rounded bg-[#EBECE3]" />
            <div className="h-4 w-full rounded bg-[#EBECE3]" />
          </div>
        </section>
        <section className="lg:col-span-5 rounded-xl border border-[#E5E8DD] bg-white p-5 shadow-2xs">
          <div className="mb-4 h-4 w-36 rounded bg-[#E5E8DD]" />
          <div className="space-y-2.5">
            <div className="h-4 w-full rounded bg-[#EBECE3]" />
            <div className="h-4 w-full rounded bg-[#EBECE3]" />
            <div className="h-4 w-full rounded bg-[#EBECE3]" />
          </div>
        </section>
      </div>
    </div>
  );
}
