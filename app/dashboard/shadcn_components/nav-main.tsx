"use client"

import { ChevronRight, type LucideIcon } from "lucide-react"
import { usePathname } from "next/navigation"
import Link from "next/link"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import { getT } from "@/lib/i18n/bilingual"
import { BilingualText } from "@/app/dashboard/_components/BilingualText"

export function NavMain({
  items,
}: {
  items: {
    titleKey: string
    url: string
    icon?: LucideIcon
    items?: {
      titleKey: string
      url: string
    }[]
  }[]
}) {
  const pathname = usePathname()

  return (
    <SidebarGroup>
      <SidebarGroupLabel>
        <BilingualText {...getT("sidebar.platform")} as="span" />
      </SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
          const isActive = pathname.startsWith(item.url)
          const itemT = getT(item.titleKey)
          const tooltipText = `${itemT.en}\n${itemT.ar}`

          return (
            <Collapsible
              key={item.titleKey}
              asChild
              defaultOpen={isActive}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    tooltip={tooltipText}
                    className={`font-semibold transition-colors ${
                      isActive ? "bg-blue-100 text-blue-700" : "text-gray-700"
                    } hover:bg-blue-50`}
                  >
                    {item.icon && <item.icon />}
                    <span className="text-left text-sm font-medium">
                      <BilingualText {...itemT} as="span" />
                    </span>
                    <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items?.map((subItem) => {
                      const isSubActive = pathname === subItem.url
                      const subT = getT(subItem.titleKey)
                      return (
                        <SidebarMenuSubItem key={subItem.titleKey + subItem.url}>
                          <SidebarMenuSubButton
                            asChild
                            className={`font-medium ${
                              isSubActive ? "text-blue-700" : "text-gray-600"
                            } hover:text-blue-600`}
                          >
                            <Link href={subItem.url}>
                              <span className="text-left text-sm font-medium">
                                <BilingualText {...subT} as="span" />
                              </span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      )
                    })}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
