import React, { useState } from "react";
import { Link, useParams } from "wouter";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  useGetCase, 
  getGetCaseQueryKey,
  useUpdateCase,
  useAddFollowUp,
  UpdateCaseBodyStatus
} from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { CaseStatusBadge } from "@/components/case-status-badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ArrowLeft, User, Phone, Mail, ClipboardList, Clock, MessageSquarePlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

const followUpSchema = z.object({
  followUpDate: z.string().min(1, "Date is required"),
  remarks: z.string().min(1, "Remarks are required"),
});

type FollowUpFormValues = z.infer<typeof followUpSchema>;

export default function AgentCaseDetail() {
  const { id } = useParams<{ id: string }>();
  const caseId = parseInt(id, 10);
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: caseData, isLoading } = useGetCase(caseId, {
    query: {
      enabled: !!caseId,
      queryKey: getGetCaseQueryKey(caseId)
    }
  });

  const updateCaseMutation = useUpdateCase();
  const addFollowUpMutation = useAddFollowUp();

  const form = useForm<FollowUpFormValues>({
    resolver: zodResolver(followUpSchema),
    defaultValues: {
      followUpDate: new Date().toISOString().slice(0, 16), // YYYY-MM-DDThh:mm
      remarks: "",
    },
  });

  const handleStatusChange = (status: string) => {
    updateCaseMutation.mutate(
      { id: caseId, data: { status: status as UpdateCaseBodyStatus } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCaseQueryKey(caseId) });
          toast({ title: "Status Updated", description: `Case status changed to ${status}.` });
        },
        onError: () => {
          toast({ variant: "destructive", title: "Error", description: "Failed to update status." });
        }
      }
    );
  };

  const onSubmitFollowUp = (data: FollowUpFormValues) => {
    addFollowUpMutation.mutate(
      { id: caseId, data: { followUpDate: new Date(data.followUpDate).toISOString(), remarks: data.remarks } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCaseQueryKey(caseId) });
          toast({ title: "Follow-up Added", description: "Your interaction has been recorded." });
          form.reset({
            followUpDate: new Date().toISOString().slice(0, 16),
            remarks: "",
          });
        },
        onError: (err: any) => {
          toast({ variant: "destructive", title: "Error", description: err.error || "Failed to add follow-up." });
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

  // Security check: an agent should ideally only see their own cases, but UI can block them too
  const isMine = caseData.assignedTo === user?.id;

  return (
    <Layout>
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Button variant="ghost" size="sm" asChild className="-ml-4 mb-2 text-muted-foreground">
            <Link href="/agent">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to My Cases
            </Link>
          </Button>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">{caseData.clientName}</h1>
            <CaseStatusBadge status={caseData.status} />
          </div>
          <p className="text-muted-foreground text-sm mt-1">Case ID: #{caseData.id}</p>
        </div>
        
        {isMine && (
          <div className="flex items-center gap-2">
            <div className="flex items-center space-x-2 bg-muted/50 p-1 rounded-md border border-border">
              <span className="text-sm font-medium pl-2 text-muted-foreground">Update Status:</span>
              <Select 
                value={caseData.status} 
                onValueChange={handleStatusChange}
                disabled={updateCaseMutation.isPending}
              >
                <SelectTrigger className="h-9 w-[180px] bg-background">
                  <SelectValue placeholder="Change Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="interested">Interested</SelectItem>
                  <SelectItem value="not_interested">Not Interested</SelectItem>
                  <SelectItem value="not_picking">Not Picking Call</SelectItem>
                  <SelectItem value="converted">Converted</SelectItem>
                  <SelectItem value="not_converted">Not Converted</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </div>

      {!isMine && (
        <div className="bg-destructive/10 text-destructive border border-destructive/20 p-4 rounded-md mb-6">
          You are viewing a case that is not assigned to you. You may not be able to modify it.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card className="shadow-sm border-border">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center">
                <User className="mr-2 h-5 w-5 text-primary" />
                Contact Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Phone</p>
                  <p className="text-sm text-foreground">{caseData.phone}</p>
                  <Button variant="link" className="h-auto p-0 text-xs mt-1" asChild>
                    <a href={`tel:${caseData.phone}`}>Call Now</a>
                  </Button>
                </div>
              </div>
              <Separator />
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Email</p>
                  <p className="text-sm text-foreground break-all">{caseData.email}</p>
                  <Button variant="link" className="h-auto p-0 text-xs mt-1" asChild>
                    <a href={`mailto:${caseData.email}`}>Send Email</a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-border">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center">
                <ClipboardList className="mr-2 h-5 w-5 text-primary" />
                Admin Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm whitespace-pre-wrap bg-muted/30 p-3 rounded-md border border-border min-h-[100px]">
                {caseData.notes || <span className="text-muted-foreground italic">No initial notes provided by admin.</span>}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {isMine && (
            <Card className="shadow-sm border-border border-primary/20 bg-primary/5">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-lg text-primary">
                  <MessageSquarePlus className="mr-2 h-5 w-5" />
                  Add Interaction Note
                </CardTitle>
                <CardDescription>Log your call or email with the client</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmitFollowUp)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="remarks"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Remarks / Call Summary</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Discussed requirements, client requested a callback tomorrow..." 
                              className="min-h-[100px] bg-background"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="flex flex-col sm:flex-row gap-4 items-end">
                      <FormField
                        control={form.control}
                        name="followUpDate"
                        render={({ field }) => (
                          <FormItem className="w-full sm:flex-1">
                            <FormLabel>Interaction Date & Time</FormLabel>
                            <FormControl>
                              <Input 
                                type="datetime-local" 
                                className="bg-background"
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button 
                        type="submit" 
                        className="w-full sm:w-auto"
                        disabled={addFollowUpMutation.isPending}
                      >
                        {addFollowUpMutation.isPending ? "Saving..." : "Save Note"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          )}

          <Card className="shadow-sm border-border">
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <Clock className="mr-2 h-5 w-5 text-primary" />
                History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(!caseData.followUps || caseData.followUps.length === 0) ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground text-sm">No interactions recorded yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {caseData.followUps.map((followUp) => (
                    <div key={followUp.id} className="bg-card border border-border p-4 rounded-lg shadow-sm flex gap-4">
                      <div className="flex-shrink-0 mt-1">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="h-4 w-4 text-primary" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2">
                          <span className="font-bold text-sm">Follow-up Recorded</span>
                          <span className="text-xs font-medium text-muted-foreground">
                            Interaction: {format(new Date(followUp.followUpDate), "MMM d, yyyy h:mm a")}
                          </span>
                        </div>
                        <p className="text-sm text-foreground whitespace-pre-wrap">{followUp.remarks}</p>
                        <div className="mt-3 pt-3 border-t border-border/50 text-xs text-muted-foreground">
                          Logged on {format(new Date(followUp.createdAt), "MMM d, yyyy h:mm a")}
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
