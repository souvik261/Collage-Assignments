import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/blogs";

function App() {
  const [blogs, setBlogs] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBlogs = async () => {
    try {
      const res = await axios.get(API);
      setBlogs(res.data);
      setError("");
    } catch {
      setError("Unable to load blogs. Start JSON Server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBlogs();
  }, []);

  const saveBlog = async () => {
    if (!title || !content) return alert("Fill all fields");
    if (content.trim().split(/\s+/).length > 1000)
      return alert("Maximum 1000 words allowed");

    try {
      if (editId) {
        await axios.put(`${API}/${editId}`, { title, content });
      } else {
        await axios.post(API, { title, content });
      }
      setTitle("");
      setContent("");
      setEditId(null);
      loadBlogs();
    } catch {
      setError("Unable to save blog.");
    }
  };

  const editBlog = (blog) => {
    setTitle(blog.title);
    setContent(blog.content);
    setEditId(blog.id);
  };

  const deleteBlog = async (id) => {
    try {
      await axios.delete(`${API}/${id}`);
      loadBlogs();
    } catch {
      setError("Unable to delete blog.");
    }
  };

  const filtered = blogs.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <h1>My Blog Application</h1>

      <input placeholder="Blog Title" value={title}
        onChange={e => setTitle(e.target.value)} />

      <textarea placeholder="Write Blog Content"
        value={content}
        onChange={e => setContent(e.target.value)} />

      <button onClick={saveBlog}>
        {editId ? "Update Blog" : "Add Blog"}
      </button>

      <input placeholder="Search Blog" value={search}
        onChange={e => setSearch(e.target.value)} />

      <h2>All Blogs</h2>

      {loading && <p>Loading...</p>}
      {error && <p>{error}</p>}
      {!loading && !error && filtered.length === 0 &&
        <p>No blogs available.</p>}

      {filtered.map(blog => (
        <div className="blog" key={blog.id}>
          <h2>{blog.title}</h2>
          <p>{blog.content}</p>
          <button onClick={() => editBlog(blog)}>Edit</button>
          <button onClick={() => deleteBlog(blog.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}

export default App;