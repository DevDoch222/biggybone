import { Cat, Dog, PawPrint, Rabbit, type LucideProps } from "lucide-react";

/** Icon for a booking's species ("mixed" and hamsters get a paw print). */
export function SpeciesIcon({ species, ...props }: { species: string } & LucideProps) {
  const Icon = species === "dog" ? Dog : species === "cat" ? Cat : species === "rabbit" ? Rabbit : PawPrint;
  return <Icon {...props} />;
}
