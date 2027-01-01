import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getPost, updatePost } from "../api/posts";
import RichTextEditor from "../components/RichTextEditor";

function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const { isLoading, isError, error } = useQuery({
    queryKey: ["post", id],
    queryFn: async () => {
      const data = await getPost(id);
      setTitle(data.post.title);
      setBody(data.post.body);
      setTags((data.post.tags || []).join(", "));
      return data;
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      setSubmitError("");
      const token = localStorage.getItem("token");
      const tagsArray = tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag !== "");
      await updatePost(id, { title, body, tags: tagsArray }, token);
      navigate(`/posts/${id}`);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-dvh flex items-center justify-center bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
        <div className="flex items-center gap-3 text-slate-300">
          <div className="w-5 h-5 border-2 border-white/20 border-t-indigo-400 rounded-full animate-spin" />
          <span className="text-sm font-medium">Loading post...</span>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="h-dvh flex items-center justify-center bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 px-4 text-white">
        <div className="max-w-sm w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 text-center shadow-2xl">
          <p className="text-sm font-semibold text-red-300 mb-1">
            Couldn't load this post
          </p>
          <p className="text-sm text-slate-400">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-dvh flex flex-col bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 px-3 py-4 text-white sm:px-4 sm:py-8">
      <div className="max-w-2xl w-full mx-auto flex flex-col flex-1 min-h-0">
        <div className="mb-3 sm:mb-6 shrink-0">
          <p className="hidden sm:block text-sm font-semibold uppercase tracking-widest text-indigo-300 mb-1">
            Editing
          </p>
          <h1 className="text-xl sm:text-3xl font-bold text-white tracking-tight">
            Edit Post
          </h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-4 sm:p-8 flex flex-col flex-1 min-h-0"
        >
          {submitError && (
            <p className="mb-3 shrink-0 text-sm text-red-300 bg-red-500/10 border border-red-400/20 rounded-lg px-4 py-2">
              {submitError}
            </p>
          )}

          <div className="shrink-0">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your post a title"
              className="w-full bg-transparent text-base sm:text-lg font-medium text-white placeholder:text-slate-500 placeholder:font-normal border-0 border-b border-white/10 px-0 py-2 focus:outline-none focus:border-indigo-400 transition-colors"
            />
          </div>

          <div className="flex-1 min-h-0 my-3 sm:my-4 rounded-2xl border border-white/10 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-400/40 overflow-y-auto transition-all">
            <RichTextEditor content={body} onChange={setBody} />
          </div>

          <div className="shrink-0">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
              Tags
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="react, mongodb, javascript"
              className="w-full rounded-xl border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400/40 transition-all"
            />
          </div>

          <div className="pt-3 shrink-0 flex items-center justify-end gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate(`/posts/${id}`)}
              className="px-3 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-indigo-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-indigo-500/20 hover:bg-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isSubmitting ? "Updating..." : "Update"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditPost;
