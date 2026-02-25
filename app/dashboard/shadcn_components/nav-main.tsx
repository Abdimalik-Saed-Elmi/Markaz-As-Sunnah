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
import { useLanguage } from "@/lib/i18n/LanguageContext"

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
  const { t } = useLanguage()

  return (
    <SidebarGroup>
      <SidebarGroupLabel>
        <span className="text-sm font-medium">{t("sidebar.platform")}</span>
      </SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
          const isActive = pathname.startsWith(item.url)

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
                    tooltip={t(item.titleKey)}
                    className={`font-semibold transition-colors ${
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground"
                    } hover:bg-sidebar-accent/80 hover:text-sidebar-accent-foreground`}
                  >
                    {item.icon && <item.icon />}
                    <span className="text-start text-sm font-medium">
                      {t(item.titleKey)}
                    </span>
                    <ChevronRight className="ms-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items?.map((subItem) => {
                      const isSubActive = pathname === subItem.url
                      return (
                        <SidebarMenuSubItem key={subItem.titleKey + subItem.url}>
                          <SidebarMenuSubButton
                            asChild
                            className={`font-medium ${
                              isSubActive
                                ? "text-sidebar-accent-foreground"
                                : "text-sidebar-foreground"
                            } hover:text-sidebar-accent-foreground`}
                          >
                            <Link href={subItem.url}>
                              <span className="text-start text-sm font-medium">
                                {t(subItem.titleKey)}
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
