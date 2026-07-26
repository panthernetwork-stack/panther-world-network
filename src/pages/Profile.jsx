import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Upload, Save, ExternalLink, Sparkles, BadgeCheck, Clock, AlertCircle } from "lucide-react";
import PerformerSetupWizard from "@/components/onboarding/PerformerSetupWizard";
import { createPageUrl } from "@/utils";
import { toast } from "sonner";

export default function Profile() {
  const [currentUser, setCurrentUser] = useState(null);
  const [formData, setFormData] = useState({});
  const [uploading, setUploading] = useState(false);
  const [showPerformerWizard, setShowPerformerWizard] = useState(false);
  const [wasPerformerBefore, setWasPerformerBefore] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(user => {
      setCurrentUser(user);
      setWasPerformerBefore(user.is_performer || false);
      setFormData({
        full_name: user.full_name || '',
        bio: user.bio || '',
        country: user.country || '',
        is_performer: user.is_performer || false,
        profile_image: user.profile_image || '',
        cover_image: user.cover_image || '',
        social_links: user.social_links || {}
      });
    }).catch(() => base44.auth.redirectToLogin());
  }, []);

  const updateProfileMutation = useMutation({
    mutationFn: async () => {
      // Route through the backend function so protected fields (is_verified, role)
      // are stripped server-side — performers can never self-verify.
      await base44.functions.invoke('updateMyProfile', formData);
    },
    onSuccess: () => {
      toast.success("Profile updated successfully!");
      queryClient.invalidateQueries(['user']);
      base44.auth.me().then(setCurrentUser);
      // Show performer wizard if user just enabled performer mode (application is now pending review)
      if (!wasPerformerBefore && formData.is_performer) {
        const wizardDone = localStorage.getItem("pwn_performer_wizard_done");
        if (!wizardDone) setShowPerformerWizard(true);
        toast.info("Your performer application has been submitted for review.");
      }
    },
    onError: () => {
      toast.error("Failed to update profile. Please try again.");
    },
  });

  const handleImageUpload = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData(prev => ({ ...prev, [field]: file_url }));
      toast.success("Image uploaded");
    } catch (error) {
      toast.error("Failed to upload image");
    }
    setUploading(false);
  };

  if (!currentUser) return null;

  return (
    <div className="min-h-screen py-8">

      {showPerformerWizard && (
        <PerformerSetupWizard onDismiss={() => setShowPerformerWizard(false)} />
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">My Profile</h1>
            <p className="text-gray-300">Manage your account settings and preferences</p>
          </div>
          <div className="flex gap-3">
            {currentUser.is_performer && (
              <Link to={createPageUrl(`PerformerProfile?id=${currentUser.id}`)}>
                <Button variant="outline" className="border-purple-500 text-purple-400 hover:bg-purple-500 hover:text-white">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Public Profile
                </Button>
              </Link>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {/* Profile Images */}
          <Card className="bg-black/40 border-pink-500/20 p-6">
            <h2 className="text-xl font-semibold text-white mb-6">Profile Images</h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label className="text-white mb-2 block">Profile Picture</Label>
                <div className="flex items-center gap-4">
                  <img
                    src={formData.profile_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200'}
                    alt="Profile"
                    className="w-24 h-24 rounded-full object-cover"
                  />
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'profile_image')}
                      className="hidden"
                      id="profile-upload"
                    />
                    <label htmlFor="profile-upload">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={uploading}
                        className="border-pink-500 text-pink-400 hover:bg-pink-500 hover:text-white"
                        onClick={() => document.getElementById('profile-upload').click()}
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Upload
                      </Button>
                    </label>
                  </div>
                </div>
              </div>

              {formData.is_performer && (
                <div>
                  <Label className="text-white mb-2 block">Cover Image</Label>
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-24 rounded-lg overflow-hidden">
                      <img
                        src={formData.cover_image || 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=200'}
                        alt="Cover"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, 'cover_image')}
                        className="hidden"
                        id="cover-upload"
                      />
                      <label htmlFor="cover-upload">
                        <Button
                          type="button"
                          variant="outline"
                          disabled={uploading}
                          className="border-purple-500 text-purple-400 hover:bg-purple-500 hover:text-white"
                          onClick={() => document.getElementById('cover-upload').click()}
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          Upload
                        </Button>
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Basic Info */}
          <Card className="bg-black/40 border-pink-500/20 p-6">
            <h2 className="text-xl font-semibold text-white mb-6">Basic Information</h2>
            
            <div className="space-y-4">
              <div>
                <Label className="text-white mb-2 block">Full Name</Label>
                <Input
                  value={formData.full_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                  className="bg-black/40 border-pink-500/20 text-white"
                />
              </div>

              <div>
                <Label className="text-white mb-2 block">Bio</Label>
                <Textarea
                  value={formData.bio}
                  onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Tell us about yourself..."
                  className="bg-black/40 border-pink-500/20 text-white h-24"
                />
              </div>

              <div>
                <Label className="text-white mb-2 block">Country</Label>
                <Input
                  value={formData.country}
                  onChange={(e) => setFormData(prev => ({ ...prev, country: e.target.value }))}
                  placeholder="e.g., United States"
                  className="bg-black/40 border-pink-500/20 text-white"
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-purple-500/10 rounded-lg border border-purple-500/20">
                <div>
                  <Label className="text-white font-semibold">Performer Account</Label>
                  <p className="text-sm text-gray-400 mt-1">
                    Enable this to create and stream shows as a host
                  </p>
                </div>
                <Switch
                  checked={formData.is_performer}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_performer: checked }))}
                />
              </div>

              {/* Verification Status */}
              {formData.is_performer && (
                <div className={`p-4 rounded-lg border ${
                  currentUser.is_verified
                    ? "bg-blue-500/10 border-blue-500/30"
                    : "bg-amber-500/10 border-amber-500/30"
                }`}>
                  {currentUser.is_verified ? (
                    <div className="flex items-center gap-3">
                      <BadgeCheck className="w-5 h-5 text-blue-400 flex-shrink-0" />
                      <div>
                        <p className="text-white font-semibold text-sm">Verified Performer</p>
                        <p className="text-gray-400 text-xs mt-0.5">Your account has been verified. The blue checkmark appears on your profile.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3">
                      <Clock className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-white font-semibold text-sm">Verification Pending</p>
                        <p className="text-gray-400 text-xs mt-0.5">
                          Complete your profile (photo, bio, social links) and an admin will review your account. This helps fans know you're authentic.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </Card>

          {/* Social Links - Only for Performers */}
          {formData.is_performer && (
            <Card className="bg-black/40 border-pink-500/20 p-6">
              <h2 className="text-xl font-semibold text-white mb-6">Social Links</h2>
              
              <div className="space-y-4">
                <div>
                  <Label className="text-white mb-2 block">Instagram</Label>
                  <Input
                    value={formData.social_links?.instagram || ''}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      social_links: { ...prev.social_links, instagram: e.target.value }
                    }))}
                    placeholder="https://instagram.com/username"
                    className="bg-black/40 border-pink-500/20 text-white"
                  />
                </div>

                <div>
                  <Label className="text-white mb-2 block">Twitter</Label>
                  <Input
                    value={formData.social_links?.twitter || ''}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      social_links: { ...prev.social_links, twitter: e.target.value }
                    }))}
                    placeholder="https://twitter.com/username"
                    className="bg-black/40 border-pink-500/20 text-white"
                  />
                </div>

                <div>
                  <Label className="text-white mb-2 block">YouTube</Label>
                  <Input
                    value={formData.social_links?.youtube || ''}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      social_links: { ...prev.social_links, youtube: e.target.value }
                    }))}
                    placeholder="https://youtube.com/@username"
                    className="bg-black/40 border-pink-500/20 text-white"
                  />
                </div>
              </div>
            </Card>
          )}

          {/* Save Button */}
          <div className="flex justify-end">
            <Button
              onClick={() => updateProfileMutation.mutate()}
              disabled={updateProfileMutation.isPending}
              className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
              size="lg"
            >
              <Save className="w-5 h-5 mr-2" />
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}