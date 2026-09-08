import { useState } from "react";
import { Link, useParams, useNavigate, useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getPost,
  deletePost,
  getComments,
  createComment,
  deleteComment,
} from "../api/posts";

function PostDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const location = useLocation();

  const [commentBody, setCommentBody] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["post", id],
    queryFn: () => getPost(id),
  });

  const {
    data: commentsData,
    isLoading: commentsLoading,
    isError: commentsError,
    error: commentsErrorMessage,
  } = useQuery({
    queryKey: ["comments", id],
    queryFn: () => getComments(id),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
        <div className="flex items-center gap-3 text-slate-400">
          <div className="w-5 h-5 border-2 border-slate-700 border-t-indigo-400 rounded-full animate-spin" />
          <span className="text-sm font-medium">Loading post...</span>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 px-4 text-white">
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

  const token = localStorage.getItem("token");

  const currentUserId = token
    ? JSON.parse(atob(token.split(".")[1])).userId
    : null;

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this post?",
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem("token");

      await deletePost(id, token);

      navigate("/");
    } catch (error) {
      console.error("DELETE POST ERROR:", error);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();

    try {
      setCommentSubmitting(true);
      setCommentError("");

      const token = localStorage.getItem("token");

      await createComment(id, commentBody, token);

      setCommentBody("");

      queryClient.invalidateQueries({
        queryKey: ["comments", id],
      });
    } catch (error) {
      setCommentError(error.message);
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const token = localStorage.getItem("token");

      await deleteComment(commentId, token);

      queryClient.invalidateQueries({
        queryKey: ["comments", id],
      });
    } catch (error) {
      alert(error.message);
    }
  };

  const initials = (name) =>
    name
      ?.split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <div className="min-h-screen lg:h-dvh flex flex-col bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
      {/* Background glow */}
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

      <div className="relative flex-1 min-h-0 flex flex-col lg:flex-row px-4 pb-6 gap-6 max-w-6xl mx-auto w-full">
        {/* Left column */}
        <div className="min-w-0 lg:flex-1 lg:overflow-y-auto lg:min-h-0 pr-1">
          <article className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl p-6 sm:p-10">
            {/* Title */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight mb-6">
              {post.title}
            </h1>

            {/* Author */}
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-500/20 border border-indigo-400/20 text-indigo-300 text-xs font-semibold flex items-center justify-center">
                  {initials(post.author.name)}
                </div>

                <div>
                  <p className="text-sm font-medium text-white">
                    {post.author.name}
                  </p>

                  <p className="text-xs text-slate-500">Author</p>
                </div>
              </div>

              {post.author._id === currentUserId && (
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

            {/* Featured image */}
            {post.image && (
              <img
                src={`${import.meta.env.VITE_API_URL}${post.image}`}
                alt={post.title}
                className="w-full max-h-125 object-cover rounded-2xl my-6 border border-white/10"
              />
            )}

            {/* Post body */}
            <div
              className="
                min-w-0
                max-w-full
                text-slate-300
                leading-relaxed

                [&_p]:mb-5
                [&_p]:leading-8

                [&_strong]:font-semibold
                [&_strong]:text-white

                [&_em]:italic

                [&_ul]:list-disc
                [&_ul]:pl-6
                [&_ul]:mb-5
                [&_ul]:space-y-2

                [&_ol]:list-decimal
                [&_ol]:pl-6
                [&_ol]:mb-5
                [&_ol]:space-y-2

                [&_h2]:text-2xl
                [&_h2]:font-bold
                [&_h2]:text-white
                [&_h2]:mt-8
                [&_h2]:mb-4

                [&_h3]:text-xl
                [&_h3]:font-bold
                [&_h3]:text-white
                [&_h3]:mt-7
                [&_h3]:mb-3

                [&_a]:text-indigo-300
                [&_a]:underline
                [&_a]:underline-offset-2

                [&_pre]:max-w-full
                [&_pre]:overflow-x-auto

                [&_code]:break-words
                prose-content
              "
              dangerouslySetInnerHTML={{
                __html: post.body,
              }}
            />
          </article>
        </div>

        {/* Right column */}
        <div className="lg:w-[360px] lg:shrink-0 lg:flex lg:flex-col lg:min-h-0">
          {/* Comments heading + form */}
          <div className="shrink-0">
            <div className="flex items-center mb-4">
              <h2 className="text-lg font-bold text-white">Comments</h2>

              {commentsData && (
                <span className="ml-2 text-sm font-normal text-slate-500">
                  {commentsData.comments.length}
                </span>
              )}
            </div>

            <form
              onSubmit={handleCommentSubmit}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl p-4 mb-4"
            >
              {commentError && (
                <p className="mb-3 text-sm text-red-300 bg-red-500/10 border border-red-400/20 rounded-xl px-3 py-2">
                  {commentError}
                </p>
              )}

              <textarea
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder="Write a comment..."
                rows={3}
                className="
                  w-full
                  resize-none
                  rounded-xl
                  border
                  border-white/10
                  bg-white/5
                  px-3
                  py-2.5
                  text-sm
                  text-white
                  placeholder:text-slate-500
                  focus:outline-none
                  focus:ring-2
                  focus:ring-indigo-500/30
                  focus:border-indigo-400
                  transition-all
                "
              />

              <div className="flex justify-end mt-3">
                <button
                  type="submit"
                  disabled={commentSubmitting}
                  className="
                    px-5
                    py-2
                    bg-indigo-500
                    text-white
                    text-sm
                    font-semibold
                    rounded-xl
                    shadow-lg
                    shadow-indigo-950/30
                    hover:bg-indigo-400
                    disabled:opacity-50
                    disabled:cursor-not-allowed
                    transition-all
                  "
                >
                  {commentSubmitting ? "Posting..." : "Post Comment"}
                </button>
              </div>
            </form>
          </div>

          {/* Comment list */}
          <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto">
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
                {commentsData.comments.length === 0 ? (
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
                    <p className="text-sm text-slate-500">No comments yet.</p>

                    <p className="text-xs text-slate-600 mt-1">
                      Be the first to say something.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 pb-4">
                    {commentsData.comments.map((comment) => (
                      <div
                        key={comment._id}
                        className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex gap-3"
                      >
                        <div className="w-8 h-8 shrink-0 rounded-full bg-indigo-500/10 border border-indigo-400/10 text-indigo-300 text-xs font-semibold flex items-center justify-center">
                          {initials(comment.author.name)}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-medium text-white truncate">
                              {comment.author.name}
                            </p>

                            {comment.author._id === currentUserId && (
                              <button
                                onClick={() => handleDeleteComment(comment._id)}
                                className="text-xs font-medium text-red-400 hover:text-red-300 transition-colors shrink-0"
                              >
                                Delete
                              </button>
                            )}
                          </div>

                          <p className="text-sm text-slate-400 mt-1 leading-relaxed">
                            {comment.body}
                          </p>
                        </div>
                      </div>
                    ))}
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
