import { Link, useParams, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

function AuthorProfile() {
  const { authorId } = useParams();
  const location = useLocation();

  // Fetch author information
  const {
    data: authorData,
    isLoading: authorLoading,
    isError: authorError,
    error: authorErrorMessage,
  } = useQuery({
    queryKey: ["author", authorId],
    queryFn: async () => {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/users/${authorId}`,
      );

      if (!response.ok) {
        throw new Error("Failed to fetch author");
      }

      return response.json();
    },
  });

  // Fetch author's posts
  const {
    data: postsData,
    isLoading: postsLoading,
    isError: postsError,
    error: postsErrorMessage,
  } = useQuery({
    queryKey: ["authorPosts", authorId],
    queryFn: async () => {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/posts/author/${authorId}`,
      );

      if (!response.ok) {
        throw new Error("Failed to fetch author posts");
      }

      return response.json();
    },
  });

  if (authorLoading || postsLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white flex items-center justify-center">
        <p className="text-slate-400">Loading author profile...</p>
      </div>
    );
  }

  if (authorError || postsError) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white flex items-center justify-center">
        <p className="text-red-400">
          {authorErrorMessage?.message ||
            postsErrorMessage?.message ||
            "Failed to load author profile"}
        </p>
      </div>
    );
  }

  const author = authorData?.user;
  const posts = postsData?.posts || [];

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 py-5">
        <Link to="/" className="text-lg sm:text-xl font-bold tracking-tight">
          BlogSpace
        </Link>
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Back button */}
        <Link
          to={location.state?.from || "/"}
          className="inline-block mb-6 text-sm text-slate-400 hover:text-white transition"
        >
          ← Back
        </Link>

        {/* Author information */}
        <section className="bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-8 mb-8">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-full bg-indigo-500/20 border border-indigo-400/20 flex items-center justify-center text-2xl font-bold text-indigo-300">
              {author?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">
                {author?.name || "Author"}
              </h1>

              <p className="text-sm text-slate-400 mt-1">{author?.email}</p>

              <p className="text-sm text-slate-400 mt-2">
                {posts.length} {posts.length === 1 ? "post" : "posts"}
              </p>
            </div>
          </div>
        </section>

        {/* Author posts */}
        <section>
          <h2 className="text-xl sm:text-2xl font-bold mb-5">
            Posts by {author?.name}
          </h2>

          {posts.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
              <p className="text-slate-400">
                This author hasn't published any posts yet.
              </p>
            </div>
          ) : (
            <div className="grid gap-5">
              {posts.map((post) => (
                <Link
                  key={post._id}
                  to={`/posts/${post._id}`}
                  state={{ from: location.pathname }}
                  className="block bg-white/5 border border-white/10 rounded-2xl p-5 sm:p-6 hover:bg-white/10 transition"
                >
                  <h3 className="text-lg sm:text-xl font-semibold">
                    {post.title}
                  </h3>

                  <p className="text-sm text-slate-400 mt-2">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default AuthorProfile;
