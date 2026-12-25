import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import {
  createPost,
  deletePost,
  getCurrentUser,
  getFeed,
  getPostImageUploadUrl,
  IMAGE_ACCEPT,
  likePost,
  uploadToS3,
  type Post,
} from '../lib/api';
import PostCard from '../components/PostCard';

export default function Feed() {
  const currentUser = getCurrentUser();
  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [posting, setPosting] = useState(false);
  const [imageError, setImageError] = useState('');
  const imageInputRef = useRef<HTMLInputElement>(null);

  async function load() {
    setPosts(await getFeed());
  }

  useEffect(() => {
    load();
  }, []);

  function handleImageSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      clearImage();
      setImageError('Images can be at most 5 MB.');
      return;
    }
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
    setImageError('');
  }

  function clearImage() {
    setImage(null);
    setImagePreview('');
    if (imageInputRef.current) imageInputRef.current.value = '';
  }

  async function handlePost(e: FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;

    setPosting(true);
    setImageError('');
    try {
      let imageUrl: string | undefined;
      if (image) {
        const presigned = await getPostImageUploadUrl(image);
        if (!presigned) {
          setImageError('Image upload is not configured on this server — posting text only.');
        } else {
          await uploadToS3(presigned.uploadUrl, image);
          imageUrl = presigned.publicUrl;
        }
      }
      await createPost(content, imageUrl);
      setContent('');
      clearImage();
      load();
    } catch {
      setImageError('Could not publish the post. Please try again.');
    } finally {
      setPosting(false);
    }
  }

  async function handleLike(id: string) {
    await likePost(id);
    load();
  }

  async function handleDelete(id: string) {
    await deletePost(id);
    load();
  }

  return (
    <div>
      <form onSubmit={handlePost} className="rounded-2xl border border-slate-200 bg-white p-4">
        <textarea
          className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-brand"
          rows={3}
          maxLength={5000}
          placeholder="What's on your mind?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        {imagePreview && (
          <div className="relative mt-2 inline-block">
            <img src={imagePreview} alt="Preview" className="max-h-40 rounded-lg border border-slate-200" />
            <button
              type="button"
              onClick={clearImage}
              className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-white"
            >
              <X size={12} />
            </button>
          </div>
        )}
        {imageError && <p className="mt-2 text-xs text-red-600">{imageError}</p>}

        <div className="mt-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900"
          >
            <ImagePlus size={16} />
            Add image
          </button>
          <input
            ref={imageInputRef}
            type="file"
            accept={IMAGE_ACCEPT}
            className="hidden"
            onChange={handleImageSelect}
          />
          <button
            type="submit"
            disabled={posting}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
          >
            {posting ? 'Posting…' : 'Post'}
          </button>
        </div>
      </form>

      <div className="mt-6 space-y-4">
        {posts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
            No posts yet. Follow people or create the first post.
          </div>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              canDelete={currentUser?.id === post.user.id}
              onLike={handleLike}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}
