import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPosts } from "./api/posts";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { isTokenValid } from "../../server/utils/auth";
import EditPost from "./pages/EditPost";
import PostDetails from "./pages/PostDetails";
import CreatePost from "./pages/CreatePost";
import Auth from "./pages/Auth";
import Tags from "./pages/Tags";
import TagPosts from "./pages/TagPosts";
import Landing from "./pages/Landing";
import AuthorProfile from "./pages/AuthorProfile";
function Posts({ onLogout }) {
  const [selectedTag, setSelectedTag] = useState("");

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["posts", selectedTag],
    queryFn: () => getPosts(selectedTag),
  });

  const initials = (name) =>
    name
      ?.split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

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
        </div>
      </div>
    );
  }

  const allTags = [...new Set(data.posts.flatMap((post) => post.tags || []))];

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
      {/* Navigation */}
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-between gap-3">
        <Link
          to="/"
          className="text-lg sm:text-xl font-bold tracking-tight shrink-0"
        >
          BlogSpace
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Explore Tags */}
          <Link
            to="/tags"
            className="
              px-2.5 py-2
              sm:px-4 sm:py-2
              text-xs sm:text-sm
              font-medium
              text-slate-300
              hover:text-white
              hover:bg-white/5
              rounded-lg
              sm:rounded-xl
              transition
              whitespace-nowrap
            "
          >
            <span className="sm:hidden">Tags</span>
            <span className="hidden sm:inline">Explore Tags</span>
          </Link>

          {/* New Post */}
          <Link
            to="/create-post"
            className="
              px-2.5 py-2
              sm:px-4 sm:py-2.5
              bg-white
              text-slate-900
              text-xs sm:text-sm
              font-semibold
              rounded-lg sm:rounded-xl
              hover:bg-slate-100
              transition
              shadow-lg
              whitespace-nowrap
            "
          >
            <span className="sm:hidden">+ Post</span>
            <span className="hidden sm:inline">+ New Post</span>
          </Link>

          {/* Logout */}
          <button
            onClick={onLogout}
            className="
              px-2.5 py-2
              sm:px-4 sm:py-2
              text-xs sm:text-sm
              font-medium
              text-red-400
              sm:text-slate-400
              hover:text-red-300
              hover:bg-red-500/10
              rounded-lg sm:rounded-xl
              transition
              whitespace-nowrap
            "
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-6 pb-16">
        {/* Header */}
        <div className="pt-10 pb-10">
          <p className="text-sm font-semibold text-indigo-300 uppercase tracking-widest mb-4">
            The Feed
          </p>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
                Ideas worth reading.
              </h1>

              <p className="mt-4 text-slate-400 max-w-xl leading-relaxed">
                Discover stories, knowledge and perspectives from the BlogSpace
                community.
              </p>
            </div>
          </div>
        </div>

        {/* Tags */}
        {allTags.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-sm font-semibold text-slate-200">
                Explore topics
              </span>

              <Link
                to="/tags"
                className="text-xs text-indigo-300 hover:text-indigo-200 transition"
              >
                View all →
              </Link>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedTag("")}
                className={`px-4 py-2 text-sm font-medium rounded-full transition-all ${
                  selectedTag === ""
                    ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20"
                    : "bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:text-white"
                }`}
              >
                All
              </button>

              {allTags.slice(0, 12).map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`px-4 py-2 text-sm font-medium rounded-full transition-all ${
                    selectedTag === tag
                      ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20"
                      : "bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  #{tag}
                </button>
              ))}

              {allTags.length > 12 && (
                <Link
                  to="/tags"
                  className="px-4 py-2 text-sm font-medium rounded-full bg-white/5 border border-white/10 text-indigo-300 hover:bg-white/10 transition"
                >
                  +{allTags.length - 12} more
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Posts */}
        {data.posts.length === 0 ? (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-14 text-center">
            <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-indigo-500/10 border border-indigo-400/10 flex items-center justify-center text-2xl">
              ✍️
            </div>

            <h2 className="text-xl font-semibold text-white mb-2">
              No posts yet
            </h2>

            <p className="text-sm text-slate-400 mb-6">
              {selectedTag
                ? `Nothing has been posted with the "${selectedTag}" tag yet.`
                : "Be the first person to share something."}
            </p>

            <Link
              to="/create-post"
              className="inline-flex items-center px-5 py-2.5 bg-indigo-500 text-white text-sm font-semibold rounded-xl hover:bg-indigo-400 transition shadow-lg shadow-indigo-500/20"
            >
              Create the first post
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.posts.map((post) => (
              <Link
                key={post._id}
                to={`/posts/${post._id}`}
                className="group bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 flex flex-col hover:bg-white/[0.08] hover:border-white/15 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/20 transition-all duration-300 overflow-hidden"
              >
                {/* Post title */}
                <h2 className="text-xl font-bold text-white mb-3 leading-snug group-hover:text-indigo-300 transition-colors line-clamp-2">
                  {post.title}
                </h2>

                {/* Excerpt */}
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

                {/* Author */}
                <div className="flex items-center gap-2 mt-auto mb-5">
                  <div className="w-7 h-7 rounded-full bg-indigo-500/15 border border-indigo-400/20 text-indigo-300 text-[10px] font-bold flex items-center justify-center shrink-0">
                    {initials(post.author?.name || "Author")}
                  </div>

                  <p className="text-xs text-slate-400 truncate">
                    {post.author?.name || "Unknown author"}
                  </p>
                </div>

                {/* Tags */}
                {post.tags && post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-4 border-t border-white/10">
                    {post.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 text-[11px] font-medium text-indigo-300 bg-indigo-500/10 border border-indigo-400/10 rounded-full"
                      >
                        #{tag}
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
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() =>
    isTokenValid(localStorage.getItem("token")),
  );

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    window.location.href = "/welcome";
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={isLoggedIn ? <Posts onLogout={handleLogout} /> : <Landing />}
        />

        <Route path="/auth" element={<Auth onLogin={handleLogin} />} />

        <Route path="/posts/:id" element={<PostDetails />} />

        <Route path="/create-post" element={<CreatePost />} />

        <Route path="/posts/:id/edit" element={<EditPost />} />

        <Route path="/tags" element={<Tags />} />

        <Route path="/tags/:tag" element={<TagPosts />} />

        <Route path="/welcome" element={<Landing />} />
        <Route path="/author/:authorId" element={<AuthorProfile />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
