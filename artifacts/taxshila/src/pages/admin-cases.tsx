import React, { useState, useEffect } from "react";
import { Link, useSearch } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  useListCases,
  getListCasesQueryKey,
  useListUsers,
  useAssignCase,
} from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/layout";
import { CaseStatusBadge } from "@/components/case-status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, PlusCircle, Filter, ChevronDown, ChevronUp, CalendarDays } from "lucide-react";

type Tab = "all" | "interested" | "not_picking";

export default function AdminCases() {
  const { user } = useAuth();
  const searchStr = useSearch();

  const queryClient = useQueryClient();
  const assignCaseMutation = useAssignCase();

  // Read tab from URL query param
  const urlParams = new URLSearchParams(searchStr);
  const urlTab = (urlParams.get("tab") as Tab) || "all";
  const urlStatus = urlParams.get("status") || "all";

  const [activeTab, setActiveTab] = useState<Tab>(urlTab);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(urlTab === "all" ? urlStatus : "all");
  const [agentFilter, setAgentFilter] = useState<string>("all");
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

  // Sync tab from URL on mount
  useEffect(() => {
    setActiveTab(urlTab);
    if (urlTab === "all" && urlStatus !== "all") {
      setStatusFilter(urlStatus);
    }
  }, []);

  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Determine API status filter based on active tab
  const apiStatus =
    activeTab === "interested"
      ? "interested"
      : activeTab === "not_picking"
      ? "not_picking"
      : statusFilter !== "all"
      ? statusFilter
      : null;

  const { data: cases = [], isLoading } = useListCases({
    search: debouncedSearch || null,
    status: apiStatus,
    agentId: agentFilter !== "all" ? Number(agentFilter) : null,
  });

  const { data: agents = [] } = useListUsers();
  const agentList = agents.filter((a) => a.role === "agent");

  const handleAssign = (caseId: number, agentId: string) => {
    const id = agentId === "unassigned" ? null : Number(agentId);
    assignCaseMutation.mutate(
      { id: caseId, data: { agentId: id } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListCasesQueryKey() });
        },
      }
    );
  };

  const toggleRow = (id: number) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const tabs: { key: Tab; label: string; color: string }[] = [
    { key: "all", label: "All Cases", color: "" },
    { key: "interested", label: "Interested Clients", color: "text-green-600" },
    { key: "not_picking", label: "Not Picking", color: "text-amber-600" },
  ];

  const isNotPickingTab = activeTab === "not_picking";

  return (
    <Layout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Cases</h1>
          <p className="text-muted-foreground">Manage and assign client cases</p>
        </div>
        <Button asChild>
          <Link href="/cases/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            New Case
          </Link>
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-5 border-b border-border">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => { setActiveTab(t.key); setStatusFilter("all"); setExpandedRows(new Set()); }}
            className={`px-4 py-2.5 text-sm font-medium rounded-t-md transition-colors ${
              activeTab === t.key
                ? `border border-b-background border-border -mb-px bg-background ${t.color || "text-foreground"}`
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
            {activeTab === t.key && cases.length > 0 && (
              <span className="ml-2 text-xs bg-muted text-muted-foreground rounded-full px-1.5 py-0.5">
                {cases.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Filters */}
      <Card className="mb-6 shadow-sm border-border">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by name, email or phone..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-4 w-full md:w-auto">
              {activeTab === "all" && (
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
              )}
              <Select value={agentFilter} onValueChange={setAgentFilter}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Filter Agent" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Agents</SelectItem>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {agentList.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id.toString()}>
                      {agent.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="shadow-sm border-border">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client Details</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned Agent</TableHead>
                <TableHead>Created</TableHead>
                {isNotPickingTab && <TableHead>Follow-ups</TableHead>}
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={isNotPickingTab ? 6 : 5} className="h-24 text-center text-muted-foreground">
                    Loading cases...
                  </TableCell>
                </TableRow>
              ) : cases.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={isNotPickingTab ? 6 : 5} className="h-24 text-center text-muted-foreground">
                    No cases found.
                  </TableCell>
                </TableRow>
              ) : (
                cases.map((c) => {
                  const isExpanded = expandedRows.has(c.id);
                  const followUps = c.followUps ?? [];
                  return (
                    <React.Fragment key={c.id}>
                      <TableRow className="hover:bg-muted/50 transition-colors">
                        <TableCell>
                          <div className="font-medium text-foreground">{c.clientName}</div>
                          <div className="text-sm text-muted-foreground">{c.email}</div>
                          <div className="text-sm text-muted-foreground">{c.phone}</div>
                        </TableCell>
                        <TableCell>
                          <CaseStatusBadge status={c.status} />
                        </TableCell>
                        <TableCell>
                          <Select
                            value={c.assignedTo?.toString() || "unassigned"}
                            onValueChange={(val) => handleAssign(c.id, val)}
                            disabled={assignCaseMutation.isPending}
                          >
                            <SelectTrigger className="h-8 w-[160px] text-xs">
                              <SelectValue placeholder="Assign Agent" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="unassigned" className="text-muted-foreground italic">
                                Unassigned
                              </SelectItem>
                              {agentList.map((agent) => (
                                <SelectItem key={agent.id} value={agent.id.toString()}>
                                  {agent.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {format(new Date(c.createdAt), "MMM d, yyyy")}
                        </TableCell>
                        {isNotPickingTab && (
                          <TableCell>
                            {followUps.length === 0 ? (
                              <span className="text-xs text-muted-foreground italic">No follow-ups</span>
                            ) : (
                              <button
                                onClick={() => toggleRow(c.id)}
                                className="flex items-center gap-1 text-xs text-primary hover:underline"
                              >
                                <Badge variant="secondary">{followUps.length}</Badge>
                                {isExpanded ? (
                                  <ChevronUp className="h-3.5 w-3.5" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5" />
                                )}
                              </button>
                            )}
                          </TableCell>
                        )}
                        <TableCell className="text-right">
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/cases/${c.id}`}>View Details</Link>
                          </Button>
                        </TableCell>
                      </TableRow>

                      {/* Inline follow-up history for Not Picking tab */}
                      {isNotPickingTab && isExpanded && followUps.length > 0 && (
                        <TableRow className="bg-muted/30 border-l-2 border-amber-400">
                          <TableCell colSpan={6} className="py-0">
                            <div className="py-3 px-2">
                              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                                Follow-up History
                              </p>
                              <div className="space-y-2">
                                {[...followUps].reverse().map((f, idx) => (
                                  <div key={f.id} className="flex gap-3 items-start">
                                    <div className="mt-0.5 flex-shrink-0 w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                                      <CalendarDays className="h-3.5 w-3.5 text-amber-600" />
                                    </div>
                                    <div className="flex-1 bg-background rounded-md border border-border px-3 py-2">
                                      <div className="flex items-center gap-2 mb-0.5">
                                        <span className="text-xs font-medium">{f.followUpDate}</span>
                                        {idx === 0 && (
                                          <Badge variant="outline" className="text-[10px] px-1 py-0 h-4">Latest</Badge>
                                        )}
                                      </div>
                                      <p className="text-sm text-muted-foreground">{f.remarks || <em>No remarks</em>}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </Layout>
  );
}
