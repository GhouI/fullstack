"use client";

import { Sidebar, SidebarContent } from "@/components/ui/sidebar";
import { IconBook, IconChartBar } from "@tabler/icons-react";
import { LayoutDashboard } from "lucide-react";
import { NavFooter } from "@/components/sidebar-01/nav-footer";
import { NavHeader } from "@/components/sidebar-01/nav-header";
import { NavMain } from "@/components/sidebar-01/nav-main";
import type { SidebarData } from "./types";

const data: SidebarData = {
  user: {
    name: "User",
    email: "user@library.app",
    avatar: "/avatar-01.png",
  },
  navMain: [
    {
      id: "dashboard",
      title: "Dashboard",
      url: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "books",
      title: "Books",
      url: "/books",
      icon: IconBook,
      isActive: true,
    },
    {
      id: "stats",
      title: "Stats",
      url: "/stats",
      icon: IconChartBar,
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar {...props}>
      <NavHeader data={data} />
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <NavFooter user={data.user} />
    </Sidebar>
  );
}
