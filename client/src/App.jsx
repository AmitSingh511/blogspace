import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPosts } from "./api/posts";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import EditPost from "./pages/EditPost";
import PostDetails from "./pages/PostDetails";
import CreatePost from "./pages/CreatePost";
function Posts() {
  const [selectedTag, setSelectedTag] = useState("");
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["posts", selectedTag],
    queryFn: () => getPosts(selectedTag),
  });
  if (isLoading) {
    return <h1>Loading Posts...</h1>;
  }

  if (isError) {
    return <h1>Error: {error.message}</h1>;
  }
  const allTags = [...new Set(data.posts.flatMap((post) => post.tags || []))];
  return (
    <div>
      <h1>Blog Posts</h1>
      <div>
        <button onClick={() => setSelectedTag("")}>All</button>

        {allTags.map((tag) => (
          <button key={tag} onClick={() => setSelectedTag(tag)}>
            {tag}
          </button>
        ))}
      </div>
      <Link to="/create-post">Create New Post</Link>
      {data.posts.map((post) => (
        <div key={post._id}>
          <Link to={`/posts/${post._id}`}>
            <h2>{post.title}</h2>
          </Link>

          <div dangerouslySetInnerHTML={{ __html: post.body }} />
          <p>Author: {post.author.name}</p>
        </div>
      ))}
    </div>
  );
}
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Posts />}></Route>
        <Route path="/posts/:id" element={<PostDetails />}></Route>
        <Route path="/create-post" element={<CreatePost />} />
        <Route path="/posts/:id/edit" element={<EditPost />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
