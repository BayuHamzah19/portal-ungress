<?php
require 'vendor/autoload.php';
use setasign\Fpdi\Fpdi;

$templates = [
    'magang' => 'Surat Pengantar Magang',
    'aktif' => 'Surat Keterangan Aktif Kuliah',
    'cuti' => 'Surat Permohonan Cuti',
    'beasiswa' => 'Surat Rekomendasi Beasiswa'
];

foreach ($templates as $key => $title) {
    $pdf = new Fpdi();
    $pdf->AddPage();
    
    // Header
    $pdf->SetFont('Arial', 'B', 16);
    $pdf->Cell(0, 10, 'UNIVERSITAS GRESIK', 0, 1, 'C');
    $pdf->SetFont('Arial', '', 10);
    $pdf->Cell(0, 5, 'Jl. Mobil No. 1, Kota Gresik, Jawa Timur', 0, 1, 'C');
    $pdf->Line(10, 30, 200, 30);
    $pdf->Ln(15);
    
    // Title
    $pdf->SetFont('Arial', 'BU', 14);
    $pdf->Cell(0, 10, strtoupper($title), 0, 1, 'C');
    $pdf->Ln(10);
    
    // Content
    $pdf->SetFont('Arial', '', 12);
    $pdf->Cell(0, 10, 'Yang bertanda tangan di bawah ini menerangkan bahwa:', 0, 1, 'L');
    $pdf->Ln(5);
    
    $fields = ['Nama', 'NIM', 'Program Studi', 'Fakultas', 'Keperluan'];
    foreach ($fields as $field) {
        $pdf->Cell(40, 10, $field, 0, 0);
        $pdf->Cell(5, 10, ':', 0, 0);
        $pdf->Cell(0, 10, '..........................................................................', 0, 1);
    }
    
    $pdf->Ln(10);
    $pdf->MultiCell(0, 10, 'Demikian surat ini dibuat untuk dapat dipergunakan sebagaimana mestinya.', 0, 'L');
    
    $pdf->Ln(20);
    $pdf->Cell(120);
    $pdf->Cell(0, 10, 'Gresik, ....................... 20....', 0, 1, 'L');
    $pdf->Ln(20);
    $pdf->Cell(120);
    $pdf->Cell(0, 10, '(.........................................)', 0, 1, 'L');

    $pdf->Output('F', 'storage/app/public/templates/' . $key . '.pdf');
    echo "Generated $key.pdf\n";
}
