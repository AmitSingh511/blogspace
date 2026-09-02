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
      await updatePost(
        id,
        {
          title,
          body,
          tags: tagsArray,
        },
        token,
      );

      navigate(`/posts/${id}`);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <h1>Loading post...</h1>;
  }

  if (isError) {
    return <h1>Error: {error.message}</h1>;
  }
  return (
    <div>
      <h1>Edit Post</h1>
      {submitError && <p>{submitError}</p>}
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
          {isSubmitting ? "Updating..." : "Update Post"}
        </button>
      </form>
    </div>
  );
}
export default EditPost;
