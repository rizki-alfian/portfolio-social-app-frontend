import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4001';

export const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Expired or revoked session: log out instead of leaving a broken page.
api.interceptors.response.use(undefined, (error) => {
  const sentToken = String(error?.config?.headers?.Authorization ?? '').replace('Bearer ', '');
  if (error?.response?.status === 401 && sentToken && sentToken === localStorage.getItem('token')) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.assign('/login');
  }
  return Promise.reject(error);
});

export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif';
export const PAGE_SIZE = 50;

export type Post = {
  id: string;
  content: string;
  imageUrl?: string | null;
  createdAt: string;
  user: { id: string; username: string; avatarUrl: string | null };
  _count: { likes: number; comments: number };
};

export type Profile = {
  id: string;
  username: string;
  avatarUrl: string | null;
  bio: string | null;
  followers: number;
  following: number;
  posts: number;
};

export type Conversation = {
  _id: string;
  participants: string[];
  lastMessage: string;
  updatedAt: string;
};

export type Message = {
  _id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
};

export type Notification = {
  _id: string;
  userId: string;
  type: 'like' | 'comment' | 'follow' | 'message';
  actorId: string;
  resourceId?: string;
  isRead: boolean;
  createdAt: string;
};

export type CurrentUser = { id: string; username: string; email: string };

function persistSession(data: { token: string; user: CurrentUser }) {
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
}

export function getCurrentUser(): CurrentUser | null {
  const raw = localStorage.getItem('user');
  return raw ? (JSON.parse(raw) as CurrentUser) : null;
}

export async function login(email: string, password: string) {
  const { data } = await api.post('/api/auth/login', { email, password });
  persistSession(data);
  return data.user;
}

export async function register(username: string, email: string, password: string) {
  const { data } = await api.post('/api/auth/register', { username, email, password });
  persistSession(data);
  return data.user;
}

export async function exchangeLoginCode(code: string, verifier: string): Promise<CurrentUser> {
  const { data } = await api.post('/api/auth/exchange', { code, verifier });
  persistSession(data);
  return data.user;
}

export async function getFeed(): Promise<Post[]> {
  const { data } = await api.get('/api/posts/feed');
  return data.items;
}

export async function createPost(content: string, imageUrl?: string): Promise<Post> {
  const { data } = await api.post('/api/posts', { content, imageUrl });
  return data;
}

export type PresignedUpload = { uploadUrl: string; publicUrl: string; key: string };

async function requestUploadUrl(path: string, file: File): Promise<PresignedUpload | null> {
  try {
    const { data } = await api.post(path, { contentType: file.type, size: file.size });
    return data;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 503) return null;
    throw err;
  }
}

export function getAvatarUploadUrl(file: File) {
  return requestUploadUrl('/api/users/me/avatar', file);
}

export function getPostImageUploadUrl(file: File) {
  return requestUploadUrl('/api/posts/upload-url', file);
}

/** Uploads directly to S3 using a presigned URL — bypasses the `api` instance (no auth header, no baseURL). */
export async function uploadToS3(uploadUrl: string, file: File): Promise<void> {
  const res = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });
  if (!res.ok) throw new Error(`S3 upload failed: ${res.status}`);
}

export async function likePost(id: string) {
  await api.post(`/api/posts/${id}/like`);
}

export async function deletePost(id: string) {
  await api.delete(`/api/posts/${id}`);
}

export async function getProfile(username: string): Promise<Profile> {
  const { data } = await api.get(`/api/users/by-username/${username}`);
  return data;
}

export async function getUserById(id: string): Promise<Profile> {
  const { data } = await api.get(`/api/users/${id}`);
  return data;
}

export async function getUserPosts(userId: string): Promise<Post[]> {
  const { data } = await api.get(`/api/posts/by-user/${userId}`);
  return data.items;
}

export type UserSearchResult = { id: string; username: string; avatarUrl: string | null; bio: string | null };

export async function searchUsers(q: string): Promise<UserSearchResult[]> {
  const { data } = await api.get('/api/users/search', { params: { q } });
  return data;
}

export type FollowEntry = { id: string; username: string; avatarUrl: string | null };

export async function isFollowingUser(id: string): Promise<boolean> {
  const { data } = await api.get(`/api/users/${id}/follow`);
  return data.following;
}

export async function getFollowers(id: string, page = 1): Promise<FollowEntry[]> {
  const { data } = await api.get(`/api/users/${id}/followers`, { params: { page, pageSize: PAGE_SIZE } });
  return data;
}

export async function getFollowing(id: string, page = 1): Promise<FollowEntry[]> {
  const { data } = await api.get(`/api/users/${id}/following`, { params: { page, pageSize: PAGE_SIZE } });
  return data;
}

export async function followUser(id: string) {
  await api.post(`/api/users/${id}/follow`);
}

export async function unfollowUser(id: string) {
  await api.delete(`/api/users/${id}/follow`);
}

export async function updateProfile(patch: { bio?: string; avatarUrl?: string }) {
  const { data } = await api.put('/api/users/me', patch);
  return data;
}

export async function getConversations(): Promise<Conversation[]> {
  const { data } = await api.get('/api/conversations');
  return data;
}

export async function createConversation(participantId: string): Promise<Conversation> {
  const { data } = await api.post('/api/conversations', { participantId });
  return data;
}

export async function getMessages(conversationId: string, before?: string): Promise<Message[]> {
  const { data } = await api.get(`/api/conversations/${conversationId}/messages`, {
    params: { before, limit: PAGE_SIZE },
  });
  return data;
}

export async function sendMessage(conversationId: string, content: string): Promise<Message> {
  const { data } = await api.post(`/api/conversations/${conversationId}/messages`, { content });
  return data;
}

export async function getNotifications(): Promise<Notification[]> {
  const { data } = await api.get('/api/notifications');
  return data;
}

export async function markNotificationRead(id: string) {
  await api.put(`/api/notifications/${id}/read`);
}

export async function markAllNotificationsRead() {
  await api.put('/api/notifications/read-all');
}
