require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Create backend/.env using .env.example.");
  process.exit(1);
}

app.use(cors({ origin: ["http://localhost:5173"], credentials: false }));
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({ message: "Blog Platform API is running." });
});

app.use("/api/auth", require("./routes/auth"));
app.use("/api/posts", require("./routes/posts"));
app.use("/api/comments", require("./routes/comments"));

app.use((req, res) => res.status(404).json({ message: "API route not found." }));

async function startServer() {
  try {
    await db.query("SELECT 1");
    console.log("MySQL connected successfully.");
    app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
  } catch (error) {
    console.error("Database connection failed:", error.message);
    console.error("Check that MySQL is running and backend/.env has the correct settings.");
    process.exit(1);
  }
}

startServer();
