const express = require("express");
const db = require("../db");
const requireAuth = require("../middleware/auth");

const router = express.Router();

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const [result] = await db.execute(
      "DELETE FROM comments WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );
    if (!result.affectedRows) {
      return res.status(404).json({ message: "Comment not found or you cannot delete it." });
    }
    res.json({ message: "Comment deleted." });
  } catch (error) {
    console.error("Delete comment error:", error.message);
    res.status(500).json({ message: "Could not delete the comment." });
  }
});

module.exports = router;
