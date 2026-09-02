import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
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
    return <h1>Loading post...</h1>;
  }

  if (isError) {
    return <h1>Error: {error.message}</h1>;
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
    if (!confirmed) {
      return;
    }
    try {
      const token = localStorage.getItem("token");

      console.log("POST ID:", id);
      console.log("TOKEN EXISTS:", !!token);

      const data = await deletePost(id, token);

      console.log("DELETE RESPONSE:", data);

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
  return (
    <div>
      <Link to="/">← Back to Posts</Link>
      <h1>{post.title}</h1>
      <div dangerouslySetInnerHTML={{ __html: post.body }} />
      <p>Author: {post.author.name}</p>
      {post.author._id === currentUserId && (
        <div>
          <Link to={`/posts/${post._id}/edit`}>Edit Post</Link>
          <button onClick={handleDelete}>Delete Post</button>
        </div>
      )}
      <hr />

      <h2>Comments</h2>
      <form onSubmit={handleCommentSubmit}>
        <textarea
          value={commentBody}
          onChange={(e) => setCommentBody(e.target.value)}
          placeholder="Write a comment..."
        />

        <button type="submit" disabled={commentSubmitting}>
          {commentSubmitting ? "Posting..." : "Post Comment"}
        </button>
      </form>

      {commentError && <p>{commentError}</p>}
      {commentsLoading && <p>Loading comments...</p>}

      {commentsError && (
        <p>Error loading comments: {commentsErrorMessage.message}</p>
      )}

      {!commentsLoading && !commentsError && (
        <>
          {commentsData.comments.length === 0 ? (
            <p>No comments yet.</p>
          ) : (
            commentsData.comments.map((comment) => (
              <div key={comment._id}>
                <p>{comment.body}</p>
                <p>By: {comment.author.name}</p>
                {comment.author._id === currentUserId && (
                  <button onClick={() => handleDeleteComment(comment._id)}>
                    Delete
                  </button>
                )}
              </div>
            ))
          )}
        </>
      )}
    </div>
  );
}

export default PostDetails;
