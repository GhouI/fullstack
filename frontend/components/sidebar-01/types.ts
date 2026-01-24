import type { ElementType } from "react";

export interface NavItem {
  id: string;
  title: string;
  icon: ElementType;
  url?: string;
  isActive?: boolean;
}

export interface User {
  name: string;
  email: string;
  avatar: string;
}

export interface LibraryItem {
  id: string;
  title: string;
  icon: ElementType;
  href: string;
}

export interface SidebarData {
  user: User;
  navMain: NavItem[];
  navCollapsible: {
    library: LibraryItem[];
    myLibrary: LibraryItem[];
  };
}
