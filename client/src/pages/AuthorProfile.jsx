import { useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

function AuthorProfile() {
  const { authorId } = useParams();
  const location = useLocation();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    bio: "",
    avatar: "",
    location: "",
    website: "",
  });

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
        throw new Error("Failed to fetch author information.");
      }

      return response.json();
    },
    enabled: Boolean(authorId),
  });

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
        throw new Error("Failed to fetch author posts.");
      }

      return response.json();
    },
    enabled: Boolean(authorId),
  });

  const author = authorData?.user;
  const posts = postsData?.posts || [];
  const getProfileFormData = (user) => ({
    name: user?.name || "",
    username: user?.username || "",
    bio: user?.bio || "",
    avatar: user?.avatar || "",
    location: user?.location || "",
    website: user?.website || "",
  });
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCancel = () => {
    setFormData(getProfileFormData(author));
    setIsEditing(false);
  };

  if (authorLoading || postsLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-400">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-700 border-t-indigo-400" />
          <p className="text-sm font-medium">Loading author profile...</p>
        </div>
      </div>
    );
  }

  if (authorError || postsError) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 px-4 text-white flex items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-7 text-center shadow-2xl backdrop-blur-xl">
        <p className="mb-2 text-sm font-semibold text-red-300">
          {authorErrorMessage?.message ||
            postsErrorMessage?.message ||
            "Failed to load author profile."}
        </p>

        <Link to="/" className="mt-5 inline-block text-sm font-medium text-indigo-300 hover:text-indigo-200">
          Return home
        </Link>
        </div>
      </div>
    );
  }

  if (!author) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white flex items-center justify-center">
        <div className="rounded-2xl border border-white/10 bg-white/5 px-8 py-7 text-center shadow-2xl backdrop-blur-xl">
          <p className="text-lg font-semibold">Author not found</p>
          <Link to="/" className="mt-3 inline-block text-sm text-indigo-300 transition hover:text-indigo-200">Return home</Link>
        </div>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/10";

  const labelClass = "mb-2 block text-sm font-medium text-slate-300";

  return (
    <div className="relative min-h-screen overflow-hidden bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-indigo-400/10 blur-3xl" />
      </div>
      <nav className="relative mx-auto flex max-w-6xl items-center justify-between border-b border-white/5 px-4 py-5 sm:px-6">
        <Link to="/" className="text-lg font-bold tracking-tight transition hover:text-indigo-200 sm:text-xl">
          BlogSpace
        </Link>
        <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Writer profile</span>
      </nav>

      <main className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Link
          to={location.state?.from || "/"}
          className="mb-6 inline-block text-sm font-medium text-slate-400 transition hover:text-indigo-300"
        >
          ← Back
        </Link>

        {/* Profile card */}
        <section className="mb-10 overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-2xl shadow-black/20 backdrop-blur-xl">
          <div className="h-1 bg-linear-to-r from-indigo-500/80 via-violet-400/60 to-transparent" />
          <div className="p-6 sm:p-8">
          <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-start">
            {author.avatar ? (
              <img
                src={author.avatar}
                alt={`${author.name}'s avatar`}
                className="h-20 w-20 shrink-0 rounded-2xl border border-indigo-400/30 object-cover shadow-lg shadow-indigo-950/40"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/20 text-3xl font-bold text-indigo-200 shadow-lg shadow-indigo-950/40">
                {author.name?.charAt(0)?.toUpperCase() || "A"}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">Author</p>
              <h1 className="wrap-break-word text-3xl font-bold tracking-tight sm:text-4xl">
                {author.name || "Author"}
              </h1>

              {author.username && (
                <p className="mt-1 text-sm text-indigo-300">
                  @{author.username}
                </p>
              )}

              {author.email && (
                <p className="mt-2 break-all text-sm text-slate-400">
                  {author.email}
                </p>
              )}

              {author.bio && (
                <p className="mt-4 whitespace-pre-wrap wrap-break-word leading-7 text-slate-300">
                  {author.bio}
                </p>
              )}

              {(author.location || author.website) && (
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-400">
                  {author.location && <span>⌖ {author.location}</span>}

                  {author.website && (
                    <a
                      href={
                        /^https?:\/\//i.test(author.website)
                          ? author.website
                          : `https://${author.website}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-all text-indigo-300 hover:text-indigo-200 hover:underline"
                    >
                      Visit website ↗
                    </a>
                  )}
                </div>
              )}

              <p className="mt-4 text-sm text-slate-400">
                {posts.length} {posts.length === 1 ? "post" : "posts"}
              </p>

              {author.createdAt && (
                <p className="mt-1 text-xs text-slate-500">
                  Joined{" "}
                  {new Date(author.createdAt).toLocaleDateString(undefined, {
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                if (!isEditing) {
                  setFormData(getProfileFormData(author));
                }

                setIsEditing((previous) => !previous);
              }}
              className="shrink-0 rounded-xl border border-indigo-400/30 bg-indigo-500/10 px-4 py-2 text-sm font-medium text-indigo-200 transition hover:bg-indigo-500/20"
            >
              {isEditing ? "Close editor" : "Edit Profile"}
            </button>
          </div>

          {/* Edit form */}
          {isEditing && (
            <div className="border-t border-white/10 pt-6">
              <h2 className="mb-5 text-xl font-semibold">Edit profile</h2>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                }}
                className="grid gap-5 sm:grid-cols-2"
              >
                <div>
                  <label className={labelClass} htmlFor="name">
                    Display name
                  </label>
                  <input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    maxLength={100}
                    required
                    className={inputClass}
                    placeholder="Your name"
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="username">
                    Username
                  </label>
                  <input
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    minLength={3}
                    maxLength={30}
                    required
                    className={inputClass}
                    placeholder="yourusername"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="bio">
                    Bio
                  </label>
                  <textarea
                    id="bio"
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    maxLength={300}
                    rows={3}
                    className={`${inputClass} resize-y`}
                    placeholder="Tell readers a little about yourself"
                  />
                  <p className="mt-1 text-right text-xs text-slate-500">
                    {formData.bio.length}/300
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="avatar">
                    Avatar image URL
                  </label>
                  <input
                    id="avatar"
                    name="avatar"
                    type="url"
                    value={formData.avatar}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="https://example.com/avatar.jpg"
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="location">
                    Location
                  </label>
                  <input
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    maxLength={100}
                    className={inputClass}
                    placeholder="Your city"
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="website">
                    Website
                  </label>
                  <input
                    id="website"
                    name="website"
                    type="text"
                    value={formData.website}
                    onChange={handleChange}
                    maxLength={200}
                    className={inputClass}
                    placeholder="https://example.com"
                  />
                </div>

                <div className="flex flex-wrap gap-3 sm:col-span-2">
                  <button
                    type="submit"
                    className="rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400"
                  >
                    Save changes
                  </button>

                  <button
                    type="button"
                    onClick={handleCancel}
                    className="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-slate-300 transition hover:bg-white/5"
                  >
                    Cancel
                  </button>
                </div>

                <p className="text-xs text-slate-500 sm:col-span-2">
                  Saving is not connected yet. The next step will securely save
                  changes to your account.
                </p>
              </form>
            </div>
          )}
          </div>
        </section>

        {/* Author posts */}
        <section>
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">From the author</p>
              <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Posts by {author.name}</h2>
            </div>
            <span className="text-sm text-slate-500">{posts.length} total</span>
          </div>

          {posts.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-10 text-center backdrop-blur-xl">
              <p className="mb-2 text-lg font-semibold text-slate-200">No stories yet</p>
              <p className="text-sm text-slate-400">
                This author hasn't published any posts yet.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {posts.map((post) => (
                <Link
                  key={post._id}
                  to={`/posts/${post._id}`}
                  state={{ from: location.pathname }}
                  className="group block rounded-2xl border border-white/10 bg-white/5 p-5 shadow-lg shadow-black/10 backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-indigo-400/30 hover:bg-white/[0.07] sm:p-6"
                >
                  <h3 className="wrap-break-word text-lg font-semibold transition group-hover:text-indigo-200 sm:text-xl">
                    {post.title}
                  </h3>

                  {post.createdAt && (
                    <p className="mt-3 text-xs font-medium uppercase tracking-wider text-slate-500">
                      {new Date(post.createdAt).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}
                    </p>
                  )}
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
