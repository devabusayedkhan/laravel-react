

    protected function fileUpload($file, $path){
        $fileName = time() . '_' . preg_replace('/\s+/', '_', $file->getClientOriginalName());
        $file->move(public_path($path), $fileName);
        return "$path/$fileName";
    }