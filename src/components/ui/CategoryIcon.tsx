import {
  Award,
  BookOpenCheck,
  ClipboardCheck,
  Compass,
  FileText,
  HelpCircle,
  KeyRound,
  LifeBuoy,
  Rocket,
  Sparkles,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  Rocket,
  KeyRound,
  Users,
  Compass,
  Sparkles,
  BookOpenCheck,
  ClipboardCheck,
  Award,
  Wrench,
  FileText,
  LifeBuoy,
  HelpCircle,
};

export function CategoryIcon({
  name,
  className = "h-5 w-5",
}: {
  name?: string;
  className?: string;
}) {
  const Icon = (name && ICON_MAP[name]) || HelpCircle;
  return <Icon className={className} aria-hidden="true" />;
}
