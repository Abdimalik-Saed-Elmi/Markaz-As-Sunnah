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
  currentInstitutionName,
  currentInstitutionPlan,
}: {
  teams: {
    name: string
    logo: React.ElementType
    plan: string
  }[]
  currentInstitutionName?: string
  currentInstitutionPlan?: string
}) {
  const { isMobile } = useSidebar()
  const [activeTeam, setActiveTeam] = React.useState(teams[0])
  const displayName = currentInstitutionName ?? activeTeam.name
  const displayPlan = currentInstitutionPlan ?? activeTeam.plan

  const handleTeamClick = (team: { name: string; logo: React.ElementType; plan: string }) => {
    setActiveTeam(team)
  }

  return (
    <>
      {/* Main logo – do not change */}
      <div className="w-full px-2 py-3 flex items-center justify-center rounded-lg border border-sidebar-border min-h-[56px]">
        <Image
          src="/logo.jpeg"
          alt="Ridwan Foundation - School Management"
          width={220}
          height={56}
          className="object-contain w-full h-auto max-h-14"
          priority
          sizes="220px"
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
                  {displayName}
                </span>
                <span className="truncate text-xs text-muted-foreground">{displayPlan}</span>
              </div>
              <ChevronsUpDown className="ms-auto" />
            </SidebarMenuButton>
          </Link>
        </SidebarMenuItem>
      </SidebarMenu>
    </>
  )
}
