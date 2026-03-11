<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Student;
use App\Models\TuitionBill;
use Carbon\Carbon;

class FinanceController extends Controller
{
    private $uktPrices = [
        'K1' => 1200000,
        'K2' => 1900000,
        'K3' => 2800000,
        'K4' => 3780000,
        'K5' => 4500000,
        'K6' => 5600000,
        'K7' => 6800000,
        'K8' => 7900000,
        'K9' => 8500000,
    ];

    public function getMyBills(Request $request)
    {
        $userId = $request->user()->id;
        $student = Student::where('user_id', $userId)->first();

        if (!$student) {
            return response()->json(['error' => 'Student record not found'], 404);
        }

        $bills = TuitionBill::where('student_id', $student->id)
            ->orderBy('semester', 'desc')
            ->get();

        // For demo/initialization purposes, if no bills exist, create one
        if ($bills->isEmpty()) {
            $category = $student->ukt_category ?: 'K1';
            $amount = $this->uktPrices[$category] ?? 1200000;

            $bill = TuitionBill::create([
                'student_id' => $student->id,
                'semester' => '2023/2024 Genap',
                'amount' => $amount,
                'status' => 'unpaid',
                'va_number' => '988' . $student->nim,
                'payment_channel' => 'Mandiri / BNI Virtual Account'
            ]);
            $bills = collect([$bill]);
        }

        return response()->json($bills);
    }

    public function payBill(Request $request, $id)
    {
        $bill = TuitionBill::findOrFail($id);
        
        if ($bill->status === 'paid') {
            return response()->json(['message' => 'Bill already paid'], 400);
        }

        // Simulate payment logic
        $bill->status = 'paid';
        $bill->paid_at = now();
        $bill->save();

        return response()->json([
            'message' => 'Pembayaran UKT Berhasil',
            'bill' => $bill
        ]);
    }

    // --- Admin Methods ---

    public function getAllBills(Request $request)
    {
        $query = TuitionBill::with(['student.department', 'student.user'])
            ->orderBy('created_at', 'desc');

        if ($request->search) {
            $query->whereHas('student', function($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('nim', 'like', '%' . $request->search . '%');
            });
        }

        if ($request->status && $request->status !== 'ALL') {
            $query->where('status', strtolower($request->status));
        }

        if ($request->semester && $request->semester !== 'ALL') {
            $query->where('semester', $request->semester);
        }

        return $query->paginate($request->per_page ?? 15);
    }

    public function getFinanceStats()
    {
        return response()->json([
            'total_income' => TuitionBill::where('status', 'paid')->sum('amount'),
            'pending_amount' => TuitionBill::where('status', 'unpaid')->sum('amount'),
            'paid_count' => TuitionBill::where('status', 'paid')->count(),
            'unpaid_count' => TuitionBill::where('status', 'unpaid')->count(),
            'recent_payments' => TuitionBill::with('student')->where('status', 'paid')->orderBy('paid_at', 'desc')->take(5)->get(),
        ]);
    }

    public function updateBillStatus(Request $request, $id)
    {
        $bill = TuitionBill::findOrFail($id);
        $request->validate(['status' => 'required|in:unpaid,paid']);

        $bill->status = $request->status;
        if ($request->status === 'paid') {
            $bill->paid_at = $bill->paid_at ?? now();
        } else {
            $bill->paid_at = null;
        }
        $bill->save();

        return response()->json(['message' => 'Status tagihan diperbarui', 'bill' => $bill]);
    }

    public function deleteBill($id)
    {
        $bill = TuitionBill::findOrFail($id);
        $bill->delete();
        return response()->json(['message' => 'Tagihan berhasil dihapus']);
    }
}
