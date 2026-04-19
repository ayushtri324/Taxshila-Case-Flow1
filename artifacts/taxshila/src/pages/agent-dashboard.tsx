import React, { useState } from "react";
import { Link } from "wouter";
import { format } from "date-fns";
import { useListCases } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/layout";
import { CaseStatusBadge } from "@/components/case-status-badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Filter, Briefcase, Phone, Mail, Clock } from "lucide-react";

export default function AgentDashboard() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  // Handle debounced search
  const [debouncedSearch, setDebouncedSearch] = useState("");
  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Request all cases, then filter by this agent client-side
  // Note: the backend hook supports agentId param, so let's use it directly
  const { data: allCases = [], isLoading } = useListCases({
    search: debouncedSearch || null,
    status: statusFilter !== "all" ? statusFilter : null,
    agentId: user?.id,
  });

  // Client-side double check to ensure we only show their cases
  const myCases = allCases.filter(c => c.assignedTo === user?.id);

  // Calculate some simple stats for the agent
  const activeCases = myCases.filter(c => ['new', 'interested', 'not_picking'].includes(c.status)).length;
  const newCasesCount = myCases.filter(c => c.status === 'new').length;
  const todayFollowUps = myCases.filter(c => {
    if (!c.followUps || c.followUps.length === 0) return false;
    // Just a rough check if the last follow up was today
    const last = [...c.followUps].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
    return new Date(last.createdAt).toDateString() === new Date().toDateString();
  }).length;

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Welcome back, {user?.name}</h1>
        <p className="text-muted-foreground">Here is your active pipeline for today.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card className="border-border shadow-sm bg-primary text-primary-foreground">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-primary-foreground/90">My Active Cases</CardTitle>
            <Briefcase className="h-4 w-4 opacity-80" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCases}</div>
          </CardContent>
        </Card>
        
        <Card className="border-border shadow-sm bg-blue-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-100">New Assignments</CardTitle>
            <Phone className="h-4 w-4 opacity-80" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{newCasesCount}</div>
          </CardContent>
        </Card>
        
        <Card className="border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Follow-ups Today</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayFollowUps}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6 shadow-sm border-border">
        <CardHeader className="pb-3 border-b border-border/50">
          <CardTitle>My Case List</CardTitle>
          <CardDescription>Manage your assigned clients</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="p-4 flex flex-col md:flex-row gap-4 items-center border-b border-border/50">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search your cases..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="interested">Interested</SelectItem>
                <SelectItem value="not_interested">Not Interested</SelectItem>
                <SelectItem value="not_picking">Not Picking</SelectItem>
                <SelectItem value="converted">Converted</SelectItem>
                <SelectItem value="not_converted">Not Converted</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="pl-4">Client</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead className="text-right pr-4">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      Loading your cases...
                    </TableCell>
                  </TableRow>
                ) : myCases.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      No cases assigned to you matching the criteria.
                    </TableCell>
                  </TableRow>
                ) : (
                  myCases.map((c) => (
                    <TableRow key={c.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell className="pl-4 font-medium">{c.clientName}</TableCell>
                      <TableCell>
                        <div className="flex flex-col space-y-1">
                          <div className="flex items-center text-xs text-muted-foreground">
                            <Phone className="mr-1.5 h-3 w-3" />
                            {c.phone}
                          </div>
                          <div className="flex items-center text-xs text-muted-foreground">
                            <Mail className="mr-1.5 h-3 w-3" />
                            {c.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <CaseStatusBadge status={c.status} />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(c.updatedAt), "MMM d, h:mm a")}
                      </TableCell>
                      <TableCell className="text-right pr-4">
                        <Button size="sm" asChild>
                          <Link href={`/agent/cases/${c.id}`}>Work Case</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </Layout>
  );
}
