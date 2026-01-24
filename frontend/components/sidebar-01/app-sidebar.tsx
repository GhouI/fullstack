"use client";

import { Sidebar, SidebarContent } from "@/components/ui/sidebar";
import {
  IconBook,
  IconUsers,
  IconChartBar,
  IconHeart,
  IconFolder,
  IconStar,
} from "@tabler/icons-react";
import { LayoutDashboard } from "lucide-react";
import { NavCollapsible } from "@/components/sidebar-01/nav-collapsible";
import { NavFooter } from "@/components/sidebar-01/nav-footer";
import { NavHeader } from "@/components/sidebar-01/nav-header";
import { NavMain } from "@/components/sidebar-01/nav-main";
import type { SidebarData } from "./types";

const data: SidebarData = {
  user: {
    name: "ephraim",
    email: "ephraim@blocks.so",
    avatar: "/avatar-01.png",
  },
  navMain: [
    {
      id: "dashboard",
      title: "Dashboard",
      url: "/dashboard",
      icon: LayoutDashboard,
      isActive: true,
    },
  ],
  navCollapsible: {
    library: [
      {
        id: "books",
        title: "Books",
        icon: IconBook,
        href: "/library/books",
      },
      {
        id: "authors",
        title: "Authors",
        icon: IconUsers,
        href: "/library/authors",
      },
      {
        id: "stats",
        title: "Stats",
        icon: IconChartBar,
        href: "/library/stats",
      },
    ],
    myLibrary: [
      {
        id: "favourites",
        title: "Favourites",
        icon: IconHeart,
        href: "/my-library/favourites",
      },
      {
        id: "collection",
        title: "Collection",
        icon: IconFolder,
        href: "/my-library/collection",
      },
      {
        id: "my-reviews",
        title: "My Reviews",
        icon: IconStar,
        href: "/my-library/reviews",
      },
    ],
  },
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar {...props}>
      <NavHeader data={data} />
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavCollapsible
          library={data.navCollapsible.library}
          myLibrary={data.navCollapsible.myLibrary}
        />
      </SidebarContent>
      <NavFooter user={data.user} />
    </Sidebar>
  );
}
