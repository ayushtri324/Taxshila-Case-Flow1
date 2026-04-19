import React from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateCase } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, UserPlus } from "lucide-react";

const caseSchema = z.object({
  clientName: z.string().min(1, "Client name is required"),
  phone: z.string().min(1, "Phone number is required"),
  email: z.string().email("Please enter a valid email"),
  notes: z.string().optional(),
});

type CaseFormValues = z.infer<typeof caseSchema>;

export default function NewCase() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createCaseMutation = useCreateCase();

  const form = useForm<CaseFormValues>({
    resolver: zodResolver(caseSchema),
    defaultValues: {
      clientName: "",
      phone: "",
      email: "",
      notes: "",
    },
  });

  function onSubmit(data: CaseFormValues) {
    createCaseMutation.mutate(
      { data },
      {
        onSuccess: (newCase) => {
          toast({
            title: "Case Created",
            description: `${newCase.clientName} has been added successfully.`,
          });
          setLocation("/cases");
        },
        onError: (err: any) => {
          toast({
            variant: "destructive",
            title: "Error creating case",
            description: err.error || "Please try again.",
          });
        },
      }
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <Button variant="ghost" size="sm" asChild className="-ml-4 mb-2 text-muted-foreground">
          <Link href="/cases">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Cases
          </Link>
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">New Case</h1>
        <p className="text-muted-foreground">Enter client details to create a new case file</p>
      </div>

      <Card className="max-w-2xl shadow-sm border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-primary" />
            Client Information
          </CardTitle>
          <CardDescription>All fields except notes are required.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="clientName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Client Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="john@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="+1 (555) 000-0000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Initial Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Add any initial background or requirements here..." 
                        className="min-h-[120px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end pt-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="mr-2"
                  onClick={() => setLocation("/cases")}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createCaseMutation.isPending}
                >
                  {createCaseMutation.isPending ? "Creating..." : "Create Case"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </Layout>
  );
}
