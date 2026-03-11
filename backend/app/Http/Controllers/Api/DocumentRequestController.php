<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DocumentRequest;
use App\Models\Lecturer;
use App\Models\Manager;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use SimpleSoftwareIO\QrCode\Facades\QrCode;
use setasign\Fpdi\Fpdi;

class DocumentRequestController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        if ($user->role === 'MAHASISWA') {
            $requests = DocumentRequest::where('student_id', $user->student->id)
                ->with('approver')
                ->latest()
                ->get();
        } else {
            $requests = DocumentRequest::where('approver_id', $user->id)
                ->with('student')
                ->latest()
                ->get();
        }

        return response()->json($requests);
    }

    public function store(Request $request)
    {
        $user = $request->user();
        $request->validate([
            'type' => 'required|string',
            'approver_id' => 'required|exists:users,id',
            'file' => 'required|mimes:pdf|max:5120',
        ]);

        $path = $request->file('file')->store('documents/drafts', 'public');

        $docRequest = DocumentRequest::create([
            'student_id' => $user->student->id,
            'approver_id' => $request->approver_id,
            'type' => $request->type,
            'file_path' => $path,
            'status' => 'pending',
        ]);

        return response()->json($docRequest);
    }

    public function approve(Request $request, $id)
    {
        $user = $request->user();
        $docRequest = DocumentRequest::findOrFail($id);

        if ($docRequest->approver_id != $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        if ($user->role === 'DOSEN') {
            $staff = Lecturer::where('user_id', $user->id)->first();
        } else {
            $staff = Manager::where('user_id', $user->id)->first();
        }

        if (!$staff || !$staff->signature_path) {
            return response()->json(['message' => 'Anda harus mengunggah tanda tangan terlebih dahulu di profil.'], 422);
        }

        $token = Str::random(32);
        $frontendUrl = env('FRONTEND_URL', 'http://localhost:5173');
        $verifyUrl = "{$frontendUrl}/verify-document/{$token}";
        
        // Generate QR Code via External API with high error correction (H)
        $qrUrl = "https://api.qrserver.com/v1/create-qr-code/?size=400x400&ecc=H&data=" . urlencode($verifyUrl);
        $qrPath = 'documents/qrcodes/' . $token . '.png';
        Storage::disk('public')->makeDirectory('documents/qrcodes');
        
        // Download and add Logo
        $qrContent = file_get_contents($qrUrl);
        if ($qrContent) {
            $qrImg = imagecreatefromstring($qrContent);
            $logoPath = storage_path('app/public/logo-tte.jpg');
            
            if (file_exists($logoPath)) {
                $logoImg = imagecreatefromjpeg($logoPath);
                $qrW = imagesx($qrImg);
                $qrH = imagesy($qrImg);
                $logoW = imagesx($logoImg);
                $logoH = imagesy($logoImg);
                
                // Scale logo to 20% of QR size (safer for scanning)
                $newLogoW = $qrW * 0.20;
                $newLogoH = $logoH * ($newLogoW / $logoW);
                
                // Add white background for logo to clear QR pixels
                $white = imagecolorallocate($qrImg, 255, 255, 255);
                imagefilledrectangle(
                    $qrImg, 
                    ($qrW - $newLogoW) / 2 - 2, ($qrH - $newLogoH) / 2 - 2, 
                    ($qrW + $newLogoW) / 2 + 2, ($qrH + $newLogoH) / 2 + 2, 
                    $white
                );
                
                imagecopyresampled(
                    $qrImg, $logoImg, 
                    ($qrW - $newLogoW) / 2, ($qrH - $newLogoH) / 2, 
                    0, 0, 
                    $newLogoW, $newLogoH, 
                    $logoW, $logoH
                );
                imagedestroy($logoImg);
            }
            
            imagepng($qrImg, storage_path('app/public/' . $qrPath));
            imagedestroy($qrImg);
        }

        // Start PDF Manipulation
        $pdf = new Fpdi();
        $filePath = storage_path('app/public/' . $docRequest->file_path);
        $pageCount = $pdf->setSourceFile($filePath);

        for ($pageNo = 1; $pageNo <= $pageCount; $pageNo++) {
            $templateId = $pdf->importPage($pageNo);
            $size = $pdf->getTemplateSize($templateId);
            $pdf->AddPage($size['orientation'], [$size['width'], $size['height']]);
            $pdf->useTemplate($templateId);
        }

        // Add a NEW page specifically for the Electronic Signature (TTE)
        // This follows the user's request "halaman selanjutnya" and the mark on the blank page
        $pdf->AddPage('P', 'A4');
        $size = ['width' => 210, 'height' => 297]; // Standard A4

        // Get Approver Title
        $title = ($user->role === 'DOSEN') ? 'Dosen Pembimbing Akademik' : 'Staff Pengelola Akademik';
        
        // Position matching the user's drawing on the blank page
        $boxWidth = 80;
        $qrSize = 25; // Reduced from 40
        $posX = $size['width'] - $boxWidth - 20;
        $posY = 50; 

        // 1. Add Label
        $pdf->SetFont('Arial', 'B', 10);
        $pdf->SetXY($posX, $posY);
        $pdf->Cell($boxWidth, 6, 'HALAMAN PENGESAHAN ELEKTRONIK', 0, 1, 'C');
        $pdf->SetFont('Arial', '', 8);
        $pdf->SetX($posX);
        $pdf->Cell($boxWidth, 4, 'Dokumen ini telah divalidasi dan dinyatakan sah secara digital.', 0, 1, 'C');
        $pdf->Ln(5);

        // 2. Add QR Code (With Logo inside)
        $qrFile = storage_path('app/public/' . $qrPath);
        $pdf->Image($qrFile, $posX + ($boxWidth - $qrSize) / 2, $pdf->GetY(), $qrSize, $qrSize);
        $pdf->SetY($pdf->GetY() + $qrSize + 5);

        // 3. Add Approver Info
        $pdf->SetFont('Arial', 'B', 11);
        $pdf->SetX($posX);
        $pdf->Cell($boxWidth, 6, strtoupper($staff->name), 0, 1, 'C');
        
        $pdf->SetFont('Arial', '', 9);
        $pdf->SetX($posX);
        $pdf->Cell($boxWidth, 5, strtoupper($title), 0, 1, 'C');
        
        $pdf->Ln(5);
        $pdf->SetFont('Arial', 'I', 7);
        $pdf->SetX($posX);
        $pdf->MultiCell($boxWidth, 4, 'Pindai QR Code di atas menggunakan aplikasi pemindai untuk memverifikasi keaslian dokumen ini di sistem GU Cyber Campus.', 0, 'C');
        
        $pdf->SetFont('Arial', '', 6);
        $pdf->SetX($posX);
        $pdf->Cell($boxWidth, 4, 'Token Verifikasi: ' . $token, 0, 1, 'C');
        
        // Removed the border rectangle
        
        // Add Footer info on this page
        $pdf->SetY(-30);
        $pdf->SetFont('Arial', 'I', 8);
        $pdf->Cell(0, 5, 'Dihasilkan secara otomatis oleh Sistem E-Surat Universitas Gresik (UNGRES)', 0, 1, 'C');
        $pdf->Cell(0, 5, 'Tanggal Pengesahan: ' . date('d/m/Y H:i:s'), 0, 1, 'C');

        $signedFileName = 'documents/signed/' . Str::slug($docRequest->type) . '-' . time() . '.pdf';
        Storage::disk('public')->makeDirectory('documents/signed');
        $pdf->Output('F', storage_path('app/public/' . $signedFileName));

        $docRequest->update([
            'status' => 'approved',
            'verification_token' => $token,
            'signed_file_path' => $signedFileName,
        ]);

        return response()->json($docRequest);
    }

    public function reject(Request $request, $id)
    {
        $user = $request->user();
        $docRequest = DocumentRequest::findOrFail($id);

        if ($docRequest->approver_id != $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $request->validate(['comment' => 'required|string']);

        $docRequest->update([
            'status' => 'rejected',
            'comment' => $request->comment,
        ]);

        return response()->json($docRequest);
    }

    public function verify($token)
    {
        $docRequest = DocumentRequest::where('verification_token', $token)
            ->with(['student.department.faculty', 'approver'])
            ->first();

        if (!$docRequest) {
            return response()->json(['valid' => false, 'message' => 'Dokumen tidak ditemukan atau tidak valid.'], 404);
        }

        // Get approver name (lecturer or manager)
        $approverName = 'System Admin';
        $user = $docRequest->approver;
        if ($user->role === 'DOSEN') {
            $staff = Lecturer::where('user_id', $user->id)->first();
            $approverName = $staff ? $staff->name : $user->name;
        } elseif ($user->role === 'PENGELOLA') {
            $staff = Manager::where('user_id', $user->id)->first();
            $approverName = $staff ? $staff->name : $user->name;
        }

        return response()->json([
            'valid' => true,
            'document' => [
                'type' => $docRequest->type,
                'student_name' => $docRequest->student->name,
                'nim' => $docRequest->student->nim,
                'major' => $docRequest->student->department->name ?? '-',
                'approver_name' => $approverName,
                'signed_at' => $docRequest->updated_at->format('d M Y H:i'),
                'file_url' => asset('storage/' . $docRequest->signed_file_path),
            ]
        ]);
    }
}
