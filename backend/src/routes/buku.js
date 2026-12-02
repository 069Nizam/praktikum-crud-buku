const express = require("express");
const router = express.Router();
const db = require("../config/database");

router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM buku ORDER BY id DESC");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil data buku" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { judul, penulis, penerbit, tahun_terbit, kategori } = req.body;

    if (!judul || !penulis || !penerbit || !tahun_terbit || !kategori) {
      return res.status(400).json({ message: "Semua data wajib diisi" });
    }

    const [result] = await db.query(
      "INSERT INTO buku (judul, penulis, penerbit, tahun_terbit, kategori) VALUES (?, ?, ?, ?, ?)",
      [judul, penulis, penerbit, tahun_terbit, kategori],
    );

    res
      .status(201)
      .json({ message: "Buku berhasil ditambahkan", id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: "Gagal menambahkan buku" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { judul, penulis, penerbit, tahun_terbit, kategori } = req.body;
    const { id } = req.params;

    if (!judul || !penulis || !penerbit || !tahun_terbit || !kategori) {
      return res.status(400).json({ message: "Semua data wajib diisi" });
    }

    const [result] = await db.query(
      "UPDATE buku SET judul=?, penulis=?, penerbit=?, tahun_terbit=?, kategori=? WHERE id=?",
      [judul, penulis, penerbit, tahun_terbit, kategori, id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Buku tidak ditemukan" });
    }

    res.json({ message: "Buku berhasil diperbarui" });
  } catch (error) {
    res.status(500).json({ message: "Gagal memperbarui buku" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM buku WHERE id=?", [
      req.params.id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Buku tidak ditemukan" });
    }

    res.json({ message: "Buku berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ message: "Gagal menghapus buku" });
  }
});

module.exports = router;
