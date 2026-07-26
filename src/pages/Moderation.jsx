import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  AlertTriangle, 
  Ban, 
  CheckCircle, 
  XCircle, 
  Shield,
  Flag
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";

export default function Moderation() {
  const [currentUser, setCurrentUser] = useState(null);
  const queryClient = useQueryClient();
  const [promptDialog, setPromptDialog] = useState(null);
  const [promptInput, setPromptInput] = useState("");

  useEffect(() => {
    base44.auth.me().then(user => {
      if (user.role !== 'admin') {
        toast.error("You need to be an admin to access this page");
        window.location.href = "/";
      }
      setCurrentUser(user);
    }).catch(() => base44.auth.redirectToLogin());
  }, []);

  const { data: reports } = useQuery({
    queryKey: ['reports'],
    queryFn: () => base44.entities.Report.list('-created_date'),
    initialData: [],
  });

  const { data: bannedUsers } = useQuery({
    queryKey: ['banned-users'],
    queryFn: () => base44.entities.BannedUser.filter({ is_active: true }),
    initialData: [],
  });

  const updateReportMutation = useMutation({
    mutationFn: async ({ reportId, status, notes }) => {
      await base44.entities.Report.update(reportId, {
        status,
        moderator_notes: notes
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['reports']);
    },
  });

  const banUserMutation = useMutation({
    mutationFn: async ({ userId, userName, userEmail, reason, banType }) => {
      const bannedUntil = banType === 'temporary' 
        ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days
        : null;

      await base44.entities.BannedUser.create({
        user_id: userId,
        user_name: userName,
        user_email: userEmail,
        banned_by: currentUser.email,
        reason,
        ban_type: banType,
        banned_until: bannedUntil,
        is_active: true
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['banned-users']);
      toast.success('User banned successfully');
    },
  });

  const unbanUserMutation = useMutation({
    mutationFn: async (banId) => {
      await base44.entities.BannedUser.update(banId, {
        is_active: false
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['banned-users']);
      toast.success('User unbanned successfully');
    },
  });

  const pendingReports = reports.filter(r => r.status === 'pending');
  const reviewedReports = reports.filter(r => r.status !== 'pending');

  if (!currentUser) return null;

  return (
    <div className="min-h-screen py-8">
      <AlertDialog open={!!promptDialog} onOpenChange={(open) => !open && setPromptDialog(null)}>
        <AlertDialogContent className="bg-[#1a1a1a] border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">{promptDialog?.title}</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p className="text-gray-400">{promptDialog?.label}</p>
                <Input
                  autoFocus
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  className="bg-black/40 border-white/10 text-white"
                />
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 text-gray-300">Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={!promptInput.trim()}
              onClick={() => {
                promptDialog?.onConfirm(promptInput.trim());
                setPromptDialog(null);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {promptDialog?.confirmLabel}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-2">
            <Shield className="w-10 h-10 text-red-400" />
            Moderation Dashboard
          </h1>
          <p className="text-gray-300">Review reports and manage user safety</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500/20 to-blue-500/5 border-red-500/20 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-1">Pending Reports</p>
                <p className="text-4xl font-bold text-white">{pendingReports.length}</p>
              </div>
              <AlertTriangle className="w-12 h-12 text-red-500 opacity-50" />
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500/20 to-orange-500/5 border-orange-500/20 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-1">Total Reports</p>
                <p className="text-4xl font-bold text-white">{reports.length}</p>
              </div>
              <Flag className="w-12 h-12 text-orange-500 opacity-50" />
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500/20 to-purple-500/5 border-purple-500/20 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-1">Banned Users</p>
                <p className="text-4xl font-bold text-white">{bannedUsers.length}</p>
              </div>
              <Ban className="w-12 h-12 text-purple-500 opacity-50" />
            </div>
          </Card>
        </div>

        <Tabs defaultValue="pending" className="mb-8">
          <TabsList className="bg-black/40 border-pink-500/20 mb-6">
            <TabsTrigger value="pending">
              Pending Reports
              {pendingReports.length > 0 && (
                <Badge className="ml-2 bg-red-500">{pendingReports.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="reviewed">Reviewed</TabsTrigger>
            <TabsTrigger value="banned">Banned Users</TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            <div className="space-y-4">
              {pendingReports.map((report) => (
                <Card key={report.id} className="bg-black/40 border-red-500/40 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className="bg-red-500">{report.report_type.replace(/_/g, ' ')}</Badge>
                        <span className="text-sm text-gray-400">
                          {new Date(report.created_date).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-lg font-semibold text-white mb-2">
                        Report against: {report.reported_user_name}
                      </p>
                      <p className="text-gray-300 mb-2">
                        Reported by: {report.reporter_name}
                      </p>
                      <p className="text-gray-400">{report.description}</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      size="sm"
                      onClick={() => {
                        setPromptInput("");
                        setPromptDialog({
                          title: "Take Action",
                          label: "Add notes for this action:",
                          confirmLabel: "Submit",
                          onConfirm: (notes) => {
                            updateReportMutation.mutate({
                              reportId: report.id,
                              status: 'action_taken',
                              notes
                            });
                            toast.success("Action taken on report.");
                          }
                        });
                      }}
                      className="bg-orange-500 hover:bg-orange-600"
                    >
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      Take Action
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setPromptInput("");
                        setPromptDialog({
                          title: "Ban User",
                          label: "Reason for ban:",
                          confirmLabel: "Ban User",
                          onConfirm: (reason) => {
                            banUserMutation.mutate({
                              userId: report.reported_user_id,
                              userName: report.reported_user_name,
                              userEmail: report.reported_user_id + '@email.com',
                              reason,
                              banType: 'temporary'
                            });
                            updateReportMutation.mutate({
                              reportId: report.id,
                              status: 'action_taken',
                              notes: `User banned: ${reason}`
                            });
                          }
                        });
                      }}
                      className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                    >
                      <Ban className="w-4 h-4 mr-2" />
                      Ban User
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        updateReportMutation.mutate({
                          reportId: report.id,
                          status: 'dismissed',
                          notes: 'No action needed'
                        });
                      }}
                      className="border-gray-500 text-gray-400 hover:bg-gray-500 hover:text-white"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Dismiss
                    </Button>
                  </div>
                </Card>
              ))}
              {pendingReports.length === 0 && (
                <Card className="bg-black/40 border-green-500/20 p-12">
                  <div className="text-center">
                    <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">All Clear!</h3>
                    <p className="text-gray-400">No pending reports to review</p>
                  </div>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="reviewed">
            <div className="space-y-4">
              {reviewedReports.map((report) => (
                <Card key={report.id} className="bg-black/40 border-gray-500/20 p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={
                          report.status === 'action_taken' ? 'bg-orange-500' :
                          report.status === 'dismissed' ? 'bg-gray-500' : 'bg-blue-500'
                        }>
                          {report.status.replace(/_/g, ' ')}
                        </Badge>
                        <Badge variant="outline">{report.report_type.replace(/_/g, ' ')}</Badge>
                        <span className="text-sm text-gray-400">
                          {new Date(report.created_date).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-white mb-2">
                        <span className="font-semibold">{report.reported_user_name}</span> reported by {report.reporter_name}
                      </p>
                      {report.moderator_notes && (
                        <p className="text-sm text-gray-400 italic">
                          Moderator notes: {report.moderator_notes}
                        </p>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="banned">
            <div className="space-y-4">
              {bannedUsers.map((ban) => (
                <Card key={ban.id} className="bg-black/40 border-red-500/40 p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className="bg-red-500">{ban.ban_type}</Badge>
                        {ban.ban_type === 'temporary' && ban.banned_until && (
                          <span className="text-sm text-gray-400">
                            Until {new Date(ban.banned_until).toLocaleString()}
                          </span>
                        )}
                      </div>
                      <p className="text-lg font-semibold text-white mb-2">{ban.user_name}</p>
                      <p className="text-gray-400 mb-2">Email: {ban.user_email}</p>
                      <p className="text-gray-300 mb-2">Reason: {ban.reason}</p>
                      <p className="text-sm text-gray-500">
                        Banned by: {ban.banned_by} on {new Date(ban.created_date).toLocaleString()}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => unbanUserMutation.mutate(ban.id)}
                      className="border-green-500 text-green-400 hover:bg-green-500 hover:text-white"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Unban
                    </Button>
                  </div>
                </Card>
              ))}
              {bannedUsers.length === 0 && (
                <Card className="bg-black/40 border-gray-500/20 p-12">
                  <div className="text-center">
                    <Shield className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No Banned Users</h3>
                    <p className="text-gray-400">All users are in good standing</p>
                  </div>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}