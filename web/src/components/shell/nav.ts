import {
  CalendarDays,
  CircleCheckBig,
  Home,
  MessageCircle,
  PenLine,
  Settings2,
  Star,
  Store,
  Users,
  BriefcaseBusiness,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; badge?: "approvals" | "expert" };

export const NAV: { group?: string; items: NavItem[] }[] = [
  {
    items: [
      { href: "/", label: "Home", icon: Home },
      { href: "/agent", label: "Chat with Sillu", icon: MessageCircle },
      { href: "/approvals", label: "Approvals", icon: CircleCheckBig, badge: "approvals" },
      { href: "/calendar", label: "Calendar", icon: CalendarDays },
    ],
  },
  {
    group: "Create",
    items: [
      { href: "/create", label: "Posts", icon: PenLine },
      { href: "/reviews", label: "Review replies", icon: Star },
    ],
  },
  {
    group: "Humans",
    items: [
      { href: "/expert", label: "Ask an expert", icon: Users, badge: "expert" },
      { href: "/desk", label: "Team desk", icon: BriefcaseBusiness },
    ],
  },
  {
    group: "Workspace",
    items: [
      { href: "/brand", label: "Brand profile", icon: Store },
      { href: "/settings", label: "Plan & settings", icon: Settings2 },
    ],
  },
];

export const MOBILE_TABS: NavItem[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/agent", label: "Sillu", icon: MessageCircle },
  { href: "/create", label: "Create", icon: PenLine },
  { href: "/approvals", label: "Approvals", icon: CircleCheckBig, badge: "approvals" },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
];

export const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));
