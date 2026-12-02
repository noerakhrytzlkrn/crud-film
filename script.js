const API_URL = "https://jsonplaceholder.typicode.com/posts";
const HEADERS = { "Content-Type": "application/json; charset=UTF-8" };

const daftarFilmEl = document.getElementById("daftar-film");
const formTitleEl = document.getElementById("form-title");
const inputId = document.getElementById("film-id");
const inputJudul = document.getElementById("judul");
const inputSinopsis = document.getElementById("sinopsis");
const btnSimpan = document.getElementById("btn-simpan");

let daftarFilm = [];

// ===== READ =====
async function ambilFilm() {
  try {
    const response = await fetch(`${API_URL}?_limit=10`);
    if (!response.ok) {
      throw new Error("Gagal mengambil data (status " + response.status + ")");
    }
    daftarFilm = await response.json();
    tampilkanFilm();
  } catch (error) {
    daftarFilmEl.textContent = "Terjadi kesalahan: " + error.message;
  }
}

function tampilkanFilm() {
  daftarFilmEl.innerHTML = "";

  if (daftarFilm.length === 0) {
    daftarFilmEl.textContent = "Belum ada film.";
    return;
  }

  daftarFilm.forEach((film) => {
    const item = document.createElement("div");
    item.className = "film-item";

    const judul = document.createElement("h3");
    judul.textContent = film.title;

    const sinopsis = document.createElement("p");
    sinopsis.textContent = film.body;

    const tombolEdit = document.createElement("button");
    tombolEdit.textContent = "Edit";
    tombolEdit.addEventListener("click", () => isiForm(film));

    const tombolHapus = document.createElement("button");
    tombolHapus.textContent = "Hapus";
    tombolHapus.className = "btn-hapus";
    tombolHapus.addEventListener("click", () => hapusFilm(film.id));

    item.append(judul, sinopsis, tombolEdit, tombolHapus);
    daftarFilmEl.appendChild(item);
  });
}

// ===== CREATE =====
async function tambahFilm(judul, sinopsis) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: HEADERS,
    body: JSON.stringify({ title: judul, body: sinopsis, userId: 1 }),
  });
  if (!response.ok) {
    throw new Error("Gagal menambah film (status " + response.status + ")");
  }
  const data = await response.json();
  // API selalu membalas id 101, jadi kita beri id unik sendiri
  daftarFilm.unshift({ ...data, id: Date.now(), lokal: true });
}

// ===== UPDATE =====
async function ubahFilm(id, judul, sinopsis) {
  const film = daftarFilm.find((f) => f.id === id);

  if (!film.lokal) {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: HEADERS,
      body: JSON.stringify({ id, title: judul, body: sinopsis, userId: film.userId }),
    });
    if (!response.ok) {
      throw new Error("Gagal mengubah film (status " + response.status + ")");
    }
  }

  film.title = judul;
  film.body = sinopsis;
}

// ===== DELETE =====
async function hapusFilm(id) {
  if (!confirm("Yakin ingin menghapus film ini?")) return;

  try {
    const film = daftarFilm.find((f) => f.id === id);

    if (!film.lokal) {
      const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!response.ok) {
        throw new Error("Gagal menghapus film (status " + response.status + ")");
      }
    }

    daftarFilm = daftarFilm.filter((f) => f.id !== id);
    tampilkanFilm();
  } catch (error) {
    alert(error.message);
  }
}

// ===== FORM =====
function isiForm(film) {
  inputId.value = film.id;
  inputJudul.value = film.title;
  inputSinopsis.value = film.body;
  formTitleEl.textContent = "Edit Film";
  btnSimpan.textContent = "Simpan Perubahan";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetForm() {
  inputId.value = "";
  inputJudul.value = "";
  inputSinopsis.value = "";
  formTitleEl.textContent = "Tambah Film";
  btnSimpan.textContent = "Simpan";
}

btnSimpan.addEventListener("click", async () => {
  const judul = inputJudul.value.trim();
  const sinopsis = inputSinopsis.value.trim();

  if (!judul || !sinopsis) {
    alert("Judul dan sinopsis wajib diisi!");
    return;
  }

  btnSimpan.disabled = true;
  try {
    if (inputId.value) {
      await ubahFilm(Number(inputId.value), judul, sinopsis);
    } else {
      await tambahFilm(judul, sinopsis);
    }
    resetForm();
    tampilkanFilm();
  } catch (error) {
    alert(error.message);
  } finally {
    btnSimpan.disabled = false;
  }
});

// Jalankan saat halaman dibuka
ambilFilm();