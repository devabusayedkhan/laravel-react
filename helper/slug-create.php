<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Blog extends Model
{
    protected $fillable = ['title', 'slug', 'desc', 'cover', 'blogcontent'];

    //  only use this / start
    protected static function boot()
    {
        parent::boot();
        static::creating(function ($blog) {
            $blog->slug = Str::slug($blog->title);

            // unique check
            $count = Blog::where('slug', 'like', "{$blog->slug}%")->count();
            if ($count > 0) {
                $blog->slug .= '-' . ($count + 1);
            }
        });

        static::updating(function ($blog) {
            $baseSlug = Str::slug($blog->title);
            $slug = $baseSlug;

            $count = 1;
            while (Blog::where('slug', $slug)
                ->where('id', '!=', $blog->id)
                ->exists()
            ) {
                $slug = $baseSlug . '-' . $count;
                $count++;
            }

            $blog->slug = $slug;
        });
    }
    // End
}
