import { useEffect, useState } from "react";
import { BookOpen, Plus, LogIn, LogOut, User, MessageCircle, Pencil, Trash2, X, Send, Search } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function App() {
  const [posts, setPosts] = useState([]);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("blogUser");
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("blogToken") || "");
  const [view, setView] = useState("home");
  const [selectedPost, setSelectedPost] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [postForm, setPostForm] = useState({ title: "", content: "" });
  const [commentText, setCommentText] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function showMessage(text) {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 3500);
  }

  async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Something went wrong.");
    return data;
  }

  async function loadPosts() {
    try {
      const data = await request("/posts");
      setPosts(data);
    } catch (error) {
      showMessage(error.message + " Make sure the backend and MySQL are running.");
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  async function openPost(id) {
    try {
      const data = await request(`/posts/${id}`);
      setSelectedPost(data);
      setView("detail");
    } catch (error) {
      showMessage(error.message);
    }
  }

  async function handleAuth(event) {
    event.preventDefault();
    setLoading(true);
    try {
      const endpoint = authMode === "register" ? "/auth/register" : "/auth/login";
      const data = await request(endpoint, { method: "POST", body: JSON.stringify(authForm) });
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem("blogToken", data.token);
      localStorage.setItem("blogUser", JSON.stringify(data.user));
      setAuthForm({ name: "", email: "", password: "" });
      setView("home");
      showMessage(data.message);
    } catch (error) {
      showMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    setToken("");
    setUser(null);
    localStorage.removeItem("blogToken");
    localStorage.removeItem("blogUser");
    setView("home");
    setSelectedPost(null);
    showMessage("You have logged out.");
  }

  function startNewPost() {
    setEditingId(null);
    setPostForm({ title: "", content: "" });
    setView("editor");
  }

  function startEdit(post) {
    setEditingId(post.id);
    setPostForm({ title: post.title, content: post.content });
    setView("editor");
  }

  async function savePost(event) {
    event.preventDefault();
    try {
      const path = editingId ? `/posts/${editingId}` : "/posts";
      await request(path, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(postForm)
      });
      setPostForm({ title: "", content: "" });
      setEditingId(null);
      setView("home");
      await loadPosts();
      showMessage(editingId ? "Post updated." : "Your post is published.");
    } catch (error) {
      showMessage(error.message);
    }
  }

  async function deletePost(id) {
    if (!window.confirm("Delete this blog post? Its comments will also be deleted.")) return;
    try {
      await request(`/posts/${id}`, { method: "DELETE" });
      setSelectedPost(null);
      setView("home");
      await loadPosts();
      showMessage("Post deleted.");
    } catch (error) {
      showMessage(error.message);
    }
  }

  async function addComment(event) {
    event.preventDefault();
    if (!selectedPost) return;
    try {
      await request(`/posts/${selectedPost.id}/comments`, {
        method: "POST",
        body: JSON.stringify({ content: commentText })
      });
      setCommentText("");
      await openPost(selectedPost.id);
      await loadPosts();
    } catch (error) {
      showMessage(error.message);
    }
  }

  async function deleteComment(id) {
    try {
      await request(`/comments/${id}`, { method: "DELETE" });
      await openPost(selectedPost.id);
      await loadPosts();
      showMessage("Comment deleted.");
    } catch (error) {
      showMessage(error.message);
    }
  }

  const filteredPosts = posts.filter((post) =>
    `${post.title} ${post.content} ${post.author}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => { setView("home"); setSelectedPost(null); }}>
          <span className="brand-icon"><BookOpen size={22} /></span>
          <span>WriteSpace<small>STORIES THAT CONNECT</small></span>
        </button>
        <nav>
          <button className={view === "home" ? "nav-link active" : "nav-link"} onClick={() => { setView("home"); setSelectedPost(null); }}>Explore</button>
          {user ? (
            <>
              <span className="welcome"><User size={15} /> {user.name}</span>
              <button className="nav-link" onClick={logout}><LogOut size={16} /> Logout</button>
              <button className="primary small" onClick={startNewPost}><Plus size={16} /> Write a post</button>
            </>
          ) : (
            <button className="primary small" onClick={() => { setAuthMode("login"); setView("auth"); }}><LogIn size={16} /> Sign in</button>
          )}
        </nav>
      </header>

      {message && <div className="toast">{message}<button onClick={() => setMessage("")}><X size={16} /></button></div>}

      <main>
        {view === "home" && (
          <>
            <section className="hero">
              <div className="hero-copy">
                <span className="eyebrow">A PLACE FOR YOUR IDEAS</span>
                <h1>Read, write, and<br /><em>share your story.</em></h1>
                <p>Thoughtful stories begin with a simple idea. Discover posts from the community or publish something of your own.</p>
                <button className="primary" onClick={() => user ? startNewPost() : (setAuthMode("register"), setView("auth"))}>
                  <Plus size={17} /> Start writing
                </button>
              </div>
              <div className="hero-art"><div className="art-card"><BookOpen size={54} /><span>YOUR NEXT<br />CHAPTER STARTS HERE</span></div><div className="art-dot dot-one"></div><div className="art-dot dot-two"></div></div>
            </section>

            <section className="feed-section">
              <div className="section-heading">
                <div><span className="eyebrow">COMMUNITY STORIES</span><h2>Latest articles</h2></div>
                <label className="search-box"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search stories..." /></label>
              </div>
              {filteredPosts.length === 0 ? (
                <div className="empty-state"><BookOpen size={34} /><h3>No stories found</h3><p>Be the first to share an idea with the community.</p>{user && <button className="primary" onClick={startNewPost}>Create a post</button>}</div>
              ) : (
                <div className="post-grid">
                  {filteredPosts.map((post) => (
                    <article className="post-card" key={post.id}>
                      <div className="post-card-top"><span className="category-tag">COMMUNITY</span><span className="date">{new Date(post.created_at).toLocaleDateString()}</span></div>
                      <button className="post-title-button" onClick={() => openPost(post.id)}><h3>{post.title}</h3></button>
                      <p className="excerpt">{post.content.length > 155 ? post.content.slice(0, 155) + "..." : post.content}</p>
                      <div className="post-footer"><span className="author-avatar">{post.author.charAt(0).toUpperCase()}</span><span className="author-name">{post.author}</span><button className="comment-count" onClick={() => openPost(post.id)}><MessageCircle size={15} /> {post.comment_count}</button></div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {view === "auth" && (
          <section className="form-page">
            <div className="form-card">
              <span className="eyebrow">{authMode === "register" ? "JOIN THE COMMUNITY" : "WELCOME BACK"}</span>
              <h2>{authMode === "register" ? "Create your account" : "Sign in to WriteSpace"}</h2>
              <p className="form-intro">Share ideas, publish stories, and join the conversation.</p>
              <form onSubmit={handleAuth}>
                {authMode === "register" && <label>Your name<input required maxLength="80" value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} placeholder="Enter your name" /></label>}
                <label>Email address<input required type="email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} placeholder="you@example.com" /></label>
                <label>Password<input required type="password" minLength="6" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} placeholder="At least 6 characters" /></label>
                <button className="primary full" disabled={loading}>{loading ? "Please wait..." : authMode === "register" ? "Create account" : "Sign in"}</button>
              </form>
              <p className="switch-auth">{authMode === "register" ? "Already have an account?" : "New to WriteSpace?"} <button onClick={() => setAuthMode(authMode === "register" ? "login" : "register")}>{authMode === "register" ? "Sign in" : "Create an account"}</button></p>
              <button className="back-link" onClick={() => setView("home")}>← Back to stories</button>
            </div>
          </section>
        )}

        {view === "editor" && (
          <section className="editor-page">
            <div className="editor-heading"><span className="eyebrow">YOUR CREATIVE SPACE</span><h2>{editingId ? "Edit your story" : "Write a new story"}</h2><p>Put your thoughts into words and share them with the community.</p></div>
            <form className="editor-card" onSubmit={savePost}>
              <label>Post title<input required maxLength="180" value={postForm.title} onChange={(e) => setPostForm({ ...postForm, title: e.target.value })} placeholder="Give your story a title..." /></label>
              <label>Your story<textarea required rows="12" value={postForm.content} onChange={(e) => setPostForm({ ...postForm, content: e.target.value })} placeholder="Start writing here..." /></label>
              <div className="editor-actions"><button type="button" className="secondary" onClick={() => setView("home")}>Cancel</button><button className="primary"><Plus size={16} /> {editingId ? "Save changes" : "Publish story"}</button></div>
            </form>
          </section>
        )}

        {view === "detail" && selectedPost && (
          <section className="detail-page">
            <button className="back-link" onClick={() => setView("home")}>← Back to all stories</button>
            <article className="article">
              <span className="category-tag">COMMUNITY STORY</span>
              <h1>{selectedPost.title}</h1>
              <div className="article-meta"><span className="author-avatar">{selectedPost.author.charAt(0).toUpperCase()}</span><strong>{selectedPost.author}</strong><span>·</span><span>{new Date(selectedPost.created_at).toLocaleDateString()}</span></div>
              <div className="article-content">{selectedPost.content}</div>
              {user && user.id === selectedPost.user_id && (
                <div className="owner-actions"><button className="secondary" onClick={() => startEdit(selectedPost)}><Pencil size={15} /> Edit post</button><button className="danger" onClick={() => deletePost(selectedPost.id)}><Trash2 size={15} /> Delete post</button></div>
              )}
            </article>
            <section className="comments-panel">
              <h2><MessageCircle size={21} /> Discussion ({selectedPost.comments.length})</h2>
              {user ? (
                <form className="comment-form" onSubmit={addComment}><textarea required maxLength="1000" rows="3" value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="Share your thoughts..." /><button className="primary"><Send size={15} /> Add comment</button></form>
              ) : <p className="login-note">Please <button onClick={() => { setAuthMode("login"); setView("auth"); }}>sign in</button> to join the discussion.</p>}
              <div className="comment-list">
                {selectedPost.comments.map((comment) => (
                  <div className="comment" key={comment.id}><span className="author-avatar">{comment.author.charAt(0).toUpperCase()}</span><div className="comment-body"><div className="comment-meta"><strong>{comment.author}</strong><span>{new Date(comment.created_at).toLocaleString()}</span></div><p>{comment.content}</p></div>{user && user.id === comment.user_id && <button className="icon-button" title="Delete comment" onClick={() => deleteComment(comment.id)}><Trash2 size={15} /></button>}</div>
                ))}
                {selectedPost.comments.length === 0 && <p className="no-comments">No comments yet. Start the conversation.</p>}
              </div>
            </section>
          </section>
        )}
      </main>

      <footer><div className="footer-brand"><BookOpen size={19} /> WriteSpace</div><span>Built for sharing ideas · Thiranex Task 4</span><span>© {new Date().getFullYear()} WriteSpace</span></footer>
    </div>
  );
}

export default App;
