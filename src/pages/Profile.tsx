import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import {
  deletePost,
  followUser,
  getAvatarUploadUrl,
  getCurrentUser,
  getFollowers,
  getFollowing,
  getProfile,
  getUserPosts,
  IMAGE_ACCEPT,
  isFollowingUser,
  likePost,
  PAGE_SIZE,
  unfollowUser,
  updateProfile,
  uploadToS3,
  createConversation,
  type FollowEntry,
  type Post,
  type Profile as ProfileType,
} from '../lib/api';
import PostCard from '../components/PostCard';
import FollowListModal from '../components/FollowListModal';

export default function Profile() {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const currentUser = getCurrentUser();

  const [profile, setProfile] = useState<ProfileType | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [bioDraft, setBioDraft] = useState('');
  const [editingBio, setEditingBio] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState('');
  const [shareCopied, setShareCopied] = useState(false);
  const [followModal, setFollowModal] = useState<'followers' | 'following' | null>(null);
  const [followList, setFollowList] = useState<FollowEntry[]>([]);
  const [followListLoading, setFollowListLoading] = useState(false);
  const [followPage, setFollowPage] = useState(1);
  const [followHasMore, setFollowHasMore] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const isOwnProfile = currentUser?.username === username;

  useEffect(() => {
    if (!username) return;
    load(username);
  }, [username]);

  async function load(name: string) {
    const p = await getProfile(name);
    setProfile(p);
    setBioDraft(p.bio ?? '');
    setPosts(await getUserPosts(p.id));
    if (currentUser && currentUser.id !== p.id) {
      setIsFollowing(await isFollowingUser(p.id));
    }
  }

  async function handleFollowToggle() {
    if (!profile) return;
    if (isFollowing) await unfollowUser(profile.id);
    else await followUser(profile.id);
    setIsFollowing(!isFollowing);
    setProfile({
      ...profile,
      followers: profile.followers + (isFollowing ? -1 : 1),
    });
  }

  async function handleMessage() {
    if (!profile) return;
    const conversation = await createConversation(profile.id);
    navigate(`/messages/${conversation._id}`);
  }

  async function handleSaveBio(e: FormEvent) {
    e.preventDefault();
    const updated = await updateProfile({ bio: bioDraft });
    setProfile((p) => (p ? { ...p, bio: updated.bio } : p));
    setEditingBio(false);
  }

  async function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('Images can be at most 5 MB.');
      return;
    }

    setAvatarError('');
    setUploadingAvatar(true);
    try {
      const presigned = await getAvatarUploadUrl(file);
      if (!presigned) {
        setAvatarError('Image upload is not configured on this server.');
        return;
      }
      await uploadToS3(presigned.uploadUrl, file);
      const updated = await updateProfile({ avatarUrl: presigned.publicUrl });
      setProfile((p) => (p ? { ...p, avatarUrl: updated.avatarUrl } : p));
    } catch {
      setAvatarError('Avatar upload failed.');
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleShare() {
    await navigator.clipboard.writeText(window.location.href);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 1500);
  }

  async function handleLike(id: string) {
    if (!profile) return;
    await likePost(id);
    setPosts(await getUserPosts(profile.id));
  }

  async function handleDelete(id: string) {
    await deletePost(id);
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  async function loadFollowPage(type: 'followers' | 'following', page: number) {
    if (!profile) return;
    setFollowListLoading(true);
    try {
      const list = await (type === 'followers' ? getFollowers : getFollowing)(profile.id, page);
      setFollowList((prev) => (page === 1 ? list : [...prev, ...list]));
      setFollowPage(page);
      setFollowHasMore(list.length === PAGE_SIZE);
    } finally {
      setFollowListLoading(false);
    }
  }

  function openFollowList(type: 'followers' | 'following') {
    setFollowList([]);
    setFollowHasMore(false);
    setFollowModal(type);
    loadFollowPage(type, 1);
  }

  if (!profile) return <p className="text-slate-500">Loading…</p>;

  return (
    <div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <div className="relative shrink-0">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.username}
                className="h-[72px] w-[72px] rounded-full object-cover"
              />
            ) : (
              <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-slate-200 text-xl font-semibold text-slate-500">
                {profile.username[0]?.toUpperCase()}
              </div>
            )}
            {isOwnProfile && (
              <>
                <button
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={uploadingAvatar}
                  className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-brand text-white disabled:opacity-50"
                  aria-label="Change avatar"
                >
                  {uploadingAvatar ? '…' : <Pencil size={12} />}
                </button>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept={IMAGE_ACCEPT}
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </>
            )}
          </div>
          <div className="flex gap-6">
            <Stat value={profile.posts} label="Posts" />
            <Stat value={profile.followers} label="Followers" onClick={() => openFollowList('followers')} />
            <Stat value={profile.following} label="Following" onClick={() => openFollowList('following')} />
          </div>
        </div>
        {avatarError && <p className="mt-1 text-xs text-red-600">{avatarError}</p>}

        <div className="mt-4">
          <h1 className="text-base font-bold text-slate-900">{profile.username}</h1>
          {isOwnProfile && editingBio ? (
            <form onSubmit={handleSaveBio} className="mt-2">
              <textarea
                className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand"
                rows={2}
                maxLength={300}
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
              />
              <div className="mt-2 flex gap-2">
                <button type="submit" className="rounded-lg bg-brand px-3 py-1.5 text-sm font-semibold text-white">
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingBio(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <p className="mt-1 whitespace-pre-wrap text-[13px] text-slate-600">{profile.bio || 'No bio yet.'}</p>
          )}
        </div>

        <div className="mt-4 flex gap-2.5">
          {isOwnProfile ? (
            <>
              <button
                onClick={() => setEditingBio(true)}
                className="h-9 flex-1 rounded-lg bg-slate-50 text-[13px] font-semibold text-slate-900 hover:bg-slate-100"
              >
                Edit Profile
              </button>
              <button
                onClick={handleShare}
                className="h-9 flex-1 rounded-lg bg-slate-50 text-[13px] font-semibold text-slate-900 hover:bg-slate-100"
              >
                {shareCopied ? 'Link copied!' : 'Share Profile'}
              </button>
            </>
          ) : (
            currentUser && (
              <>
                <button
                  onClick={handleFollowToggle}
                  className={
                    isFollowing
                      ? 'h-9 flex-1 rounded-lg border border-slate-200 text-[13px] font-semibold text-slate-900'
                      : 'h-9 flex-1 rounded-lg bg-brand text-[13px] font-semibold text-white hover:bg-brand-dark'
                  }
                >
                  {isFollowing ? 'Unfollow' : 'Follow'}
                </button>
                <button
                  onClick={handleMessage}
                  className="h-9 flex-1 rounded-lg bg-slate-50 text-[13px] font-semibold text-slate-900 hover:bg-slate-100"
                >
                  Message
                </button>
              </>
            )
          )}
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {posts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
            No posts yet.
          </div>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              canDelete={isOwnProfile}
              onLike={handleLike}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      {followModal && (
        <FollowListModal
          title={followModal === 'followers' ? 'Followers' : 'Following'}
          users={followList}
          loading={followListLoading}
          onLoadMore={followHasMore ? () => loadFollowPage(followModal, followPage + 1) : undefined}
          onClose={() => setFollowModal(null)}
        />
      )}
    </div>
  );
}

function Stat({ value, label, onClick }: { value: number; label: string; onClick?: () => void }) {
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="flex flex-col items-center gap-0.5">
        <span className="text-base font-bold text-slate-900">{value}</span>
        <span className="text-xs text-slate-400">{label}</span>
      </button>
    );
  }
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-base font-bold text-slate-900">{value}</span>
      <span className="text-xs text-slate-400">{label}</span>
    </div>
  );
}
