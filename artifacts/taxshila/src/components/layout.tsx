import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { LogOut, LayoutDashboard, Briefcase, PlusCircle, Users, Settings } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  if (!user) {
    return <>{children}</>;
  }

  const isAdmin = user.role === "admin";

  const adminNav = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "All Cases", href: "/cases", icon: Briefcase },
    { name: "New Case", href: "/cases/new", icon: PlusCircle },
    { name: "Manage Agents", href: "/users", icon: Users },
  ];

  const agentNav = [
    { name: "My Cases", href: "/agent", icon: Briefcase },
  ];

  const navItems = isAdmin ? adminNav : agentNav;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-muted/30">
        <Sidebar className="border-r border-border bg-sidebar">
          <SidebarHeader className="p-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold">
                T
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-sm tracking-tight text-sidebar-foreground">Taxshila</span>
                <span className="text-xs text-sidebar-foreground/60">{isAdmin ? "Command Center" : "Agent Portal"}</span>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent className="px-2 py-4">
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = location === item.href;
                return (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton asChild isActive={isActive} tooltip={item.name}>
                      <Link href={item.href} className="flex items-center gap-3">
                        <item.icon className="h-4 w-4" />
                        <span>{item.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="p-4">
            <div className="flex items-center justify-between mb-4 px-2">
              <div className="flex flex-col">
                <span className="text-sm font-medium text-sidebar-foreground">{user.name}</span>
                <span className="text-xs text-sidebar-foreground/60 capitalize">{user.role}</span>
              </div>
            </div>
            <SidebarSeparator className="mb-4" />
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => logout()} className="text-sidebar-foreground/80 hover:text-sidebar-foreground">
                  <LogOut className="h-4 w-4 mr-2" />
                  <span>Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <header className="h-14 border-b bg-background flex items-center px-4 lg:hidden">
            <SidebarTrigger />
            <span className="ml-4 font-semibold">Taxshila</span>
          </header>
          <div className="flex-1 overflow-auto p-6 md:p-8">
            <div className="mx-auto max-w-6xl">
              {children}
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
