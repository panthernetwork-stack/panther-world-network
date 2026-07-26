import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ImagePlus, Send, Loader2, MessageSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import moment from "moment";

export default function PerformerFeed({ performerId, isOwner }) {
  const [newPost, setNewPost] = useState("");
  const [uploading, setUploading] = useState(false);
  const queryClient = useQueryClient();

  const { data: posts } = useQuery({
    queryKey: ['performer-posts', performerId],
    queryFn: () => base44.entities.Post.filter({ performer_id: performerId }, '-created_date', 20),
    initialData: [],
  });

  const createPostMutation = useMutation({
    mutationFn: async ({ content, imageUrl }) => {
      await base44.entities.Post.create({
        performer_id: performerId,
        performer_name: "", // will be filled from user data
        performer_image: "",
        content,
        image_url: imageUrl || "",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['performer-posts']);
      setNewPost("");
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: (postId) => base44.entities.Post.delete(postId),
    onSuccess: () => {
      queryClient.invalidateQueries(['performer-posts']);
    },
  });

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await createPostMutation.mutateAsync({ content: newPost || "📷", imageUrl: file_url });
    } catch (err) {
      alert("Failed to upload image");
    }
    setUploading(false);
    e.target.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newPost.trim()) return;
    createPostMutation.mutate({ content: newPost, imageUrl: "" });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <MessageSquare className="w-5 h-5 text-purple-400" />
        <h2 className="text-xl font-bold text-white">Feed</h2>
      </div>

      {/* Create Post (only for owner) */}
      {isOwner && (
        <Card className="bg-black/40 border-purple-500/20 p-4">
          <form onSubmit={handleSubmit} className="space-y-3">
            <Textarea
              placeholder="Share an update with your fans..."
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              className="bg-black/40 border-purple-500/20 text-white min-h-[80px] resize-none"
              maxLength={2000}
            />
            <div className="flex items-center justify-between">
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="post-image-upload"
                />
                <label htmlFor="post-image-upload">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={uploading}
                    className="text-gray-400 hover:text-white"
                  >
                    {uploading ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <ImagePlus className="w-4 h-4 mr-2" />
                    )}
                    Photo
                  </Button>
                </label>
              </div>
              <Button
                type="submit"
                size="sm"
                disabled={!newPost.trim() || createPostMutation.isPending}
                className="bg-purple-600 hover:bg-purple-700"
              >
                {createPostMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Post
                  </>
                )}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Posts List */}
      <AnimatePresence>
        {posts.map((post, i) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="bg-black/40 border-purple-500/20 p-4">
              <p className="text-white text-sm leading-relaxed whitespace-pre-wrap mb-3">
                {post.content}
              </p>
              {post.image_url && (
                <img
                  src={post.image_url}
                  alt="Post attachment"
                  className="w-full rounded-lg mb-3 object-cover max-h-96"
                />
              )}
              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-500">
                  {moment(post.created_date).fromNow()}
                </p>
                {isOwner && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deletePostMutation.mutate(post.id)}
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/10 text-xs h-7"
                  >
                    Delete
                  </Button>
                )}
              </div>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>

      {posts.length === 0 && !isOwner && (
        <Card className="bg-black/40 border-purple-500/20 p-8 text-center">
          <MessageSquare className="w-10 h-10 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">No posts yet</p>
        </Card>
      )}
    </div>
  );
}