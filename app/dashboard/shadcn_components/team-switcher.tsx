"use client"

import * as React from "react"
import Link from "next/link"
import { ChevronsUpDown, Plus } from "lucide-react"

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import Image from "next/image"

export function TeamSwitcher({
  teams,
}: {
  teams: {
    name: string
    logo: React.ElementType
    plan: string
  }[]
}) {
  const { isMobile } = useSidebar()
  const [activeTeam, setActiveTeam] = React.useState(teams[0])

  const handleTeamClick = (team: { name: string; logo: React.ElementType; plan: string }) => {
    setActiveTeam(team)
  }

  return (
    <>
      <div className="flex justify-center  py-2">
        <Image
          src="/logo.png"
          alt="School Management System Logo"
          height={100}
          width={100}
          className="object-contain transition-transform hover:scale-105"
          priority
        />
      </div>
      <SidebarMenu>
        <SidebarMenuItem>
          <Link href={`/dashboard/admin/`} passHref>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              onClick={() => handleTeamClick(activeTeam)}
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <activeTeam.logo className="size-4" />
              </div>
              <div className="grid flex-1 text-start text-sm leading-tight">
                <span className="truncate font-semibold">
                  {activeTeam.name}
                </span>
                <span className="truncate text-xs text-muted-foreground">{activeTeam.plan}</span>
              </div>
              <ChevronsUpDown className="ms-auto" />
            </SidebarMenuButton>
          </Link>
        </SidebarMenuItem>
      </SidebarMenu>
    </>
  )
}
