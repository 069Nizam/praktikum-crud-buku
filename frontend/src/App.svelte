
<script lang="ts">
  import { onMount } from "svelte";

  type Buku = {
    id: number;
    judul: string;
    penulis: string;
    penerbit: string;
    tahun_terbit: number;
    kategori: string;
  };

  const API_URL = "http://localhost:3000/api/buku";

  let buku: Buku[] = [];
  let loading = true;
  let error = "";
  let success = "";
  let search = "";
  let showModal = false;
  let editMode = false;
  let selectedId: number | null = null;

  let form = {
    judul: "",
    penulis: "",
    penerbit: "",
    tahun_terbit: new Date().getFullYear(),
    kategori: ""
  };

  async function getBuku() {
    loading = true;
    error = "";

    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Gagal mengambil data buku");
      }

      buku = await response.json();
    } catch (err) {
      error = err instanceof Error ? err.message : "Terjadi kesalahan";
    } finally {
      loading = false;
    }
  }

  function openAddModal() {
    editMode = false;
    selectedId = null;
    form = {
      judul: "",
      penulis: "",
      penerbit: "",
      tahun_terbit: new Date().getFullYear(),
      kategori: ""
    };
    showModal = true;
  }

  function openEditModal(item: Buku) {
    editMode = true;
    selectedId = item.id;
    form = {
      judul: item.judul,
      penulis: item.penulis,
      penerbit: item.penerbit,
      tahun_terbit: item.tahun_terbit,
      kategori: item.kategori
    };
    showModal = true;
  }

  async function saveBuku() {
    error = "";
    success = "";

    try {
      const url = editMode
        ? `${API_URL}/${selectedId}`
        : API_URL;

      const response = await fetch(url, {
        method: editMode ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal menyimpan buku");
      }

      showModal = false;
      success = editMode
        ? "Data buku berhasil diperbarui"
        : "Buku berhasil ditambahkan";

      await getBuku();
    } catch (err) {
      error = err instanceof Error ? err.message : "Terjadi kesalahan";
    }
  }

  async function deleteBuku(id: number) {
    const yakin = confirm("Apakah kamu yakin ingin menghapus buku ini?");

    if (!yakin) return;

    error = "";
    success = "";

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal menghapus buku");
      }

      success = "Buku berhasil dihapus";
      await getBuku();
    } catch (err) {
      error = err instanceof Error ? err.message : "Terjadi kesalahan";
    }
  }

  $: filteredBuku = buku.filter((item) =>
    `${item.judul} ${item.penulis} ${item.penerbit} ${item.kategori}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  onMount(getBuku);
</script>

<svelte:head>
  <title>Manajemen Data Buku</title>
  <meta name="description" content="Aplikasi CRUD Manajemen Data Buku" />
</svelte:head>

<div class="app">
  <aside class="sidebar">
    <div class="brand">
      <div class="brand-icon">B</div>
      <div>
        <h2>BookSpace</h2>
        <span>Library Management</span>
      </div>
    </div>

    <div class="menu-label">MENU UTAMA</div>

    <div class="menu-item active">
      <span>▦</span>
      Dashboard
    </div>

    <div class="menu-item">
      <span>▤</span>
      Data Buku
    </div>

    <div class="sidebar-bottom">
      <div class="profile-avatar">A</div>
      <div>
        <strong>Administrator</strong>
        <span>Pengelola Buku</span>
      </div>
    </div>
  </aside>

  <main class="main-content">
    <header class="topbar">
      <div>
        <p class="breadcrumb">Dashboard / Data Buku</p>
        <h1>Manajemen Data Buku</h1>
      </div>
      <div class="topbar-right">
        <span class="status-dot"></span>
        <span>API Terhubung</span>
      </div>
    </header>

    <section class="welcome">
      <div>
        <span class="eyebrow">LIBRARY MANAGEMENT SYSTEM</span>
        <h2>Selamat datang di BookSpace!</h2>
        <p>Kelola koleksi buku dengan lebih mudah dan terorganisir.</p>
      </div>
      <div class="welcome-icon">📚</div>
    </section>

    <section class="stats">
      <div class="stat-card">
        <div class="stat-icon blue">▤</div>
        <div>
          <span>Total Buku</span>
          <h2>{buku.length}</h2>
          <small>Seluruh koleksi buku</small>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon green">▣</div>
        <div>
          <span>Kategori</span>
          <h2>{new Set(buku.map((item) => item.kategori)).size}</h2>
          <small>Kategori tersedia</small>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon orange">✎</div>
        <div>
          <span>Data Ditampilkan</span>
          <h2>{filteredBuku.length}</h2>
          <small>Hasil pencarian</small>
        </div>
      </div>
    </section>

    <section class="content-card">
      <div class="section-heading">
        <div>
          <h2>Daftar Koleksi Buku</h2>
          <p>Kelola seluruh data buku yang tersimpan.</p>
        </div>

        <button class="primary-button" on:click={openAddModal}>
          <span>＋</span> Tambah Buku
        </button>
      </div>

      {#if success}
        <div class="alert success">{success}</div>
      {/if}

      {#if error}
        <div class="alert error">{error}</div>
      {/if}

      <div class="toolbar">
        <div class="search-box">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Cari judul, penulis, penerbit..."
            bind:value={search}
          />
        </div>
        <span class="result-count">{filteredBuku.length} buku ditemukan</span>
      </div>

      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>NO</th>
              <th>JUDUL BUKU</th>
              <th>PENULIS</th>
              <th>PENERBIT</th>
              <th>TAHUN</th>
              <th>KATEGORI</th>
              <th>AKSI</th>
            </tr>
          </thead>

          <tbody>
            {#if loading}
              <tr>
                <td colspan="7" class="empty-state">Memuat data buku...</td>
              </tr>
            {:else if filteredBuku.length === 0}
              <tr>
                <td colspan="7" class="empty-state">
                  <div class="empty-icon">📖</div>
                  <strong>Belum ada data buku</strong>
                  <p>Tambahkan buku pertama untuk mengisi koleksi.</p>
                </td>
              </tr>
            {:else}
              {#each filteredBuku as item, index}
                <tr>
                  <td>{index + 1}</td>
                  <td class="book-title">{item.judul}</td>
                  <td>{item.penulis}</td>
                  <td>{item.penerbit}</td>
                  <td>{item.tahun_terbit}</td>
                  <td><span class="category">{item.kategori}</span></td>
                  <td>
                    <div class="actions">
                      <button class="edit-button" on:click={() => openEditModal(item)}>
                        Edit
                      </button>
                      <button class="delete-button" on:click={() => deleteBuku(item.id)}>
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              {/each}
            {/if}
          </tbody>
        </table>
      </div>
    </section>

    <footer>
      CRUD Manajemen Data Buku · Svelte + Express API + MySQL
    </footer>
  </main>
</div>

{#if showModal}
  <div class="modal-backdrop" on:click={(event) => {
    if (event.target === event.currentTarget) showModal = false;
  }}>
    <div class="modal">
      <div class="modal-heading">
        <div>
          <h2>{editMode ? "Edit Data Buku" : "Tambah Buku Baru"}</h2>
          <p>Lengkapi informasi buku berikut.</p>
        </div>
        <button class="close-button" on:click={() => showModal = false}>×</button>
      </div>

      <form on:submit|preventDefault={saveBuku}>
        <label>
          Judul Buku
          <input required maxlength="150" bind:value={form.judul} placeholder="Masukkan judul buku" />
        </label>

        <label>
          Penulis
          <input required maxlength="100" bind:value={form.penulis} placeholder="Masukkan nama penulis" />
        </label>

        <label>
          Penerbit
          <input required maxlength="100" bind:value={form.penerbit} placeholder="Masukkan nama penerbit" />
        </label>

        <label>
          Tahun Terbit
          <input required type="number" min="1901" max="2155" bind:value={form.tahun_terbit} />
        </label>

        <label>
          Kategori
          <select required bind:value={form.kategori}>
            <option value="" disabled>Pilih kategori buku</option>
            <option value="Novel">Novel</option>
            <option value="Pendidikan">Pendidikan</option>
            <option value="Teknologi">Teknologi</option>
            <option value="Sejarah">Sejarah</option>
            <option value="Komik">Komik</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </label>

        <div class="modal-actions">
          <button type="button" class="cancel-button" on:click={() => showModal = false}>
            Batal
          </button>
          <button type="submit" class="primary-button">
            {editMode ? "Simpan Perubahan" : "Tambah Buku"}
          </button>
        </div>
      </form>
    </div>
  </div>
{/if}