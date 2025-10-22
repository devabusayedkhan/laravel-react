<?php
// SPATIE

// composer require spatie/laravel-pdf



public function createPdf(Request $request){
    Pdf::view('pdf.staff', [
        "name"  => $request->name
    ])->save(public_path());
}