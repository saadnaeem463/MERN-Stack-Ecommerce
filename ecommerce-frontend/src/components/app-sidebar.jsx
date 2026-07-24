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
          url: "/category/electronics",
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
   adminOptions: [
    {
        name: "Users",
        url: "/users-admin",
      icon: (
        <FrameIcon />
      ),
    },
    {
      name: "Orders",
      url: "/orders",
      icon: (
        <MapIcon />
      ),
    },
    {
      name: "Reports",
      url: "/admin/reports",
      icon: (
        <MapIcon />
      ),
    },
  ],
}

export function AppSidebar({
  ...props
}
) {

  const storedUser = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('ecommerceUser') || 'null') : null
  const isUserLoggedIn = Boolean(storedUser)
  const userRole = storedUser?.role || 'user'
  return (
    <SidebarProvider>
      <TooltipProvider>
        <Sidebar collapsible="icon" {...props}>
          <SidebarContent>
            <NavMain items={data.navMain} />
            {isUserLoggedIn && userRole==='admin' && 
            <NavProjects projects={data.adminOptions} />
            }
            {isUserLoggedIn && userRole==='user' && 
            <NavProjects projects={data.projects} />
            }
            <NavUser user={data.user} />
          </SidebarContent>
          <SidebarRail />
        </Sidebar>
      </TooltipProvider>
    </SidebarProvider>
  );
}
