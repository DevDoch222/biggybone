import { Bone, Car, GraduationCap, Heart, Home, Scissors, Stethoscope, type LucideProps } from "lucide-react";
import type { IconKey } from "@/lib/data";

const map = { home: Home, scissors: Scissors, health: Stethoscope, bowl: Bone, graduation: GraduationCap, heart: Heart, car: Car };

export function ServiceIcon({ name, ...props }: { name: IconKey } & LucideProps) {
  const Icon = map[name];
  return <Icon {...props} />;
}
