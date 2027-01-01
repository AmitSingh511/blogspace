import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPosts } from "../api/posts";
import { Link } from "react-router-dom";

const Tags = () => {
  const [search, setSearch] = useState("");

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["posts"],
    queryFn: () => getPosts(""),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950">
        <div className="flex flex-col items-center gap-4 text-slate-300">
          <div className="w-9 h-9 border-2 border-white/20 border-t-indigo-400 rounded-full animate-spin" />

          <span className="text-sm font-medium">Loading tags...</span>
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
            Couldn't load tags
          </p>

          <p className="text-sm text-slate-400">{error.message}</p>
        </div>
      </div>
    );
  }

  const allTags = [
    ...new Set((data?.posts || []).flatMap((post) => post.tags || [])),
  ];

  const filteredTags = allTags.filter((tag) =>
    tag.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
      {/* Navigation */}
      <nav className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold tracking-tight">
          BlogSpace
        </Link>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition"
          >
            Posts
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
          <p className="text-sm font-semibold text-indigo-300 uppercase tracking-widest mb-4">
            Explore
          </p>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
                Find your topic.
              </h1>

              <p className="mt-4 text-slate-400 max-w-xl leading-relaxed">
                Browse topics and discover posts around the ideas that interest
                you.
              </p>
            </div>

            {/* Tag count */}
            <div className="shrink-0">
              <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-2xl font-bold text-white">
                  {allTags.length}
                </p>

                <p className="text-xs text-slate-500">
                  {allTags.length === 1 ? "tag" : "tags"} available
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="mb-10">
          <div className="relative max-w-2xl">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-lg">
              ⌕
            </span>

            <input
              type="text"
              placeholder="Search tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="
                w-full
                rounded-2xl
                border
                border-white/10
                bg-white/5
                backdrop-blur-xl
                px-11
                py-4
                text-sm
                text-white
                placeholder:text-slate-500
                outline-none
                shadow-lg
                transition
                focus:border-indigo-400/40
                focus:bg-white/[0.07]
                focus:ring-2
                focus:ring-indigo-500/10
              "
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition"
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          {search && (
            <p className="mt-3 text-xs text-slate-500">
              Showing {filteredTags.length} matching{" "}
              {filteredTags.length === 1 ? "tag" : "tags"}
            </p>
          )}
        </div>

        {/* Tags */}
        {filteredTags.length > 0 ? (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-semibold text-slate-200">
                {search ? "Search results" : "All topics"}
              </h2>

              <span className="text-xs text-slate-500">
                {filteredTags.length}{" "}
                {filteredTags.length === 1 ? "topic" : "topics"}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {filteredTags.map((tag) => (
                <Link
                  key={tag}
                  to={`/tags/${encodeURIComponent(tag)}`}
                  className="
                    group
                    relative
                    min-h-24
                    p-5
                    rounded-2xl
                    bg-white/5
                    backdrop-blur-xl
                    border
                    border-white/10
                    flex
                    flex-col
                    justify-between
                    hover:bg-white/[0.09]
                    hover:border-indigo-400/20
                    hover:-translate-y-1
                    hover:shadow-xl
                    hover:shadow-black/20
                    transition-all
                    duration-300
                  "
                >
                  <span className="text-xs text-indigo-400 font-medium">#</span>

                  <span className="text-sm font-semibold text-slate-200 group-hover:text-indigo-300 transition-colors wrap-break-word">
                    {tag}
                  </span>

                  <span className="absolute right-4 bottom-4 text-indigo-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all">
                    →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-14 text-center">
            <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-indigo-500/10 border border-indigo-400/10 flex items-center justify-center text-2xl">
              🔎
            </div>

            <h2 className="text-xl font-semibold text-white mb-2">
              {search ? "No tags found" : "No tags available"}
            </h2>

            <p className="text-sm text-slate-400 mb-6">
              {search
                ? `Nothing matches "${search}". Try another search.`
                : "Tags will appear here once posts have been created."}
            </p>

            {search ? (
              <button
                onClick={() => setSearch("")}
                className="inline-flex items-center px-5 py-2.5 bg-indigo-500 text-white text-sm font-semibold rounded-xl hover:bg-indigo-400 transition shadow-lg shadow-indigo-500/20"
              >
                Clear search
              </button>
            ) : (
              <Link
                to="/create-post"
                className="inline-flex items-center px-5 py-2.5 bg-indigo-500 text-white text-sm font-semibold rounded-xl hover:bg-indigo-400 transition shadow-lg shadow-indigo-500/20"
              >
                Create a post
              </Link>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Tags;
