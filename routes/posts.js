const express = require("express");
const db = require("../db");
const requireAuth = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const [posts] = await db.execute(`
      SELECT p.id, p.title, p.content, p.created_at, p.updated_at,
             u.id AS user_id, u.name AS author,
             (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count
      FROM posts p
      JOIN users u ON u.id = p.user_id
      ORDER BY p.created_at DESC
    `);
    res.json(posts);
  } catch (error) {
    console.error("Get posts error:", error.message);
    res.status(500).json({ message: "Could not load posts." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const [posts] = await db.execute(`
      SELECT p.id, p.title, p.content, p.created_at, p.updated_at,
             u.id AS user_id, u.name AS author
      FROM posts p JOIN users u ON u.id = p.user_id
      WHERE p.id = ?
    `, [req.params.id]);

    if (!posts.length) return res.status(404).json({ message: "Post not found." });

    const [comments] = await db.execute(`
      SELECT c.id, c.content, c.created_at, u.id AS user_id, u.name AS author
      FROM comments c JOIN users u ON u.id = c.user_id
      WHERE c.post_id = ? ORDER BY c.created_at ASC
    `, [req.params.id]);

    res.json({ ...posts[0], comments });
  } catch (error) {
    console.error("Get post error:", error.message);
    res.status(500).json({ message: "Could not load this post." });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const title = String(req.body.title || "").trim();
    const content = String(req.body.content || "").trim();

    if (!title || !content) return res.status(400).json({ message: "Title and content are required." });
    if (title.length > 180) return res.status(400).json({ message: "Title must be 180 characters or fewer." });

    const [result] = await db.execute(
      "INSERT INTO posts (user_id, title, content) VALUES (?, ?, ?)",
      [req.user.id, title, content]
    );
    res.status(201).json({ message: "Post published.", id: result.insertId });
  } catch (error) {
    console.error("Create post error:", error.message);
    res.status(500).json({ message: "Could not publish the post." });
  }
});

router.put("/:id", requireAuth, async (req, res) => {
  try {
    const title = String(req.body.title || "").trim();
    const content = String(req.body.content || "").trim();
    if (!title || !content) return res.status(400).json({ message: "Title and content are required." });

    const [result] = await db.execute(
      "UPDATE posts SET title = ?, content = ? WHERE id = ? AND user_id = ?",
      [title, content, req.params.id, req.user.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: "Post not found or you cannot edit it." });
    res.json({ message: "Post updated." });
  } catch (error) {
    console.error("Update post error:", error.message);
    res.status(500).json({ message: "Could not update the post." });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const [result] = await db.execute(
      "DELETE FROM posts WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: "Post not found or you cannot delete it." });
    res.json({ message: "Post deleted." });
  } catch (error) {
    console.error("Delete post error:", error.message);
    res.status(500).json({ message: "Could not delete the post." });
  }
});

router.post("/:id/comments", requireAuth, async (req, res) => {
  try {
    const content = String(req.body.content || "").trim();
    if (!content) return res.status(400).json({ message: "Write a comment first." });
    if (content.length > 1000) return res.status(400).json({ message: "Comment must be 1000 characters or fewer." });

    const [post] = await db.execute("SELECT id FROM posts WHERE id = ?", [req.params.id]);
    if (!post.length) return res.status(404).json({ message: "Post not found." });

    const [result] = await db.execute(
      "INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)",
      [req.params.id, req.user.id, content]
    );
    res.status(201).json({ message: "Comment added.", id: result.insertId });
  } catch (error) {
    console.error("Add comment error:", error.message);
    res.status(500).json({ message: "Could not add the comment." });
  }
});

module.exports = router;
