import { FormEvent, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Send } from 'lucide-react';
import {
  getConversations,
  getCurrentUser,
  getMessages,
  getUserById,
  PAGE_SIZE,
  sendMessage,
  type Conversation,
  type Message,
  type Profile,
} from '../lib/api';
import { getSocket } from '../lib/socket';
import { formatRelativeTime } from '../lib/time';

export default function Messages() {
  const { id: conversationId } = useParams<{ id: string }>();
  const currentUser = getCurrentUser();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [peers, setPeers] = useState<Record<string, Profile>>({});
  const [messages, setMessages] = useState<Message[]>([]);
  const [content, setContent] = useState('');
  const [hasOlder, setHasOlder] = useState(false);
  const [typingPeer, setTypingPeer] = useState(false);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (!conversationId) return;
    let stale = false;
    setMessages([]);
    setHasOlder(false);
    getMessages(conversationId)
      .then((list) => {
        if (stale) return;
        setMessages(list);
        setHasOlder(list.length === PAGE_SIZE);
      })
      .catch(() => {}); // not a participant, or it no longer exists

    const socket = getSocket();
    const join = () => socket.emit('join_conversation', { conversationId });
    if (socket.connected) join();
    socket.on('connect', join); // rooms are lost on reconnect
    socket.on('new_message', (m: Message) => {
      if (m.conversationId === conversationId) addMessage(m);
    });
    let typingTimeout: ReturnType<typeof setTimeout>;
    socket.on('typing', () => {
      setTypingPeer(true);
      clearTimeout(typingTimeout);
      typingTimeout = setTimeout(() => setTypingPeer(false), 2000);
    });

    return () => {
      stale = true;
      socket.off('connect', join);
      socket.off('new_message');
      socket.off('typing');
      clearTimeout(typingTimeout);
    };
  }, [conversationId]);

  async function loadConversations() {
    const list = await getConversations();
    setConversations(list);

    const missing = list
      .map((c) => c.participants.find((p) => p !== currentUser?.id))
      .filter((id): id is string => !!id && !peers[id]);
    const unique = [...new Set(missing)];
    const profiles = await Promise.all(unique.map((id) => getUserById(id)));
    setPeers((prev) => {
      const next = { ...prev };
      profiles.forEach((p) => (next[p.id] = p));
      return next;
    });
  }

  async function loadOlder() {
    if (!conversationId || !messages[0]) return;
    const older = await getMessages(conversationId, messages[0]._id);
    setMessages((prev) => [...older, ...prev]);
    setHasOlder(older.length === PAGE_SIZE);
  }

  function addMessage(m: Message) {
    setMessages((prev) => (prev.some((x) => x._id === m._id) ? prev : [...prev, m]));
  }

  function otherParticipant(c: Conversation) {
    const id = c.participants.find((p) => p !== currentUser?.id);
    return id ? peers[id] : undefined;
  }

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!conversationId || !content.trim()) return;
    const message = await sendMessage(conversationId, content);
    addMessage(message);
    setContent('');
  }

  function handleTyping() {
    if (conversationId) getSocket().emit('typing', { conversationId });
  }

  return (
    <div>
      <h1 className="mb-4 text-xl font-extrabold text-slate-900">Messages</h1>
      <div className="flex gap-4">
        <aside className="w-56 shrink-0 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {conversations.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">No conversations yet.</p>
          ) : (
            conversations.map((c) => {
              const peer = otherParticipant(c);
              const active = c._id === conversationId;
              return (
                <Link
                  key={c._id}
                  to={`/messages/${c._id}`}
                  className={
                    'flex items-center gap-2.5 px-3 py-2.5 ' +
                    (active ? 'border-l-2 border-brand bg-slate-50' : 'hover:bg-slate-50')
                  }
                >
                  {peer?.avatarUrl ? (
                    <img src={peer.avatarUrl} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-500">
                      {peer?.username[0]?.toUpperCase() ?? '…'}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{peer ? peer.username : '…'}</p>
                    <p className="truncate text-xs text-slate-500">{c.lastMessage || 'No messages yet'}</p>
                  </div>
                </Link>
              );
            })
          )}
        </aside>

        <section className="flex-1 rounded-2xl border border-slate-200 bg-white">
          {!conversationId ? (
            <p className="p-6 text-sm text-slate-500">Select a conversation.</p>
          ) : (
            <div className="flex h-[28rem] flex-col">
              <div className="flex-1 space-y-2 overflow-y-auto p-4">
                {hasOlder && (
                  <button onClick={loadOlder} className="w-full text-center text-xs text-brand hover:underline">
                    Load older messages
                  </button>
                )}
                {messages.map((m) => (
                  <div key={m._id} className={m.senderId === currentUser?.id ? 'flex justify-end' : 'flex justify-start'}>
                    <div>
                      <div
                        className={
                          'max-w-xs rounded-2xl px-3 py-2 text-sm ' +
                          (m.senderId === currentUser?.id
                            ? 'bg-brand text-white'
                            : 'bg-slate-100 text-slate-900')
                        }
                      >
                        {m.content}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-400">{formatRelativeTime(m.createdAt)}</p>
                    </div>
                  </div>
                ))}
                {typingPeer && <p className="text-xs text-slate-400">typing…</p>}
              </div>
              <form onSubmit={handleSend} className="flex gap-2 border-t border-slate-200 p-3">
                <input
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-brand"
                  placeholder="Message"
                  maxLength={2000}
                  value={content}
                  onChange={(e) => {
                    setContent(e.target.value);
                    handleTyping();
                  }}
                />
                <button
                  type="submit"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand text-white hover:bg-brand-dark"
                  aria-label="Send"
                >
                  <Send size={16} />
                </button>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
