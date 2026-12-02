const express = require("express");
const cors = require("cors");
const db = require("./config/database");

const app = express();

app.use(cors());
app.use(express.json());

const bukuRoutes = require("./routes/buku");

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "API CRUD Buku berjalan",
  });
});

app.use("/api/buku", bukuRoutes);

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await db.query("SELECT 1");
    console.log("Koneksi database berhasil!");

    app.listen(PORT, () => {
      console.log(`Server berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Koneksi database gagal:", error.message);
  }
}

startServer();
