import React, { useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, X, ExternalLink, Clock, UserCheck, FileText } from "lucide-react";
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

const PROFILE_COMPLETENESS_FIELDS = ["profile_image", "bio", "category", "social_links", "cover_image"];

function getCompleteness(user) {
  const filled = PROFILE_COMPLETENESS_FIELDS.filter(f => {
    const val = user[f];
    if (Array.isArray(val)) return val.length > 0;
    return !!val;
  }).length;
  return Math.round((filled / PROFILE_COMPLETENESS_FIELDS.length) * 100);
}

function ApplicationRow({ performer, onApprove, onReject }) {
  const completeness = getCompleteness(performer);
  const appliedDate = performer.created_date
    ? new Date(performer.created_date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    : "—";

  return (
    <Card className="bg-black/40 border-amber-500/30 p-4 hover:border-amber-500/50 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Performer info */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <img
            src={performer.profile_image || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"}
            alt={performer.full_name}
            className="w-12 h-12 rounded-lg object-cover flex-shrink-0 ring-2 ring-amber-500/20"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-white font-semibold truncate">{performer.full_name}</p>
              <Badge variant="outline" className="border-amber-500/40 text-amber-400 text-xs flex items-center gap-1">
                <Clock className="w-3 h-3" /> Applied {appliedDate}
              </Badge>
            </div>
            <p className="text-xs text-gray-400 truncate mt-0.5">{performer.email}</p>
            {/* Profile completeness bar */}
            <div className="flex items-center gap-2 mt-2">
              <div className="flex-1 max-w-[160px] h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${completeness >= 80 ? "bg-green-500" : completeness >= 50 ? "bg-yellow-500" : "bg-red-500"}`}
                  style={{ width: `${completeness}%` }}
                />
              </div>
              <span className="text-xs text-gray-400 flex items-center gap-1 flex-shrink-0">
                <FileText className="w-3 h-3" /> {completeness}% complete
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <Link to={createPageUrl(`PerformerProfile?id=${performer.id}`)}>
            <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white">
              <ExternalLink className="w-3.5 h-3.5 mr-1" /> View
            </Button>
          </Link>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onReject(performer)}
            className="border-red-500/40 text-red-400 hover:bg-blue-600/10"
          >
            <X className="w-3.5 h-3.5 mr-1" /> Reject
          </Button>
          <Button
            size="sm"
            onClick={() => onApprove(performer)}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <CheckCircle className="w-3.5 h-3.5 mr-1" /> Approve
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default function PendingApplications({ performers, currentAdminEmail }) {
  const queryClient = useQueryClient();

  // Pending = performers who are NOT verified yet (active applications awaiting review)
  const pending = useMemo(
    () => performers.filter(p => p.is_performer && !p.is_verified),
    [performers]
  );

  const updatePerformerMutation = useMutation({
    mutationFn: async ({ user, updates, isVerified }) => {
      await base44.entities.User.update(user.id, updates);
      // Send automated email notification about the verification status change
      try {
        await base44.functions.invoke("notifyVerificationStatus", {
          performer_id: user.id,
          is_verified: isVerified,
          performer_name: user.full_name,
          performer_email: user.email,
        });
      } catch (err) {
        console.error("Failed to send verification email:", err);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-users"]);
    },
  });

  const handleApprove = (performer) => {
    updatePerformerMutation.mutate({
      user: performer,
      updates: { is_verified: true },
      isVerified: true,
    });
  };

  const [pendingReject, setPendingReject] = useState(null);

  const handleReject = (performer) => {
    setPendingReject(performer);
  };

  const confirmReject = () => {
    if (!pendingReject) return;
    const performer = pendingReject;
    setPendingReject(null);
    updatePerformerMutation.mutate({
      user: performer,
      updates: { is_verified: false, is_performer: false },
      isVerified: false,
    });
    toast.success(`${performer.full_name}'s application has been rejected.`);
  };

  if (pending.length === 0) {
    return (
      <Card className="bg-green-500/5 border-green-500/20 p-8 text-center">
        <div className="w-14 h-14 mx-auto mb-3 bg-green-500/20 rounded-full flex items-center justify-center">
          <UserCheck className="w-7 h-7 text-green-400" />
        </div>
        <h3 className="text-white font-semibold mb-1">No pending applications</h3>
        <p className="text-gray-400 text-sm">All performer applications have been reviewed.</p>
      </Card>
    );
  }

  return (
    <div>
      <AlertDialog open={!!pendingReject} onOpenChange={(open) => !open && setPendingReject(null)}>
        <AlertDialogContent className="bg-[#1a1a1a] border-red-500/40">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Reject application?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              {pendingReject?.full_name} will lose performer status and need to reapply.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 text-gray-300">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmReject}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Reject
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            Pending Applications
            <Badge className="bg-amber-500 text-white">{pending.length}</Badge>
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Review, approve, or reject performer applications in one place.
          </p>
        </div>
      </div>
      <div className="space-y-3">
        {pending.map(performer => (
          <ApplicationRow
            key={performer.id}
            performer={performer}
            onApprove={handleApprove}
            onReject={handleReject}
          />
        ))}
      </div>
    </div>
  );
}