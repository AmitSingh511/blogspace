import { useState } from "react";
import { createPost } from "../api/posts";
import { useNavigate } from "react-router-dom";
import RichTextEditor from "../components/RichTextEditor";
export default function CreatePost() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [tags, setTags] = useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      setError("");
      const token = localStorage.getItem("token");
      console.log("TITLE:", title);
      console.log("BODY:", body);
      const tagsArray = tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag != "");
      const data = await createPost({ title, body, tags: tagsArray }, token);
      console.log("POST CREATED:", data);
      navigate("/");
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <div>
      <h1>Create Post</h1>
      {error && <p>{error}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>Title</label>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div>
          <label>Body</label>

          <RichTextEditor content={body} onChange={setBody} />
        </div>
        <div>
          <label>Tags</label>

          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="react, mongodb, javascript"
          />
        </div>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating..." : "Create Post"}
        </button>
      </form>
    </div>
  );
}
