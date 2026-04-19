import React from "react";
import { Link } from "wouter";
import { useGetDashboardSummary } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, Briefcase, CheckCircle2, XCircle, Clock, PhoneOff } from "lucide-react";

export default function AdminDashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary();

  const statCards = summary ? [
    { title: "Total Cases", value: summary.totalCases, icon: Briefcase, color: "text-primary" },
    { title: "Total Agents", value: summary.totalAgents, icon: Users, color: "text-blue-500" },
    { title: "New Cases", value: summary.newCases, icon: Clock, color: "text-slate-500" },
    { title: "Interested", value: summary.interestedCases, icon: CheckCircle2, color: "text-green-500" },
    { title: "Converted", value: summary.convertedCases, icon: CheckCircle2, color: "text-emerald-600" },
    { title: "Not Interested", value: summary.notInterestedCases, icon: XCircle, color: "text-red-500" },
    { title: "Not Picking", value: summary.notPickingCases, icon: PhoneOff, color: "text-amber-500" },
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
              <Card key={i} className="border-border shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <h2 className="text-xl font-semibold mt-10 mb-4">Pipeline Status</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {statCards.slice(4).map((stat, i) => (
              <Card key={i} className="border-border shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </Layout>
  );
}
