import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Flag, X } from "lucide-react";

const REPORT_TYPES = [
  { value: 'spam', label: 'Spam' },
  { value: 'harassment', label: 'Harassment' },
  { value: 'inappropriate_content', label: 'Inappropriate Content' },
  { value: 'fake_profile', label: 'Fake Profile' },
  { value: 'other', label: 'Other' },
];

export default function ReportButton({ reportedUserId, reportedUserName, showId, messageId }) {
  const [showModal, setShowModal] = useState(false);
  const [reportType, setReportType] = useState('spam');
  const [description, setDescription] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(setCurrentUser).catch(() => {});
  }, []);

  const submitReportMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.Report.create({
        reporter_id: currentUser.id,
        reporter_name: currentUser.full_name,
        reported_user_id: reportedUserId,
        reported_user_name: reportedUserName,
        report_type: reportType,
        description,
        related_show_id: showId,
        related_message_id: messageId,
        status: 'pending'
      });
    },
    onSuccess: () => {
      alert('Report submitted. Our moderation team will review it.');
      setShowModal(false);
      setDescription('');
    },
  });

  if (!currentUser) return null;

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        title="Report message"
        className="p-1 rounded text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition-colors"
      >
        <Flag className="w-3.5 h-3.5" />
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <Card className="bg-gradient-to-br from-gray-900 to-black border-red-500 max-w-lg w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Report User</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowModal(false)}>
                <X className="w-6 h-6 text-white" />
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-400 mb-2">Reporting: {reportedUserName}</p>
              </div>

              <div>
                <label className="text-white mb-2 block">Reason</label>
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger className="bg-black/40 border-red-500/20 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {REPORT_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-white mb-2 block">Description</label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Please provide details about this report..."
                  className="bg-black/40 border-red-500/20 text-white h-32"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => submitReportMutation.mutate()}
                disabled={!description.trim() || submitReportMutation.isPending}
                className="bg-red-500 hover:bg-blue-600"
              >
                <Flag className="w-4 h-4 mr-2" />
                Submit Report
              </Button>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}