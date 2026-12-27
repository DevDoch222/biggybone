import Link from "next/link";
import Image from "next/image";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="group flex min-w-0 items-center gap-2" aria-label="BiggyBone PetHub home">
      <Image
        src="/logo.jpeg"
        alt="BiggyBone PetHub logo"
        width={40}
        height={40}
        className="size-10 shrink-0 rounded-xl object-contain transition-transform duration-500 group-hover:scale-105"
        priority
      />
      <span className={`flex min-w-0 flex-col overflow-hidden leading-none max-[340px]:sr-only ${light ? "text-white" : "text-ink"}`}>
        <span className="truncate text-[15px] font-bold tracking-tight">BiggyBone</span>
        <span className={`truncate text-[11px] font-medium ${light ? "text-white/60" : "text-muted"}`}>PetHub</span>
      </span>
    </Link>
  );
}
