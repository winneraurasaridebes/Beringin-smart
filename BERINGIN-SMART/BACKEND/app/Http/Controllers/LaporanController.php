<?php

namespace App\Http\Controllers;

use App\Models\Laporan;
use Illuminate\Http\Request;

class LaporanController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->role === 'petugas') {
            $laporan = Laporan::with('user')->latest()->get();
        } else {
            $laporan = Laporan::where('user_id', $user->id)
                ->latest()
                ->get();
        }

        return response()->json([
            'message' => 'Data laporan berhasil diambil',
            'data' => $laporan
        ]);
    }

    public function store(Request $request)
    {
        if ($request->user()->role !== 'siswa') {
            return response()->json([
                'message' => 'Hanya siswa yang boleh mengirim laporan'
            ], 403);
        }

        $validated = $request->validate([
            'nama' => 'required|string|max:255',
            'lokasi' => 'required|string|max:255',
            'kategori' => 'required|string|max:255',
            'deskripsi' => 'required|string',
        ]);

        $laporan = $request->user()->laporans()->create($validated);

        return response()->json([
            'message' => 'Laporan berhasil dibuat',
            'data' => $laporan
        ], 201);
    }

    public function updateStatus(Request $request, $id)
    {
        if ($request->user()->role !== 'petugas') {
            return response()->json([
                'message' => 'Hanya petugas yang boleh mengubah status'
            ], 403);
        }

        $validated = $request->validate([
            'status' => 'required|in:Sedang Diproses,Selesai',
        ]);

        $laporan = Laporan::findOrFail($id);
        $laporan->update($validated);

        return response()->json([
            'message' => 'Status laporan berhasil diperbarui',
            'data' => $laporan
        ]);
    }
}
