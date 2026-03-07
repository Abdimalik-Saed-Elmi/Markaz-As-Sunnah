"use client"

import { useState, useEffect } from "react"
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

/** Leaf link. */
export type NavItemSub = { titleKey: string; url: string }
/** Optional nested group: category (e.g. Students) with its own sub-links. */
export type NavItemSubGroup = { titleKey: string; url: string; items?: NavItemSub[] }
export type NavItem = {
  titleKey: string
  url: string
  icon?: LucideIcon
  /** Institution branchId: used for accordion behavior (one institution open at a time). */
  branchId?: string | null
  /** Flat list of links, or list of groups (each with items) for nested structure. */
  items?: (NavItemSub | NavItemSubGroup)[]
}

const INSTITUTION_SLUGS = ["al-mehrah", "markaz-as-sunnah", "al-ixsaan"] as const

function getInstitutionSlugFromPath(pathname: string): string | null {
  for (const slug of INSTITUTION_SLUGS) {
    const prefix = `/dashboard/admin/${slug}`
    if (pathname === prefix || pathname.startsWith(prefix + "/")) return slug
  }
  return null
}

export function NavMain({
  items,
  labelKey = "sidebar.platform",
  activeBranchId = null,
}: {
  items: NavItem[]
  labelKey?: string
  activeBranchId?: string | null
}) {
  const pathname = usePathname()
  const { t } = useLanguage()

  const activeSlug = getInstitutionSlugFromPath(pathname)
  const matchingItem = activeSlug
    ? items.find((i) => i.branchId != null && i.url === `/dashboard/admin/${activeSlug}`)
    : null
  const initialBranchId = matchingItem?.branchId ?? null
  const [openInstitutionBranchId, setOpenInstitutionBranchId] = useState<string | null>(initialBranchId)

  useEffect(() => {
    const slug = getInstitutionSlugFromPath(pathname)
    if (slug) {
      const item = items.find((i) => i.branchId != null && i.url === `/dashboard/admin/${slug}`)
      setOpenInstitutionBranchId(item?.branchId ?? null)
    } else {
      setOpenInstitutionBranchId(null)
    }
  }, [pathname, items])

  return (
    <SidebarGroup>
      <SidebarGroupLabel>
        <span className="text-sm font-medium">{t(labelKey)}</span>
      </SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
          const branchId = item.branchId ?? null
          const isInstitutionItem = branchId != null
          const isOpen = isInstitutionItem
            ? openInstitutionBranchId === branchId
            : undefined
          const defaultOpen = isInstitutionItem
            ? undefined
            : pathname.startsWith(item.url)
          const isActive = isInstitutionItem
            ? openInstitutionBranchId === branchId
            : pathname.startsWith(item.url)

          const collapsibleProps = isInstitutionItem
            ? {
                open: isOpen,
                onOpenChange: (open: boolean) => {
                  setOpenInstitutionBranchId(open ? branchId : null)
                },
              }
            : { defaultOpen }

          return (
            <Collapsible
              key={item.titleKey}
              asChild
              className="group/collapsible"
              {...collapsibleProps}
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    tooltip={t(item.titleKey)}
                    className={`font-semibold transition-colors ${isActive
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
                      const hasNested = "items" in subItem && Array.isArray(subItem.items) && subItem.items.length > 0
                      if (hasNested) {
                        const group = subItem as NavItemSubGroup
                        const groupHasActive = group.items!.some(
                          (leaf) => pathname === leaf.url || pathname.startsWith(leaf.url + "/")
                        )
                        const isActiveInstitution = !branchId || openInstitutionBranchId === branchId
                        return (
                          <Collapsible
                            key={group.titleKey}
                            asChild
                            defaultOpen={isActiveInstitution && groupHasActive}
                            className="group/nested"
                          >
                            <SidebarMenuSubItem>
                              <CollapsibleTrigger asChild>
                                <SidebarMenuSubButton
                                  className="font-medium text-sidebar-foreground hover:text-sidebar-accent-foreground data-[state=open]:text-sidebar-accent-foreground"
                                >
                                  <span className="text-start text-sm font-medium">{t(group.titleKey)}</span>
                                  <ChevronRight className="ms-auto size-4 shrink-0 transition-transform duration-200 group-data-[state=open]/nested:rotate-90" />
                                </SidebarMenuSubButton>
                              </CollapsibleTrigger>
                              <CollapsibleContent>
                                <SidebarMenuSub className="ms-3 border-l border-sidebar-border pl-2">
                                  {group.items!.map((leaf) => {
                                    const isLeafActive = pathname === leaf.url
                                    const leafClassName = `font-medium text-sidebar-foreground hover:text-sidebar-accent-foreground ${isLeafActive ? "text-sidebar-accent-foreground" : ""}`
                                    return (
                                      <SidebarMenuSubItem key={leaf.titleKey + leaf.url}>
                                        <SidebarMenuSubButton asChild className={leafClassName}>
                                          <Link href={leaf.url}>
                                            <span className="text-start text-sm font-medium">{t(leaf.titleKey)}</span>
                                          </Link>
                                        </SidebarMenuSubButton>
                                      </SidebarMenuSubItem>
                                    )
                                  })}
                                </SidebarMenuSub>
                              </CollapsibleContent>
                            </SidebarMenuSubItem>
                          </Collapsible>
                        )
                      }
                      const isSubActive = pathname === subItem.url
                      const className = `font-medium ${isSubActive
                          ? "text-sidebar-accent-foreground"
                          : "text-sidebar-foreground"
                        } hover:text-sidebar-accent-foreground`
                      return (
                        <SidebarMenuSubItem key={subItem.titleKey + subItem.url}>
                          <SidebarMenuSubButton asChild className={className}>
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
