
<!-- upload -->
    protected function fileUpload($file, $path){
        $fileName = time() . '_' . preg_replace('/\s+/', '_', $file->getClientOriginalName());
        $file->move(public_path($path), $fileName);
        return "$path/$fileName";
    }

    <!-- delete -->
        protected function fileDelete($filePath){
        $fullPath = public_path($filePath);

        if (file_exists($fullPath)) {
            return unlink($fullPath);
        }
        return false;
    }