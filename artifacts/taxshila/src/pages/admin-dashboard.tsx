import React from "react";
import { Link } from "wouter";
import { format } from "date-fns";
import { useGetDashboardSummary, useListCases } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { CaseStatusBadge } from "@/components/case-status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, Briefcase, CheckCircle2, XCircle, Clock, PhoneOff, ArrowRight } from "lucide-react";

export default function AdminDashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary();
  const { data: interestedCases = [] } = useListCases({ status: "interested", search: null, agentId: null });
  const { data: notPickingCases = [] } = useListCases({ status: "not_picking", search: null, agentId: null });

  const statCards = summary ? [
    { title: "Total Cases", value: summary.totalCases, icon: Briefcase, color: "text-primary", href: "/cases" },
    { title: "Total Agents", value: summary.totalAgents, icon: Users, color: "text-blue-500", href: "/users" },
    { title: "New Cases", value: summary.newCases, icon: Clock, color: "text-slate-500", href: "/cases?tab=all&status=new" },
    { title: "Interested", value: summary.interestedCases, icon: CheckCircle2, color: "text-green-500", href: "/cases?tab=interested" },
    { title: "Converted", value: summary.convertedCases, icon: CheckCircle2, color: "text-emerald-600", href: "/cases?tab=all&status=converted" },
    { title: "Not Interested", value: summary.notInterestedCases, icon: XCircle, color: "text-red-500", href: "/cases?tab=all&status=not_interested" },
    { title: "Not Picking", value: summary.notPickingCases, icon: PhoneOff, color: "text-amber-500", href: "/cases?tab=not_picking" },
  ] : [];

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-1">Real-time metrics for your case management operations.</p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1,2,3,4].map(i => (
            <Card key={i} className="border-border shadow-sm animate-pulse">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="h-4 w-24 bg-muted rounded"></div>
                <div className="h-4 w-4 bg-muted rounded"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 w-12 bg-muted rounded mt-2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {statCards.slice(0, 4).map((stat, i) => (
              <Link key={i} href={stat.href}>
                <Card className="border-border shadow-sm cursor-pointer hover:border-primary/50 hover:shadow-md transition-all group">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                    <stat.icon className={`h-4 w-4 ${stat.color}`} />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <p className="text-xs text-muted-foreground mt-1 group-hover:text-primary transition-colors">View all →</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          <h2 className="text-xl font-semibold mt-10 mb-4">Pipeline Status</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {statCards.slice(4).map((stat, i) => (
              <Link key={i} href={stat.href}>
                <Card className="border-border shadow-sm cursor-pointer hover:border-primary/50 hover:shadow-md transition-all group">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                    <stat.icon className={`h-4 w-4 ${stat.color}`} />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <p className="text-xs text-muted-foreground mt-1 group-hover:text-primary transition-colors">View all →</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          {/* Interested Clients Preview */}
          <div className="mt-10">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold text-green-600 dark:text-green-400">Interested Clients</h2>
                <p className="text-sm text-muted-foreground">Clients who have shown interest — ready for follow-up</p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/cases?tab=interested">
                  View All <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
            <Card className="border-border shadow-sm">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Assigned To</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {interestedCases.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="h-20 text-center text-muted-foreground">No interested clients yet.</TableCell>
                      </TableRow>
                    ) : interestedCases.slice(0, 5).map((c) => (
                      <TableRow key={c.id} className="hover:bg-muted/40">
                        <TableCell className="font-medium">{c.clientName}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{c.phone}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{c.email}</TableCell>
                        <TableCell className="text-sm">{c.assignedAgent?.name ?? <span className="text-muted-foreground italic">Unassigned</span>}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{format(new Date(c.createdAt), "MMM d, yyyy")}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/cases/${c.id}`}>View</Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {interestedCases.length > 5 && (
                <div className="px-4 py-2 border-t text-sm text-muted-foreground text-center">
                  +{interestedCases.length - 5} more — <Link href="/cases?tab=interested" className="text-primary hover:underline">view all</Link>
                </div>
              )}
            </Card>
          </div>

          {/* Not Picking Preview */}
          <div className="mt-10 mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold text-amber-600 dark:text-amber-400">Not Picking Clients</h2>
                <p className="text-sm text-muted-foreground">Clients not responding — review follow-up history</p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/cases?tab=not_picking">
                  View All <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
            <Card className="border-border shadow-sm">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Assigned To</TableHead>
                      <TableHead>Last Follow-up</TableHead>
                      <TableHead>Remarks</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {notPickingCases.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="h-20 text-center text-muted-foreground">No not-picking clients yet.</TableCell>
                      </TableRow>
                    ) : notPickingCases.slice(0, 5).map((c) => {
                      const lastFollowUp = c.followUps && c.followUps.length > 0
                        ? c.followUps[c.followUps.length - 1]
                        : null;
                      return (
                        <TableRow key={c.id} className="hover:bg-muted/40">
                          <TableCell className="font-medium">{c.clientName}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{c.phone}</TableCell>
                          <TableCell className="text-sm">{c.assignedAgent?.name ?? <span className="text-muted-foreground italic">Unassigned</span>}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {lastFollowUp ? lastFollowUp.followUpDate : <span className="italic">None</span>}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                            {lastFollowUp ? lastFollowUp.remarks : <span className="italic">—</span>}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/cases/${c.id}`}>View</Link>
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              {notPickingCases.length > 5 && (
                <div className="px-4 py-2 border-t text-sm text-muted-foreground text-center">
                  +{notPickingCases.length - 5} more — <Link href="/cases?tab=not_picking" className="text-primary hover:underline">view all</Link>
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </Layout>
  );
}
