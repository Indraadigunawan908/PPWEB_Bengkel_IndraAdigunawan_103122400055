import { useEffect, useState } from 'react';
import './App.css';
import KartuServis from './components/KartuServis';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const API = `${BASE}/servis`;

const hariIni = () => new Date().toISOString().slice(0, 10);

const formKosong = () => ({
  namaPelanggan: '',
  platNomor: '',
  jenisKendaraan: 'motor',
  keluhan: '',
  biaya: 0,
  tanggalMasuk: hariIni(),
  status: 'antri',
  sudahDibayar: false,
  catatan: '',
});

// Helper fetch: melempar Error berisi pesan dari backend jika gagal
async function request(url, options = {}) {
  const token = sessionStorage.getItem('token');
  const res = await fetch(url, {
    ...options,
    headers: { ...options.headers, ...(token && { Authorization: `Bearer ${token}` }) },
  });
  const data = await res.json();
  if (!res.ok) {
    const pesan = Array.isArray(data.message) ? data.message.join(', ') : data.message;
    if (res.status === 401 && token) {
      sessionStorage.removeItem('token');
      window.location.reload();
    }
    throw new Error(pesan || 'Terjadi kesalahan');
  }
  return data;
}

export default function App() {
  const [daftar, setDaftar] = useState([]);
  const [form, setForm] = useState(formKosong());
  const [editId, setEditId] = useState(null);
  const [pesan, setPesan] = useState(null); // { teks, ok }
  const [masuk, setMasuk] = useState(() => !!sessionStorage.getItem('token'));
  const [login, setLogin] = useState({ username: '', password: '' });
  const [teksAI, setTeksAI] = useState('');
  const [memproses, setMemproses] = useState(false);

  async function kirimLogin(e) {
    e.preventDefault();
    try {
      const r = await request(`${BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(login),
      });
      sessionStorage.setItem('token', r.token);
      setLogin({ username: '', password: '' });
      setMasuk(true);
    } catch (err) {
      tampilPesan(err.message, false);
    }
  }

  // AI hanya mengisi form sebagai draf; penyimpanan tetap lewat tombol Simpan
  async function buatDraf() {
    setMemproses(true);
    try {
      const draf = await request(`${BASE}/ai/draft-servis`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teks: teksAI }),
      });
      setEditId(null);
      setForm({ ...formKosong(), ...draf });
      tampilPesan('Draf terisi. Periksa dulu, lalu klik Simpan.');
    } catch (err) {
      tampilPesan(err.message, false);
    } finally {
      setMemproses(false);
    }
  }

  function tampilPesan(teks, ok = true) {
    setPesan({ teks, ok });
    setTimeout(() => setPesan(null), 4500);
  }

  async function muatData() {
    try {
      setDaftar(await request(API));
    } catch {
      tampilPesan('Gagal memuat data. Pastikan backend sedang berjalan.', false);
    }
  }

  useEffect(() => {
    if (masuk) muatData();
  }, [masuk]);

  function ubahField(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  async function simpan(e) {
    e.preventDefault();
    const body = {
      namaPelanggan: form.namaPelanggan.trim(),
      platNomor: form.platNomor.trim(),
      jenisKendaraan: form.jenisKendaraan,
      keluhan: form.keluhan.trim(),
      biaya: Number(form.biaya),
      tanggalMasuk: form.tanggalMasuk,
      status: form.status,
      sudahDibayar: form.sudahDibayar === true || form.sudahDibayar === 'true',
    };
    if (form.catatan.trim()) body.catatan = form.catatan.trim();

    try {
      await request(editId ? `${API}/${editId}` : API, {
        method: editId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      tampilPesan(editId ? 'Servis berhasil diubah' : 'Servis berhasil ditambahkan');
      batalEdit();
      muatData();
    } catch (err) {
      tampilPesan(err.message, false);
    }
  }

  function mulaiEdit(s) {
    setEditId(s.id);
    setForm({
      namaPelanggan: s.namaPelanggan,
      platNomor: s.platNomor,
      jenisKendaraan: s.jenisKendaraan,
      keluhan: s.keluhan,
      biaya: s.biaya,
      tanggalMasuk: String(s.tanggalMasuk).slice(0, 10),
      status: s.status,
      sudahDibayar: s.sudahDibayar,
      catatan: s.catatan || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function batalEdit() {
    setEditId(null);
    setForm(formKosong());
  }

  async function hapus(id) {
    if (!window.confirm(`Hapus servis #${id}?`)) return;
    try {
      const r = await request(`${API}/${id}`, { method: 'DELETE' });
      tampilPesan(r.message);
      muatData();
    } catch (err) {
      tampilPesan(err.message, false);
    }
  }

  async function gantiStatus(s, statusBaru) {
    try {
      await request(`${API}/${s.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: statusBaru }),
      });
      tampilPesan(`Status servis #${s.id} menjadi ${statusBaru}`);
      muatData();
    } catch (err) {
      tampilPesan(err.message, false);
    }
  }

  if (!masuk) {
    return (
      <div className="app">
        <main>
          {pesan && <div className={`pesan ${pesan.ok ? 'ok' : 'err'}`}>{pesan.teks}</div>}
          <section className="panel">
            <h2>Login Bengkel Jaya</h2>
            <form onSubmit={kirimLogin} className="form">
              <label className="penuh">
                Username
                <input value={login.username} onChange={(e) => setLogin({ ...login, username: e.target.value })} required />
              </label>
              <label className="penuh">
                Password
                <input type="password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} required />
              </label>
              <div className="penuh baris">
                <button type="submit">Masuk</button>
              </div>
            </form>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      <header>
        <h1>🔧 Bengkel Jaya</h1>
        <p>Manajemen order servis kendaraan</p>
      </header>

      <main>
        {pesan && <div className={`pesan ${pesan.ok ? 'ok' : 'err'}`}>{pesan.teks}</div>}

        <section className="panel">
          <h2>Isi cepat dengan AI</h2>
          <div className="form">
            <label className="penuh">
              Ceritakan servisnya
              <textarea
                rows="3"
                maxLength={500}
                placeholder="Pak Budi, Vario R 1234 AB, rem blong sama ganti oli"
                value={teksAI}
                onChange={(e) => setTeksAI(e.target.value)}
              />
            </label>
            <div className="penuh baris">
              <button type="button" onClick={buatDraf} disabled={memproses || teksAI.trim().length < 10}>
                {memproses ? 'Memproses...' : 'Buat draf'}
              </button>
            </div>
          </div>
        </section>

        <section className="panel">
          <h2>{editId ? `Ubah Servis #${editId}` : 'Tambah Servis Baru'}</h2>
          <form onSubmit={simpan} className="form">
            <label>
              Nama Pelanggan
              <input name="namaPelanggan" value={form.namaPelanggan} onChange={ubahField} required />
            </label>
            <label>
              Plat Nomor
              <input name="platNomor" placeholder="R 1234 AB" value={form.platNomor} onChange={ubahField} required />
            </label>
            <label>
              Jenis Kendaraan
              <select name="jenisKendaraan" value={form.jenisKendaraan} onChange={ubahField}>
                <option value="motor">Motor</option>
                <option value="mobil">Mobil</option>
              </select>
            </label>
            <label>
              Biaya (Rp)
              <input name="biaya" type="number" min="0" value={form.biaya} onChange={ubahField} required />
            </label>
            <label>
              Tanggal Masuk
              <input name="tanggalMasuk" type="date" value={form.tanggalMasuk} onChange={ubahField} required />
            </label>
            <label>
              Status
              <select name="status" value={form.status} onChange={ubahField}>
                <option value="antri">Antri</option>
                <option value="dikerjakan">Dikerjakan</option>
                <option value="selesai">Selesai</option>
              </select>
            </label>
            <label>
              Pembayaran
              <select name="sudahDibayar" value={String(form.sudahDibayar)} onChange={ubahField}>
                <option value="false">Belum dibayar</option>
                <option value="true">Sudah dibayar</option>
              </select>
            </label>
            <label className="penuh">
              Keluhan
              <textarea name="keluhan" rows="2" value={form.keluhan} onChange={ubahField} required />
            </label>
            <label className="penuh">
              Catatan (opsional)
              <input name="catatan" value={form.catatan} onChange={ubahField} />
            </label>
            <div className="penuh baris">
              <button type="submit">{editId ? 'Simpan Perubahan' : 'Simpan'}</button>
              {editId && (
                <button type="button" className="abu" onClick={batalEdit}>
                  Batal edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section>
          <h2>Daftar Servis ({daftar.length})</h2>
          {daftar.length === 0 ? (
            <p className="kosong">Belum ada data servis.</p>
          ) : (
            <div className="grid">
              {daftar.map((s) => (
                <KartuServis
                  key={s.id}
                  servis={s}
                  onUbah={mulaiEdit}
                  onHapus={hapus}
                  onGantiStatus={gantiStatus}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
