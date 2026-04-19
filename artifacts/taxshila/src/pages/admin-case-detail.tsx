import React from "react";
import { Link, useParams } from "wouter";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useGetCase, 
  getGetCaseQueryKey,
  useListUsers,
  useAssignCase,
  useDeleteCase
} from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { CaseStatusBadge } from "@/components/case-status-badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, User, Phone, Mail, Calendar, ClipboardList, Clock, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function AdminCaseDetail() {
  const { id } = useParams<{ id: string }>();
  const caseId = parseInt(id, 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = React.useState<any>();

  const { data: caseData, isLoading } = useGetCase(caseId, {
    query: {
      enabled: !!caseId,
      queryKey: getGetCaseQueryKey(caseId)
    }
  });

  const { data: agents = [] } = useListUsers();
  const agentList = agents.filter(a => a.role === "agent");

  const assignCaseMutation = useAssignCase();
  const deleteCaseMutation = useDeleteCase();

  const handleAssign = (agentId: string) => {
    const assignId = agentId === "unassigned" ? null : Number(agentId);
    assignCaseMutation.mutate(
      { id: caseId, data: { agentId: assignId } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCaseQueryKey(caseId) });
          toast({ title: "Agent Assigned", description: "Case assignment updated successfully." });
        },
        onError: () => {
          toast({ variant: "destructive", title: "Error", description: "Failed to assign agent." });
        }
      }
    );
  };

  const handleDelete = () => {
    deleteCaseMutation.mutate(
      { id: caseId },
      {
        onSuccess: () => {
          toast({ title: "Case Deleted", description: "Case has been removed from the system." });
          // Note: wouter's useLocation hook does not provide setLocation if not destructured properly above,
          // but we can use window.location as fallback or just use the Link pattern
          window.location.href = "/cases";
        },
        onError: (err: any) => {
          toast({ variant: "destructive", title: "Error", description: err.error || "Failed to delete case." });
        }
      }
    );
  };

  if (isLoading) {
    return <Layout><div className="flex h-64 items-center justify-center">Loading case details...</div></Layout>;
  }

  if (!caseData) {
    return <Layout><div className="flex h-64 items-center justify-center text-destructive">Case not found</div></Layout>;
  }

  return (
    <Layout>
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Button variant="ghost" size="sm" asChild className="-ml-4 mb-2 text-muted-foreground">
            <Link href="/cases">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Cases
            </Link>
          </Button>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">{caseData.clientName}</h1>
            <CaseStatusBadge status={caseData.status} />
          </div>
          <p className="text-muted-foreground text-sm mt-1">Case ID: #{caseData.id}</p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex items-center space-x-2 bg-muted/50 p-1 rounded-md border border-border">
            <span className="text-sm font-medium pl-2 text-muted-foreground">Assignee:</span>
            <Select 
              value={caseData.assignedTo?.toString() || "unassigned"} 
              onValueChange={handleAssign}
              disabled={assignCaseMutation.isPending}
            >
              <SelectTrigger className="h-8 w-[160px] bg-background">
                <SelectValue placeholder="Assign Agent" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unassigned" className="text-muted-foreground italic">Unassigned</SelectItem>
                {agentList.map(agent => (
                  <SelectItem key={agent.id} value={agent.id.toString()}>
                    {agent.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="icon">
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Case</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this case? This action cannot be undone and will remove all associated follow-ups.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-6">
          <Card className="shadow-sm border-border">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center">
                <User className="mr-2 h-5 w-5 text-primary" />
                Client Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Phone</p>
                  <p className="text-sm text-foreground">{caseData.phone}</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Email</p>
                  <p className="text-sm text-foreground break-all">{caseData.email}</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-start gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Created</p>
                  <p className="text-sm text-foreground">{format(new Date(caseData.createdAt), "MMM d, yyyy h:mm a")}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-border">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center">
                <ClipboardList className="mr-2 h-5 w-5 text-primary" />
                Initial Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm whitespace-pre-wrap bg-muted/30 p-3 rounded-md border border-border min-h-[100px]">
                {caseData.notes || <span className="text-muted-foreground italic">No initial notes provided.</span>}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card className="shadow-sm border-border h-full">
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <Clock className="mr-2 h-5 w-5 text-primary" />
                Activity & Follow-ups
              </CardTitle>
              <CardDescription>Chronological history of interactions</CardDescription>
            </CardHeader>
            <CardContent>
              {(!caseData.followUps || caseData.followUps.length === 0) ? (
                <div className="text-center py-12 bg-muted/20 rounded-md border border-dashed border-border">
                  <p className="text-muted-foreground text-sm">No follow-ups recorded yet.</p>
                  <p className="text-muted-foreground text-xs mt-1">Agents will add notes here when they interact with the client.</p>
                </div>
              ) : (
                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                  {caseData.followUps.map((followUp, index) => (
                    <div key={followUp.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border border-primary bg-background shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10 text-primary">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-card border border-border p-4 rounded-lg shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-sm text-primary">Follow-up</span>
                          <span className="text-xs font-medium text-muted-foreground">
                            {format(new Date(followUp.followUpDate), "MMM d, yyyy")}
                          </span>
                        </div>
                        <p className="text-sm text-foreground whitespace-pre-wrap">{followUp.remarks}</p>
                        <div className="mt-3 pt-3 border-t border-border/50 flex justify-between items-center text-xs text-muted-foreground">
                          <span>Recorded on {format(new Date(followUp.createdAt), "MMM d, h:mm a")}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
