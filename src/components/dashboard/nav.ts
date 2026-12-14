import {
  ClipboardList,
  CreditCard,
  Crown,
  Heart,
  LayoutDashboard,
  type LucideIcon,
  PizzaIcon,
  PlusCircle,
  Receipt,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { Role } from "@/lib/types";

export type DashLink = { href: string; label: string; icon: LucideIcon };

export const dashLinks: Record<Role, DashLink[]> = {
  vendor: [
    { href: "/dashboard/vendor", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/vendor/items", label: "My Menu Items", icon: PizzaIcon },
    { href: "/dashboard/vendor/items/new", label: "Add Menu Item", icon: PlusCircle },
    { href: "/dashboard/vendor/orders", label: "Customer Orders", icon: ClipboardList },
    { href: "/dashboard/vendor/subscription", label: "Subscription", icon: Crown },
    { href: "/dashboard/profile", label: "Profile Settings", icon: Settings },
  ],
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/orders", label: "My Orders", icon: Receipt },
    { href: "/dashboard/customer/favorites", label: "Favorites", icon: Heart },
    { href: "/dashboard/profile", label: "Profile Settings", icon: Settings },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/items", label: "Manage Menu Items", icon: ShieldCheck },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
    { href: "/dashboard/profile", label: "Profile Settings", icon: Settings },
  ],
};
