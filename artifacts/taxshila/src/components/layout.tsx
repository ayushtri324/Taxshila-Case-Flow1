import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useChangePassword } from "@workspace/api-client-react";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { LogOut, LayoutDashboard, Briefcase, PlusCircle, Users, KeyRound } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const { toast } = useToast();
  const [showPwDialog, setShowPwDialog] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwError, setPwError] = useState("");

  const changePwMutation = useChangePassword({
    mutation: {
      onSuccess: () => {
        toast({ title: "Password updated", description: "Your password has been changed successfully." });
        setShowPwDialog(false);
        setCurrentPw(""); setNewPw(""); setConfirmPw(""); setPwError("");
      },
      onError: (err: any) => {
        setPwError(err?.error || "Failed to update password");
      },
    },
  });

  const handleChangePw = () => {
    if (!currentPw || !newPw || !confirmPw) { setPwError("All fields are required"); return; }
    if (newPw !== confirmPw) { setPwError("New passwords do not match"); return; }
    if (newPw.length < 6) { setPwError("Password must be at least 6 characters"); return; }
    setPwError("");
    changePwMutation.mutate({ data: { currentPassword: currentPw, newPassword: newPw } });
  };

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
                <SidebarMenuButton onClick={() => setShowPwDialog(true)} className="text-sidebar-foreground/80 hover:text-sidebar-foreground">
                  <KeyRound className="h-4 w-4 mr-2" />
                  <span>Change Password</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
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

      <Dialog open={showPwDialog} onOpenChange={(open) => { setShowPwDialog(open); if (!open) { setCurrentPw(""); setNewPw(""); setConfirmPw(""); setPwError(""); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="current-pw">Current Password</Label>
              <Input id="current-pw" type="password" placeholder="••••••••" value={currentPw} onChange={e => setCurrentPw(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-pw">New Password</Label>
              <Input id="new-pw" type="password" placeholder="••••••••" value={newPw} onChange={e => setNewPw(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm-pw">Confirm New Password</Label>
              <Input id="confirm-pw" type="password" placeholder="••••••••" value={confirmPw} onChange={e => setConfirmPw(e.target.value)} onKeyDown={e => e.key === "Enter" && handleChangePw()} />
            </div>
            {pwError && <p className="text-sm text-destructive">{pwError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPwDialog(false)}>Cancel</Button>
            <Button onClick={handleChangePw} disabled={changePwMutation.isPending}>
              {changePwMutation.isPending ? "Updating..." : "Update Password"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
}
