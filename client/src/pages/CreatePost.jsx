import { useState } from "react";
import { useNavigate } from "react-router-dom";
import RichTextEditor from "../components/RichTextEditor";
import { createPost, uploadImage } from "../api/posts";

function CreatePost() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageUploading, setImageUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleImageUpload = async (e) => {
    const selectedImage = e.target.files[0];

    if (!selectedImage) return;

    try {
      setImageUploading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please login first");
        return;
      }

      const data = await uploadImage(selectedImage, token);
      setImageUrl(data.imageUrl);
    } catch (error) {
      setError(error.message);
    } finally {
      setImageUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setIsSubmitting(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please login first");
        return;
      }

      if (!title.trim()) {
        setError("Please enter a title");
        return;
      }

      if (!body || body === "<p></p>") {
        setError("Please write something in your post");
        return;
      }

      const tagsArray = tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0);

      await createPost(
        {
          title,
          body,
          tags: tagsArray,
          image: imageUrl,
        },
        token,
      );

      navigate("/");
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
      {/* Navigation */}
      <nav className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="text-xl font-bold tracking-tight"
        >
          BlogSpace
        </button>

        <button
          type="button"
          onClick={() => navigate("/")}
          className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition"
        >
          ← Back to Posts
        </button>
      </nav>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-6 pb-12">
        {/* Header */}
        <div className="pt-8 pb-8">
          <p className="text-sm font-semibold text-indigo-300 uppercase tracking-widest mb-4">
            New Post
          </p>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
            Write something worth reading.
          </h1>

          <p className="mt-4 text-slate-400 max-w-2xl leading-relaxed">
            Turn your thoughts, knowledge and experiences into something others
            can discover.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden"
        >
          {/* Title */}
          <div className="px-6 sm:px-8 pt-7 pb-6 border-b border-white/10">
            <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">
              Title
            </label>

            <input
              type="text"
              placeholder="Give your post a title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="
                w-full
                bg-transparent
                text-3xl
                sm:text-4xl
                font-bold
                text-white
                outline-none
                placeholder:text-slate-600
                focus:placeholder:text-slate-700
              "
            />
          </div>

          {/* Editor + Image */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6 sm:p-8">
            {/* Content */}
            <div className="min-w-0">
              <label className="mb-3 block text-xs font-semibold uppercase tracking-widest text-slate-500">
                Content
              </label>

              <div className="h-[360px] max-h-[360px] min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/40">
                <RichTextEditor content={body} onChange={setBody} />
              </div>

              <p className="mt-2 text-xs text-slate-600">
                Write your story using the rich text editor.
              </p>
            </div>

            {/* Featured Image */}
            <div className="min-w-0">
              <label className="mb-3 block text-xs font-semibold uppercase tracking-widest text-slate-500">
                Featured Image
              </label>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="
                    w-full
                    cursor-pointer
                    rounded-xl
                    border
                    border-white/10
                    bg-white/5
                    px-4
                    py-3
                    text-sm
                    text-slate-400
                    file:mr-4
                    file:rounded-lg
                    file:border-0
                    file:bg-indigo-500
                    file:px-3
                    file:py-2
                    file:text-xs
                    file:font-semibold
                    file:text-white
                    hover:file:bg-indigo-400
                  "
                />

                {imageUploading && (
                  <div className="mt-4 flex items-center gap-3 text-sm text-slate-400">
                    <div className="w-4 h-4 border-2 border-white/20 border-t-indigo-400 rounded-full animate-spin" />
                    Uploading image...
                  </div>
                )}

                {imageUrl && !imageUploading && (
                  <div className="mt-4 overflow-hidden rounded-xl border border-white/10">
                    <img
                      src={`${import.meta.env.VITE_API_URL}${imageUrl}`}
                      alt="Uploaded preview"
                      className="h-[300px] w-full object-cover"
                    />
                  </div>
                )}

                {!imageUrl && !imageUploading && (
                  <div className="mt-4 flex min-h-[300px] items-center justify-center rounded-xl border border-dashed border-white/10 bg-slate-950/30 text-center px-6">
                    <div>
                      <div className="text-3xl mb-3">🖼️</div>

                      <p className="text-sm text-slate-500">
                        Your featured image will appear here
                      </p>

                      <p className="text-xs text-slate-600 mt-1">
                        Choose an image to preview it
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="px-6 sm:px-8 pb-6">
            <label className="mb-3 block text-xs font-semibold uppercase tracking-widest text-slate-500">
              Tags
            </label>

            <input
              type="text"
              placeholder="react, mongodb, javascript"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="
                w-full
                rounded-2xl
                border
                border-white/10
                bg-white/5
                px-4
                py-3.5
                text-sm
                text-white
                placeholder:text-slate-600
                outline-none
                transition
                focus:border-indigo-400/40
                focus:bg-white/[0.07]
                focus:ring-2
                focus:ring-indigo-500/10
              "
            />

            <p className="mt-2 text-xs text-slate-600">
              Separate multiple tags with commas.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mx-6 sm:mx-8 mb-6 rounded-2xl border border-red-400/10 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {/* Footer */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-white/10 bg-white/[0.02] px-6 sm:px-8 py-5">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="
                rounded-xl
                px-5
                py-3
                text-sm
                font-medium
                text-slate-400
                transition
                hover:bg-white/5
                hover:text-white
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting || imageUploading}
              className="
                rounded-xl
                bg-indigo-500
                px-7
                py-3
                text-sm
                font-semibold
                text-white
                shadow-lg
                shadow-indigo-500/20
                transition
                hover:bg-indigo-400
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {isSubmitting ? "Publishing..." : "Publish Post"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default CreatePost;
