import { useState } from "react";
import { Link, useParams, useNavigate, useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  TrendingUp,
  Calendar,
  Send,
  MoreVertical,
} from "lucide-react";
import {
  getPost,
  deletePost,
  getComments,
  createComment,
  deleteComment,
  likeComment,
  dislikeComment,
} from "../api/posts";

// Helper functions for avatars
const initials = (name = "") =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const AVATAR_COLORS = [
  "bg-amber-500/20 text-amber-300 border-amber-400/20",
  "bg-emerald-500/20 text-emerald-300 border-emerald-400/20",
  "bg-rose-500/20 text-rose-300 border-rose-400/20",
  "bg-indigo-500/20 text-indigo-300 border-indigo-400/20",
  "bg-sky-500/20 text-sky-300 border-sky-400/20",
];

const colorForName = (name = "") =>
  AVATAR_COLORS[
    name.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) %
      AVATAR_COLORS.length
  ];

function PostDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const location = useLocation();

  // State
  const [commentBody, setCommentBody] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");

  const [replyingTo, setReplyingTo] = useState(null);
  const [replyBody, setReplyBody] = useState("");
  const [expandedReplies, setExpandedReplies] = useState({});
  const [sortMode, setSortMode] = useState("newest");

  // React Query: Post
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["post", id],
    queryFn: () => getPost(id),
  });

  // React Query: Comments
  const {
    data: commentsData,
    isLoading: commentsLoading,
    isError: commentsError,
    error: commentsErrorMessage,
  } = useQuery({
    queryKey: ["comments", id],
    queryFn: () => getComments(id),
  });

  // Authentication token parsing
  const token = localStorage.getItem("token");
  const currentUserId = token
    ? JSON.parse(atob(token.split(".")[1])).userId
    : null;

  // Post Actions
  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this post?",
    );
    if (!confirmed) return;

    try {
      await deletePost(id, token);
      navigate("/");
    } catch (err) {
      console.error("DELETE POST ERROR:", err);
    }
  };

  // Comment Actions
  const handleCommentSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!commentBody.trim()) return;

    try {
      setCommentSubmitting(true);
      setCommentError("");
      await createComment(id, commentBody, token);
      setCommentBody("");
      queryClient.invalidateQueries({ queryKey: ["comments", id] });
    } catch (err) {
      setCommentError(err.message);
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleLikeComment = async (commentId) => {
    try {
      await likeComment(commentId, token);
      queryClient.invalidateQueries({ queryKey: ["comments", id] });
    } catch (err) {
      setCommentError(err.message);
    }
  };

  const handleDislikeComment = async (commentId) => {
    try {
      await dislikeComment(commentId, token);
      queryClient.invalidateQueries({ queryKey: ["comments", id] });
    } catch (err) {
      setCommentError(err.message);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteComment(commentId, token);
      queryClient.invalidateQueries({ queryKey: ["comments", id] });
    } catch (err) {
      alert(err.message);
    }
  };

  const handleReply = async () => {
    if (!replyBody.trim()) return;

    try {
      await createComment(id, replyBody, token, replyingTo);
      setReplyBody("");
      setReplyingTo(null);
      queryClient.invalidateQueries({ queryKey: ["comments", id] });
    } catch (err) {
      setCommentError(err.message);
    }
  };

  const toggleReplies = (commentId) => {
    setExpandedReplies((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  };

  // Build Nested Comment Tree
  const buildCommentTree = (comments = []) => {
    const commentMap = {};
    const rootComments = [];

    comments.forEach((comment) => {
      commentMap[comment._id] = {
        ...comment,
        replies: [],
      };
    });

    comments.forEach((comment) => {
      if (comment.parentComment) {
        const parentId =
          typeof comment.parentComment === "object"
            ? comment.parentComment._id
            : comment.parentComment;

        if (commentMap[parentId]) {
          commentMap[parentId].replies.push(commentMap[comment._id]);
        }
      } else {
        rootComments.push(commentMap[comment._id]);
      }
    });

    // Apply Sorting
    if (sortMode === "popular") {
      rootComments.sort(
        (a, b) => (b.likes?.length || 0) - (a.likes?.length || 0),
      );
    } else {
      rootComments.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      );
    }

    return rootComments;
  };

  const commentTree = buildCommentTree(commentsData?.comments || []);
  const totalCommentsCount = commentsData?.comments?.length || 0;

  // Render Individual Comment Node

  {
    /* Collapsible Nested Replies */
  }

  const renderComment = (comment, depth = 0) => {
    const isExpanded = !!expandedReplies[comment._id];

    const isLiked = comment.likes?.some(
      (id) => id.toString() === currentUserId,
    );

    const isDisliked = comment.dislikes?.some(
      (id) => id.toString() === currentUserId,
    );

    return (
      <div key={comment._id} className="relative">
        {/* Comment */}
        <div
          className={`flex gap-3 ${depth > 0 ? "ml-6 sm:ml-8 mt-4" : "py-4"}`}
        >
          {/* Avatar */}
          <div
            className={`w-9 h-9 shrink-0 rounded-full border flex items-center justify-center text-xs font-semibold ${colorForName(
              comment.author?.name,
            )}`}
          >
            {initials(comment.author?.name)}
          </div>

          {/* Comment Content */}
          <div className="flex-1 min-w-0">
            {/* Author + Date + Options */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <p className="text-sm font-semibold text-white truncate">
                  {comment.author?.name || "Anonymous"}
                </p>

                {comment.createdAt && (
                  <span className="text-xs text-slate-500 shrink-0">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </span>
                )}
              </div>

              {comment.author?._id === currentUserId ? (
                <button
                  type="button"
                  onClick={() => handleDeleteComment(comment._id)}
                  className="text-xs text-red-400 hover:text-red-300 transition-colors shrink-0"
                >
                  Delete
                </button>
              ) : (
                <button
                  type="button"
                  aria-label="More options"
                  className="text-slate-500 hover:text-slate-300 shrink-0"
                >
                  <MoreVertical size={15} />
                </button>
              )}
            </div>

            {/* Body */}
            <p className="text-sm text-slate-300 mt-1 leading-relaxed break-words">
              {comment.body}
            </p>

            {/* Actions */}
            <div className="flex items-center gap-4 mt-2">
              <button
                type="button"
                onClick={() => handleLikeComment(comment._id)}
                className={`flex items-center gap-1.5 text-xs transition-colors ${
                  isLiked
                    ? "text-emerald-400 font-semibold"
                    : "text-slate-400 hover:text-emerald-400"
                }`}
              >
                <ThumbsUp size={14} />
                {comment.likes?.length || 0}
              </button>

              <button
                type="button"
                onClick={() => handleDislikeComment(comment._id)}
                className={`flex items-center gap-1.5 text-xs transition-colors ${
                  isDisliked
                    ? "text-red-400 font-semibold"
                    : "text-slate-400 hover:text-red-400"
                }`}
              >
                <ThumbsDown size={14} />
                {comment.dislikes?.length || 0}
              </button>

              <button
                type="button"
                onClick={() => {
                  setReplyingTo(
                    replyingTo === comment._id ? null : comment._id,
                  );
                  setReplyBody("");
                }}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-indigo-300 transition-colors"
              >
                <MessageCircle size={14} />
                Reply
              </button>
            </div>

            {/* Reply Input */}
            {replyingTo === comment._id && (
              <div className="mt-3">
                <textarea
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  placeholder={`Reply to ${
                    comment.author?.name || "this comment"
                  }...`}
                  className="w-full min-h-20 bg-slate-800/80 border border-white/10 rounded-xl p-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-indigo-400 resize-none"
                />

                <div className="flex justify-end gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setReplyingTo(null);
                      setReplyBody("");
                    }}
                    className="px-3 py-1.5 text-xs text-slate-400 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleReply}
                    className="px-3 py-1.5 text-xs bg-indigo-500 hover:bg-indigo-400 text-white font-medium rounded-lg transition-colors"
                  >
                    Reply
                  </button>
                </div>
              </div>
            )}

            {/* See Replies */}
            {comment.replies.length > 0 && depth === 0 && (
              <button
                type="button"
                onClick={() => toggleReplies(comment._id)}
                className="flex items-center gap-1.5 mt-3 text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                <span
                  className={`transition-transform ${
                    isExpanded ? "rotate-180" : ""
                  }`}
                >
                  ▾
                </span>

                {isExpanded
                  ? "Hide replies"
                  : `See ${comment.replies.length} ${
                      comment.replies.length === 1 ? "Reply" : "Replies"
                    }`}
              </button>
            )}
          </div>
        </div>

        {/* Nested Replies */}
        {comment.replies.length > 0 && isExpanded && (
          <div className="relative ml-5 sm:ml-7 border-l border-white/10 pl-3">
            {comment.replies.map((reply) => renderComment(reply, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  // Loading Screen
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
        <div className="flex items-center gap-3 text-slate-400">
          <div className="w-5 h-5 border-2 border-slate-700 border-t-indigo-400 rounded-full animate-spin" />
          <span className="text-sm font-medium">Loading post...</span>
        </div>
      </div>
    );
  }

  // Error Screen
  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-4 text-white">
        <div className="max-w-sm w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-6 text-center">
          <p className="text-sm font-semibold text-red-300 mb-1">
            Couldn't load this post
          </p>
          <p className="text-sm text-slate-400">{error.message}</p>
        </div>
      </div>
    );
  }

  const post = data.post;

  return (
    <div className="min-h-screen lg:h-dvh flex flex-col bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
      {/* Background glow effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-400/10 rounded-full blur-3xl" />
      </div>

      {/* Top navigation */}
      <div className="relative px-4 pt-6 pb-4 shrink-0">
        <div className="max-w-6xl mx-auto">
          <Link
            to={location.state?.from || "/"}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-indigo-300 transition-colors"
          >
            <span className="text-lg" aria-hidden="true">
              ←
            </span>
            Back to Posts
          </Link>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="relative flex-1 min-h-0 flex flex-col lg:flex-row px-4 pb-6 gap-6 max-w-6xl mx-auto w-full">
        {/* Left Column: Post Display */}
        <div className="post-scrollbar min-w-0 lg:flex-1 lg:overflow-y-auto lg:min-h-0 pr-1">
          <article className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl p-6 sm:p-10">
            {/* Post Title */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight mb-6">
              {post.title}
            </h1>

            {/* Post Author Info Header */}
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-500/20 border border-indigo-400/20 text-indigo-300 text-xs font-semibold flex items-center justify-center">
                  {initials(post.author?.name)}
                </div>

                <div>
                  <p className="text-sm font-medium text-white">
                    <Link
                      to={`/author/${post.author?._id}`}
                      state={{ from: location.pathname }}
                      className="hover:text-indigo-300 transition"
                    >
                      {post.author?.name}
                    </Link>
                  </p>
                  <p className="text-xs text-slate-500">Author</p>
                </div>
              </div>

              {/* Author Actions */}
              {post.author?._id === currentUserId && (
                <div className="flex items-center gap-4">
                  <Link
                    to={`/posts/${post._id}/edit`}
                    className="text-sm font-medium text-indigo-300 hover:text-indigo-200 transition-colors"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={handleDelete}
                    className="text-sm font-medium text-red-400 hover:text-red-300 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>

            {/* Featured Image */}
            {post.image && (
              <img
                src={`${import.meta.env.VITE_API_URL}${post.image}`}
                alt={post.title}
                className="w-full max-h-125 object-cover rounded-2xl my-6 border border-white/10"
              />
            )}

            {/* Post Body Content */}
            <div
              className="
                min-w-0 max-w-full text-slate-300 leading-relaxed
                [&_p]:mb-5 [&_p]:leading-8
                [&_strong]:font-semibold [&_strong]:text-white
                [&_em]:italic
                [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-5 [&_ul]:space-y-2
                [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-5 [&_ol]:space-y-2
                [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-white [&_h2]:mt-8 [&_h2]:mb-4
                [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-white [&_h3]:mt-7 [&_h3]:mb-3
                [&_a]:text-indigo-300 [&_a]:underline [&_a]:underline-offset-2
                [&_pre]:max-w-full [&_pre]:overflow-x-auto
                [&_code]:break-words
                prose-content
              "
              dangerouslySetInnerHTML={{
                __html: post.body,
              }}
            />
          </article>
        </div>

        {/* Right Column: Comments Section */}
        <div className="comment-scrollbar lg:w-[380px] lg:shrink-0 lg:flex lg:flex-col lg:min-h-0">
          {/* Section Header with Sort Toggle */}
          <div className="shrink-0 mb-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                Comments ({totalCommentsCount})
              </h2>

              <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-full p-1">
                <button
                  type="button"
                  onClick={() => setSortMode("popular")}
                  className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full transition-colors ${
                    sortMode === "popular"
                      ? "bg-indigo-500 text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <TrendingUp size={12} />
                  Popular
                </button>
                <button
                  type="button"
                  onClick={() => setSortMode("newest")}
                  className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full transition-colors ${
                    sortMode === "newest"
                      ? "bg-indigo-500 text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Calendar size={12} />
                  Newest
                </button>
              </div>
            </div>
          </div>

          {/* New Comment Form */}
          <div className="shrink-0 mb-4">
            <form
              onSubmit={handleCommentSubmit}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-3"
            >
              {commentError && (
                <p className="mb-2 text-xs text-red-300 bg-red-500/10 border border-red-400/20 rounded-lg px-3 py-1.5">
                  {commentError}
                </p>
              )}

              <div className="flex items-center gap-2 bg-slate-900/60 border border-white/10 rounded-xl px-3 py-2">
                <input
                  type="text"
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
                />
                <button
                  type="submit"
                  disabled={commentSubmitting || !commentBody.trim()}
                  aria-label="Post comment"
                  className="w-8 h-8 shrink-0 rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center transition-colors"
                >
                  <Send size={14} />
                </button>
              </div>
            </form>
          </div>

          {/* Comment List */}
          <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto pr-1">
            {commentsLoading && (
              <p className="text-sm text-slate-500">Loading comments...</p>
            )}

            {commentsError && (
              <p className="text-sm text-red-400">
                Error loading comments: {commentsErrorMessage.message}
              </p>
            )}

            {!commentsLoading && !commentsError && (
              <>
                {commentTree.length === 0 ? (
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
                    <p className="text-sm text-slate-400">No comments yet.</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Be the first to say something.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-white/5 pb-4">
                    {commentTree.map((comment) => renderComment(comment, 0))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PostDetails;
