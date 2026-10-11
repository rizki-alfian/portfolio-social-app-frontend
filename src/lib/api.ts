import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

export const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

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

export const GOOGLE_LOGIN_URL = `${API_URL}/api/auth/google`;

/** Called from /auth/callback after the Google redirect hands back a bare token. */
export async function completeGoogleLogin(token: string): Promise<CurrentUser> {
  localStorage.setItem('token', token);
  const { data } = await api.get('/api/auth/me');
  localStorage.setItem('user', JSON.stringify(data.user));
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

async function requestUploadUrl(path: string, contentType: string): Promise<PresignedUpload | null> {
  try {
    const { data } = await api.post(path, { contentType });
    return data;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 503) return null;
    throw err;
  }
}

export function getAvatarUploadUrl(contentType: string) {
  return requestUploadUrl('/api/users/me/avatar', contentType);
}

export function getPostImageUploadUrl(contentType: string) {
  return requestUploadUrl('/api/posts/upload-url', contentType);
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

export async function getFollowers(id: string): Promise<FollowEntry[]> {
  const { data } = await api.get(`/api/users/${id}/followers`);
  return data;
}

export async function getFollowing(id: string): Promise<FollowEntry[]> {
  const { data } = await api.get(`/api/users/${id}/following`);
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

export async function getMessages(conversationId: string): Promise<Message[]> {
  const { data } = await api.get(`/api/conversations/${conversationId}/messages`);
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
