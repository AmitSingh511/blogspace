import { useQuery } from "@tanstack/react-query";
import { Link, useParams, useLocation } from "react-router-dom";
import { getPosts } from "../api/posts";

const TagPosts = () => {
  const { tag } = useParams();
  const location = useLocation();

  const decodedTag = decodeURIComponent(tag);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["posts", decodedTag],
    queryFn: () => getPosts(decodedTag),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950">
        <div className="flex flex-col items-center gap-4 text-slate-300">
          <div className="w-9 h-9 border-2 border-white/20 border-t-indigo-400 rounded-full animate-spin" />

          <span className="text-sm font-medium">Loading posts...</span>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 px-4">
        <div className="max-w-md w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 text-center shadow-2xl">
          <div className="w-12 h-12 mx-auto mb-5 rounded-2xl bg-red-500/10 border border-red-400/10 flex items-center justify-center text-xl">
            ⚠️
          </div>

          <p className="text-base font-semibold text-white mb-2">
            Couldn't load posts
          </p>

          <p className="text-sm text-slate-400">{error.message}</p>

          <Link
            to="/tags"
            className="inline-flex mt-6 px-5 py-2.5 bg-white/10 border border-white/10 text-sm font-semibold text-white rounded-xl hover:bg-white/15 transition"
          >
            ← Back to Tags
          </Link>
        </div>
      </div>
    );
  }

  const posts = data?.posts || [];

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
      {/* Navigation */}
      <nav className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold tracking-tight">
          BlogSpace
        </Link>

        <div className="flex items-center gap-3">
          <Link
            to="/tags"
            className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition"
          >
            All Tags
          </Link>

          <Link
            to="/create-post"
            className="px-4 py-2.5 bg-white text-slate-900 text-sm font-semibold rounded-xl hover:bg-slate-100 transition shadow-lg"
          >
            + New Post
          </Link>
        </div>
      </nav>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-6 pb-16">
        {/* Header */}
        <div className="pt-10 pb-10">
          <Link
            to="/tags"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-indigo-300 transition-colors mb-8"
          >
            <span aria-hidden="true">←</span>
            All Tags
          </Link>

          <p className="text-sm font-semibold text-indigo-300 uppercase tracking-widest mb-4">
            Topic
          </p>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
            <div>
              <div className="inline-flex items-center px-4 py-2 mb-4 rounded-full bg-indigo-500/10 border border-indigo-400/20">
                <span className="text-indigo-300 text-sm font-semibold">
                  #{decodedTag}
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
                Posts about {decodedTag}
              </h1>

              <p className="mt-4 text-slate-400 leading-relaxed">
                Explore everything published under this topic.
              </p>
            </div>

            <div className="shrink-0">
              <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-2xl font-bold text-white">{posts.length}</p>

                <p className="text-xs text-slate-500">
                  {posts.length === 1 ? "post" : "posts"} found
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Empty state */}
        {posts.length === 0 ? (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-14 text-center">
            <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-indigo-500/10 border border-indigo-400/10 flex items-center justify-center text-2xl">
              🔎
            </div>

            <h2 className="text-xl font-semibold text-white mb-2">
              No posts found
            </h2>

            <p className="text-sm text-slate-400 mb-6">
              There aren't any posts using the #{decodedTag} tag yet.
            </p>

            <Link
              to="/tags"
              className="inline-flex items-center px-5 py-2.5 bg-indigo-500 text-white text-sm font-semibold rounded-xl hover:bg-indigo-400 transition shadow-lg shadow-indigo-500/20"
            >
              Explore other tags
            </Link>
          </div>
        ) : (
          /* Post grid */
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {posts.map((post) => (
              <Link
                key={post._id}
                to={`/posts/${post._id}`}
                state={{ from: location.pathname }}
                className="group bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 flex flex-col hover:bg-white/[0.08] hover:border-white/15 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/20 transition-all duration-300 overflow-hidden"
              >
                {/* Title */}
                <h2 className="text-xl font-bold text-white mb-3 leading-snug group-hover:text-indigo-300 transition-colors line-clamp-2">
                  {post.title}
                </h2>

                {/* Body preview */}
                <div
                  className="
                    text-sm text-slate-400 leading-relaxed mb-5 line-clamp-3

                    [&_p]:mb-0
                    [&_strong]:font-semibold
                    [&_strong]:text-slate-300
                    [&_em]:italic

                    [&_ul]:list-none
                    [&_ol]:list-none

                    [&_img]:max-w-full
                    [&_img]:h-auto
                    [&_img]:max-h-40
                    [&_img]:w-auto
                    [&_img]:object-contain
                    [&_img]:rounded-lg
                    [&_img]:my-2
                  "
                  dangerouslySetInnerHTML={{
                    __html: post.body,
                  }}
                />

                {/* Tags */}
                {post.tags && post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-auto pt-4 border-t border-white/10">
                    {post.tags.map((postTag) => (
                      <span
                        key={postTag}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-full border ${
                          postTag === decodedTag
                            ? "text-indigo-300 bg-indigo-500/15 border-indigo-400/20"
                            : "text-slate-400 bg-white/5 border-white/10"
                        }`}
                      >
                        #{postTag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Read indicator */}
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-xs text-slate-500">Read article</span>

                  <span className="text-sm text-indigo-400 group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default TagPosts;
