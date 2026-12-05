import { Map, Megaphone, ShoppingCart, Workflow, Cloud, ShieldCheck, ClipboardCheck, Compass, GraduationCap } from 'lucide-react';

const icons = {
  map: Map,
  megaphone: Megaphone,
  cart: ShoppingCart,
  workflow: Workflow,
  cloud: Cloud,
  shield: ShieldCheck,
  clipboard: ClipboardCheck,
  compass: Compass,
  graduation: GraduationCap,
};

export default function AdvisoryIcon({ name, size = 22 }: { name: string; size?: number }) {
  const Icon = icons[name as keyof typeof icons] ?? Compass;
  return <Icon size={size} aria-hidden="true" />;
}
