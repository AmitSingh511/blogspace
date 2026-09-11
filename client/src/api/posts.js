const API_URL=import.meta.env.VITE_API_URL;
export const getPosts=async(tag="")=>{
  const url=tag?`${API_URL}/api/posts?tag=${encodeURIComponent(tag)}`:`${API_URL}/api/posts`;
      const response = await fetch(url);
    if(!response.ok){
        throw new Error("failed to fetch posts");
    }
    return response.json();
}

export const getPost = async (id) => {
  const response = await fetch(`${API_URL}/api/posts/${id}`);

  if (!response.ok) {
    throw new Error("Failed to fetch post");
  }

  return response.json();
};
export const createPost=async(postData,token)=>{
  const response = await fetch(`${API_URL}/api/posts`,{
    method:"POST",
    headers:{
      "Content-Type":"application/json",
      Authorization:`Bearer ${token}`,
    },
    body:JSON.stringify(postData),
  });
  const data=response.json();
  if(!response.ok){
    throw new Error (data.message||"Failed to create post");
  }
  return data;
};
export const updatePost=async(id,postData,token)=>{
  const response=await fetch(`${API_URL}/api/posts/${id}`,{
    method:'PUT',
    headers:{
      "Content-Type":"application/json",
      Authorization:`Bearer ${token}`,
    },
    body:JSON.stringify(postData),
  });
  const data=await response.json();
  if(!response.ok){
     throw new Error(data.message||"Failed to update Post");
  }
  return data;
}
export const deletePost=async(id,token)=>{
const response=await fetch(`${API_URL}/api/posts/${id}`,{
  method:'DELETE',
  headers:{
    Authorization:`Bearer ${token}`,
  },
});
const data=await response.json();
if(!response.ok){
  throw new Error(data.message||"Failed to delete post");
}
return data;
}
export const getComments=async(postId)=>{
  const response=await fetch(`${API_URL}/api/posts/${postId}/comments`);
  if(!response.ok){
    throw new Error("Failed to Fetch Comments");
  }
  return response.json();
};
export const createComment = async (postId, body, token, parentComment = null) => {
  const response = await fetch(
    `${API_URL}/api/posts/${postId}/comments`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ body , parentComment}),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create comment");
  }

  return data;
};
export const deleteComment = async (commentId, token) => {
  const response = await fetch(
    `${API_URL}/api/posts/comments/${commentId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete comment");
  }

  return data;
};
export const uploadImage = async (image, token) => {
  const formData = new FormData();

  formData.append("image", image);

  const response = await fetch(`${API_URL}/api/uploads`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to upload image");
  }

  return data;
};
export const likeComment=async(commentId,token)=>{
  const response=await fetch(`${API_URL}/api/posts/comments/${commentId}/like`,{
    method:"PUT",headers:{Authorization:`Bearer ${token}`,},
  });
const data=await response.json();
if(!response.ok){
  throw new Error(data.message||"failed to like comment");
}
return data;
} 
export const dislikeComment=async(commentId,token)=>{
  const response=await fetch(`${API_URL}/api/posts/comments/${commentId}/dislike`,
    {
      method:"PUT",headers:{Authorization:`Bearer ${token}`,},
    }
  );
  const data=await response.json();
  if(!response.ok){
    throw new Error(data.message || "Failed to dislike comment");
  }
  return data;
}