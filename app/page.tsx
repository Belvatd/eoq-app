"use client";

import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { supabase } from "../lib/supabaseClient";

interface BarangEoq {
  id: number;
  created_at: string;
  nama_barang: string;
  permintaan_tahunan: number;
  biaya_pemesanan: number;
  biaya_penyimpanan: number;
  hasil_eoq: number;
}

export default function Home() {
  const [namaBarang, setNamaBarang] = useState<string>("");
  const [permintaan, setPermintaan] = useState<string>("");
  const [biayaPesan, setBiayaPesan] = useState<string>("");
  const [biayaSimpan, setBiayaSimpan] = useState<string>("");
  const [eoqResult, setEoqResult] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<BarangEoq[]>([]);

  async function fetchItems() {
    const { data, error } = await supabase
      .from("barang_eoq")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching items:", error);
      setError("Gagal mengambil data.");
    } else {
      setItems(data as BarangEoq[]);
    }
  }

  useEffect(() => {
    const loadItems = async () => {
      await fetchItems();
    };
    loadItems();
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setEoqResult(null);

    const d = parseFloat(permintaan);
    const s = parseFloat(biayaPesan);
    const h = parseFloat(biayaSimpan);

    if (h <= 0 || d <= 0 || s <= 0 || isNaN(d) || isNaN(s) || isNaN(h)) {
      setError("Input (D, S, H) harus angka yang lebih besar dari 0");
      setLoading(false);
      return;
    }

    const eoqValue = Math.sqrt((2 * d * s) / h);
    const roundedEoq = Math.round(eoqValue);

    setEoqResult(roundedEoq);

    const { error: insertError } = await supabase.from("barang_eoq").insert({
      nama_barang: namaBarang,
      permintaan_tahunan: d,
      biaya_pemesanan: s,
      biaya_penyimpanan: h,
      hasil_eoq: roundedEoq,
    });

    if (insertError) {
      console.error("Error saving to Supabase:", insertError);
      setError("Gagal menyimpan data ke database.");
    } else {
      setNamaBarang("");
      setPermintaan("");
      setBiayaPesan("");
      setBiayaSimpan("");
      await fetchItems();
    }

    setLoading(false);
  };

  // --- JSX dengan Tailwind ---
  return (
    <div className="max-w-3xl mx-auto my-10 p-8 bg-white rounded-lg shadow-sm font-sans">
      <h1 className="text-3xl font-semibold text-gray-900 text-center mb-8">
        Kalkulator EOQ
      </h1>

      {/* --- Bagian INPUT --- */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-gray-50 p-6 rounded-lg border border-gray-200"
      >
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Nama Barang:
          </label>
          <input
            className="w-full px-3 py-2 text-sm text-gray-700 border border-gray-300 rounded-md shadow-sm 
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            type="text"
            value={namaBarang}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setNamaBarang(e.target.value)
            }
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Permintaan Tahunan (D):
          </label>
          <input
            className="w-full px-3 py-2 text-sm border text-gray-700 border-gray-300 rounded-md shadow-sm 
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            type="number"
            value={permintaan}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setPermintaan(e.target.value)
            }
            required
            placeholder="cth: 1200"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Biaya Pemesanan (S):
          </label>
          <input
            className="w-full px-3 py-2 text-sm border text-gray-700 border-gray-300 rounded-md shadow-sm 
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            type="number"
            value={biayaPesan}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setBiayaPesan(e.target.value)
            }
            required
            placeholder="cth: 50000"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Biaya Penyimpanan / unit (H):
          </label>
          <input
            className="w-full px-3 py-2 text-sm border text-gray-700 border-gray-300 rounded-md shadow-sm 
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            type="number"
            value={biayaSimpan}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setBiayaSimpan(e.target.value)
            }
            required
            placeholder="cth: 2000"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="md:col-span-2 w-full py-2.5 px-4 bg-blue-600 text-white font-semibold rounded-md shadow-sm 
                     hover:bg-blue-700 transition-colors duration-200
                     disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Menghitung..." : "Hitung & Simpan"}
        </button>
      </form>

      {/* --- Bagian OUTPUT --- */}
      {error && (
        <p className="mt-4 p-3 text-sm text-center text-red-800 bg-red-100 border border-red-200 rounded-md">
          {error}
        </p>
      )}

      {eoqResult !== null && (
        <div className="mt-6 p-5 text-center bg-blue-50 border border-blue-200 rounded-lg">
          <span className="text-base text-blue-900">
            Jumlah Pesanan Optimal (EOQ) adalah:
          </span>
          <strong className="block text-xl font-semibold text-blue-700 mt-1">
            {eoqResult} unit
          </strong>
        </div>
      )}

      {/* --- Bagian Daftar Tersimpan --- */}
      <div className="mt-10">
        <h2 className="text-2xl font-semibold text-gray-900 border-b border-gray-200 pb-2">
          Histori Perhitungan
        </h2>
        <div className="overflow-x-auto mt-4">
          <table className="min-w-full text-sm align-middle">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-3 text-left font-semibold text-gray-600 border-b border-gray-200">
                  Barang
                </th>
                <th className="p-3 text-left font-semibold text-gray-600 border-b border-gray-200">
                  D
                </th>
                <th className="p-3 text-left font-semibold text-gray-600 border-b border-gray-200">
                  S
                </th>
                <th className="p-3 text-left font-semibold text-gray-600 border-b border-gray-200">
                  H
                </th>
                <th className="p-3 text-left font-semibold text-gray-600 border-b border-gray-200">
                  Hasil EOQ
                </th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="p-3 text-gray-700 border-b border-gray-100">
                    {item.nama_barang}
                  </td>
                  <td className="p-3 text-gray-700 border-b border-gray-100">
                    {item.permintaan_tahunan}
                  </td>
                  <td className="p-3 text-gray-700 border-b border-gray-100">
                    {item.biaya_pemesanan}
                  </td>
                  <td className="p-3 text-gray-700 border-b border-gray-100">
                    {item.biaya_penyimpanan}
                  </td>
                  <td className="p-3 text-gray-800 font-medium border-b border-gray-100">
                    {item.hasil_eoq}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
