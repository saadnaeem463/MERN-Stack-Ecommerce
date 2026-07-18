"use client"

import * as React from "react"

import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavUser } from "@/components/nav-user"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarRail,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { TerminalSquareIcon, BotIcon, BookOpenIcon, Settings2Icon, FrameIcon, PieChartIcon, MapIcon } from "lucide-react"

// This is sample data.
const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Categories",
      url: "#",
      icon: (
        <BotIcon />
      ),
      items: [
        {
          title: "Electronics",
          url: "/category/electronic",
        },
        {
          title: "Clothings",
          url: "/category/clothings",
        },
        {
          title: "Furniture",
          url: "/category/furniture",
        },
          {
          title: "Sports",
          url: "/category/sports",
        },
          {
          title: "Kitchen",
          url: "/category/kitchen",
        }
      ],
    },
  ],
  projects: [
    {
        name: "Wishlist",
        url: "/wishlist",
      icon: (
        <FrameIcon />
      ),
    },
    {
      name: "Products Sold",
      url: "/selling-products",
      icon: (
        <PieChartIcon />
      ),
    },
    {
      name: "Products Bought",
      url: "/buying-products",
      icon: (
        <MapIcon />
      ),
    },
  ],
}

export function AppSidebar({
  ...props
}) {
  return (
    <SidebarProvider>
      <TooltipProvider>
        <Sidebar collapsible="icon" {...props}>
          <SidebarContent>
            <NavMain items={data.navMain} />
            <NavProjects projects={data.projects} />
            <NavUser user={data.user} />
          </SidebarContent>
          <SidebarRail />
        </Sidebar>
      </TooltipProvider>
    </SidebarProvider>
  );
}
