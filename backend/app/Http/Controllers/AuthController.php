<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'login' => 'required', // Can be email or username
            'password' => 'required',
        ]);

        $user = User::where(function($q) use ($request) {
            $q->where('email', $request->login)
              ->orWhere('username', $request->login);
        })->with(['student', 'lecturer'])->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'login' => ['Kredensial yang diberikan tidak cocok dengan catatan kami.'],
            ]);
        }

        $token = $user->createToken('gu-token')->plainTextToken;

        $profileInfo = [];
        if ($user->student) {
            $profileInfo = [
                'name' => $user->student->name,
                'nim' => $user->student->nim,
            ];
        } elseif ($user->lecturer) {
            $profileInfo = [
                'name' => $user->lecturer->name,
                'nidn' => $user->lecturer->nidn,
            ];
        } elseif ($user->role === 'PENGELOLA') {
            $user->load('manager');
            if ($user->manager) {
                $profileInfo = [
                    'name' => $user->manager->name,
                    'department_id' => $user->manager->department_id,
                ];
            }
        } elseif ($user->role === 'ADMIN') {
            $profileInfo = [
                'name' => 'Admin System',
            ];
        }

        return response()->json([
            'access_token' => $token,
            'user' => array_merge([
                'id' => $user->id,
                'email' => $user->email,
                'username' => $user->username,
                'role' => $user->role,
            ], $profileInfo),
        ]);
    }

    public function getProfile(Request $request)
    {
        $user = $request->user();
        $user->load(['student.department.faculty', 'lecturer.department.faculty', 'manager.department.faculty']);

        $data = [
            'id' => $user->id,
            'email' => $user->email,
            'username' => $user->username,
            'role' => $user->role,
        ];

        if ($user->role === 'MAHASISWA' && $user->student) {
            $data = array_merge($data, [
                'name' => $user->student->name,
                'nim' => $user->student->nim,
                'status' => $user->student->status,
                'department' => $user->student->department->name ?? '-',
                'faculty' => $user->student->department->faculty->name ?? '-',
                'admission_year' => $user->student->enrollment_year,
                'phone' => $user->student->phone,
                'address' => $user->student->address,
                'personal_email' => $user->student->personal_email,
                'student' => $user->student,
            ]);
        } elseif ($user->role === 'DOSEN' && $user->lecturer) {
            $data = array_merge($data, [
                'name' => $user->lecturer->name,
                'nidn' => $user->lecturer->nidn,
                'department' => $user->lecturer->department->name ?? '-',
                'faculty' => $user->lecturer->department->faculty->name ?? '-',
                'phone' => $user->lecturer->phone,
                'address' => $user->lecturer->address,
                'signature_url' => $user->lecturer->signature_path ? asset('storage/' . $user->lecturer->signature_path) : null,
                'lecturer' => $user->lecturer,
            ]);
        } elseif ($user->role === 'PENGELOLA' && $user->manager) {
            $data = array_merge($data, [
                'name' => $user->manager->name,
                'department' => $user->manager->department->name ?? '-',
                'faculty' => $user->manager->department->faculty->name ?? '-',
                'status' => 'Staff Pengelola',
                'phone' => $user->manager->phone,
                'address' => $user->manager->address,
                'signature_url' => $user->manager->signature_path ? asset('storage/' . $user->manager->signature_path) : null,
                'manager' => $user->manager,
            ]);
        } else {
            $data['name'] = 'Administrator System';
            $data['status'] = 'Super Admin';
        }

        return response()->json($data);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();
        $request->validate([
            'phone' => 'nullable|string',
            'address' => 'nullable|string',
            'personal_email' => 'nullable|email',
        ]);

        if ($user->role === 'MAHASISWA' && $user->student) {
            $user->student->update($request->only(['phone', 'address', 'personal_email']));
        } elseif ($user->role === 'DOSEN' && $user->lecturer) {
            $user->lecturer->update($request->only(['phone', 'address']));
        } elseif ($user->role === 'PENGELOLA' && $user->manager) {
            $user->manager->update($request->only(['phone', 'address']));
        }

        return response()->json(['message' => 'Profil berhasil diperbarui.']);
    }

    public function uploadSignature(Request $request)
    {
        $user = $request->user();
        $request->validate([
            'signature' => 'required|image|mimes:png,jpg,jpeg|max:2048',
        ]);

        if ($request->hasFile('signature')) {
            $path = $request->file('signature')->store('signatures', 'public');
            
            if ($user->role === 'DOSEN') {
                $lecturer = \App\Models\Lecturer::where('user_id', $user->id)->first();
                if ($lecturer) {
                    $lecturer->update(['signature_path' => $path]);
                } else {
                    return response()->json(['message' => 'Profil dosen tidak ditemukan.'], 404);
                }
            } elseif ($user->role === 'PENGELOLA') {
                $manager = \App\Models\Manager::where('user_id', $user->id)->first();
                if ($manager) {
                    $manager->update(['signature_path' => $path]);
                } else {
                    return response()->json(['message' => 'Profil pengelola tidak ditemukan.'], 404);
                }
            } else {
                return response()->json(['message' => 'Role tidak diizinkan untuk upload tanda tangan.'], 403);
            }

            return response()->json(['message' => 'Tanda tangan berhasil diunggah.', 'path' => $path]);
        }

        return response()->json(['message' => 'File tidak ditemukan.'], 400);
    }
}
