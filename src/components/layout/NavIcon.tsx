import React from "react";
import {
  Award,
  BookOpen,
  CalendarRange,
  ClipboardCheck,
  Compass,
  FileSearch,
  LayoutDashboard,
  Settings,
  Target,
  UserCircle,
  Wand2,
} from "lucide-react";
import type { NavItem } from "@/types";

const ICON_MAP: Record<NavItem["iconName"], React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  UserCircle,
  FileSearch,
  Compass,
  Target,
  CalendarRange,
  BookOpen,
  ClipboardCheck,
  Wand2,
  Award,
  Settings,
};

export function NavIcon({
  name,
  className,
}: {
  name: NavItem["iconName"];
  className?: string;
}) {
  const IconComponent = ICON_MAP[name];
  return <IconComponent className={className} />;
}
