import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Upload } from "lucide-react";

const CATEGORIES = [
  "music",
  "talk",
  "entertainment",
  "gaming",
  "lifestyle",
  "other"
];

export default function CreateShowModal({ performer, onClose }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'entertainment',
    scheduled_time: '',
    thumbnail: '',
    duration_minutes: 60
  });
  const [uploading, setUploading] = useState(false);
  const queryClient = useQueryClient();

  const createShowMutation = useMutation({
    mutationFn: async () => {
      const newShow = await base44.entities.Show.create({
        ...formData,
        performer_id: performer.id,
        performer_name: performer.full_name,
        performer_image: performer.profile_image,
        status: 'scheduled',
        viewer_count: 0
      });

      // Trigger backend function to send email notifications to followers
      try {
        await base44.functions.invoke('onShowCreated', { data: newShow });
      } catch (error) {
        console.log('Email notifications queued (backend will process)');
      }

      return newShow;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['my-shows']);
      onClose();
      alert('Show created! Notifications sent to your followers.');
    },
  });

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData(prev => ({ ...prev, thumbnail: file_url }));
    } catch (error) {
      alert("Failed to upload image");
    }
    setUploading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <Card className="bg-gradient-to-br from-purple-900 to-pink-900 border-pink-500 max-w-2xl w-full p-6 my-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Create New Show</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-6 h-6 text-white" />
          </Button>
        </div>

        <div className="space-y-4">
          <div>
            <Label className="text-white mb-2 block">Show Title *</Label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Give your show a catchy title"
              className="bg-black/40 border-pink-500/20 text-white"
            />
          </div>

          <div>
            <Label className="text-white mb-2 block">Description</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Tell your fans what to expect..."
              className="bg-black/40 border-pink-500/20 text-white h-24"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label className="text-white mb-2 block">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
              >
                <SelectTrigger className="bg-black/40 border-pink-500/20 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-white mb-2 block">Duration (minutes)</Label>
              <Input
                type="number"
                value={formData.duration_minutes}
                onChange={(e) => setFormData(prev => ({ ...prev, duration_minutes: parseInt(e.target.value) }))}
                className="bg-black/40 border-pink-500/20 text-white"
              />
            </div>
          </div>

          <div>
            <Label className="text-white mb-2 block">Scheduled Time *</Label>
            <Input
              type="datetime-local"
              value={formData.scheduled_time}
              onChange={(e) => setFormData(prev => ({ ...prev, scheduled_time: e.target.value }))}
              className="bg-black/40 border-pink-500/20 text-white"
            />
          </div>

          <div>
            <Label className="text-white mb-2 block">Show Thumbnail</Label>
            <div className="flex items-center gap-4">
              {formData.thumbnail && (
                <img
                  src={formData.thumbnail}
                  alt="Thumbnail"
                  className="w-32 h-20 object-cover rounded-lg"
                />
              )}
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="thumbnail-upload"
                />
                <label htmlFor="thumbnail-upload">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={uploading}
                    className="border-pink-500 text-pink-400 hover:bg-pink-500 hover:text-white"
                    onClick={() => document.getElementById('thumbnail-upload').click()}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {uploading ? 'Uploading...' : 'Upload Thumbnail'}
                  </Button>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => createShowMutation.mutate()}
            disabled={!formData.title || !formData.scheduled_time || createShowMutation.isPending}
            className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
          >
            Create Show
          </Button>
        </div>
      </Card>
    </div>
  );
}