import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { 
  TerminalSquare, 
  LayoutDashboard, 
  Code2, 
  CalendarDays, 
  Target, 
  Briefcase, 
  FolderGit2, 
  Github, 
  LineChart,
  MessageSquareWarning
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Smart Skill Tracker", href: "/skills", icon: Code2 },
  { label: "Habit Tracker", href: "/habits", icon: CalendarDays },
  { label: "Weakness Detector", href: "/interview", icon: MessageSquareWarning },
  { label: "Projects", href: "/projects", icon: FolderGit2 },
  { label: "Goals & Roadmap", href: "/goals", icon: Target },
  { label: "Job Applications", href: "/applications", icon: Briefcase },
  { label: "GitHub Activity", href: "/github", icon: Github },
  { label: "Analytics", href: "/analytics", icon: LineChart },
];

export default function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex min-h-screen w-full bg-background dark text-foreground">
      <Sidebar variant="sidebar" className="border-r border-border/40 bg-card">
        <SidebarHeader className="p-4 pt-6">
          <div className="flex items-center gap-3 font-mono text-xl font-bold tracking-tight text-primary">
            <TerminalSquare className="h-6 w-6" />
            <span>GROWTH.OS</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu className="gap-2 px-3 pt-4">
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton 
                  asChild 
                  isActive={location === item.href}
                  className="rounded-md font-medium"
                >
                  <Link href={item.href} className="flex items-center gap-3 px-3 py-2">
                    <item.icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <main className="flex-1 overflow-auto p-8">
        <div className="mx-auto max-w-7xl">
          {children}
        </div>
      </main>
    </div>
  );
}
