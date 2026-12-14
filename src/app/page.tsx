import Image from "next/image";
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex h-screen items-center justify-center overflow-hidden bg-background px-5">
      <section className="surface surface-hover flex h-[92vh] w-full max-w-4xl flex-col items-center justify-between rounded-[36px] p-8 md:p-12">
        {/* Top Blur Accent */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[36px]">
          <div className="absolute left-1/2 top-0 h-[280px] w-[280px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-[220px] w-[220px] rounded-full bg-[#FEDB71]/20 blur-3xl" />
        </div>

        {/* Logo */}
        <div className="relative z-10 flex w-full justify-center">
          <Image
            src="/assets/logo/logo1.png"
            alt="Kitchen Diaries"
            width={320}
            height={140}
            priority
            className="h-auto w-[220px] md:w-[300px]"
          />
        </div>

        {/* Center */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center text-center">
          <div className="mb-8 space-y-3">
            <h1 className="text-4xl font-bold tracking-[-0.06em] text-foreground md:text-5xl">
              Smart Restaurant POS
            </h1>

            <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground md:text-base">
              Fast billing, analytics, inventory and order management in one
              clean workspace.
            </p>
          </div>

          <Link prefetch={false}
            href="/login"
            className="btn-primary min-w-[220px]"
          >
            Enter Dashboard
          </Link>
        </div>

        {/* Bottom */}
        <div className="relative z-10 flex items-center gap-2 text-xs text-muted-foreground">
          <div className="h-2 w-2 rounded-full bg-primary" />
          Lightweight • Fast • Premium
        </div>
      </section>
    </main>
  );
}