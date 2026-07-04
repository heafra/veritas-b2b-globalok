
import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Users,
  MessageSquare,
  DollarSign,
  Search,
  Edit2,
  Check,
  X,
  Shield,
  Trash2,
  RefreshCw,
  Send,
  ArrowLeft,
  Paperclip,
  Loader2,
  PlusCircle,
  MinusCircle,
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

function authFetch(url: string, options: RequestInit = {}) {
  const token = localStorage.getItem("veritas_token");
  return fetch(url, {
    ...options,
    headers: {
      ...(options.body && !(options.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
}

type UserRecord = {
  id: number;
  email: string;
  businessName: string | null;
  balance: string;
  isAdmin: boolean;
  createdAt: string;
};

type ChatSession = {
  userId: string;
  email: string;
  businessName: string | null;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
};

type ChatMessage = {
  id: number;
  userId: string;
  content: string | null;
  imageUrl: string | null;
  fromAdmin: boolean;
  createdAt: string;
};

function StatCard({ icon, label, value, highlight }: { icon: React.ReactNode; label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-lg border p-4 bg-card ${highlight ? "border-primary/50" : "border-border"}`}>
      <div className={`flex items-center gap-2 mb-2 ${highlight ? "text-primary" : "text-muted-foreground"}`}>
        {icon}
        <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
      </div>
      <div className="text-2xl font-bold text-foreground">{value}</div>
    </div>
  );
}

function ChatView({
  userId,
  session,
  messages,
  reply,
  setReply,
  sending,
  uploading,
  onSend,
  onUpload,
  onBack,
  messagesEndRef,
  fileInputRef,
}: {
  userId: string;
  session?: ChatSession;
  messages: ChatMessage[];
  reply: string;
  setReply: (v: string) => void;
  sending: boolean;
  uploading: boolean;
  onSend: () => void;
  onUpload: (file: File) => void;
  onBack: () => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}) {
  return (
    <div className="flex flex-col rounded-lg border border-border overflow-hidden bg-card h-[calc(100vh-300px)] min-h-[400px]">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-muted/30 shrink-0">
        <button onClick={onBack} className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="min-w-0">
          <div className="text-sm font-semibold truncate">{session?.businessName || session?.email || userId}</div>
          {session?.businessName && <div className="text-xs text-muted-foreground truncate">{session.email}</div>}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && <div className="text-center text-muted-foreground text-sm py-12">No messages yet</div>}
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.fromAdmin ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[72%] rounded-2xl px-4 py-2.5 text-sm ${m.fromAdmin ? "bg-primary text-white" : "bg-muted text-foreground"}`}>
              {m.imageUrl && <img src={m.imageUrl} className="max-w-full rounded-lg mb-2" alt="attachment" />}
              {m.content && <p className="leading-snug">{m.content}</p>}
              <p className={`text-[10px] mt-1 ${m.fromAdmin ? "text-white/60" : "text-muted-foreground"}`}>
                {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-border p-3 flex items-center gap-2 shrink-0">
        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) onUpload(f); e.target.value = ""; }} />
        <button onClick={() => fileInputRef.current?.click()} disabled={uploading} className="text-muted-foreground hover:text-foreground disabled:opacity-40 transition-colors">
          {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Paperclip className="w-5 h-5" />}
        </button>
        <Input
          placeholder="Type a reply..."
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSend(); } }}
          className="flex-1 text-sm"
        />
        <Button size="icon" onClick={onSend} disabled={sending || uploading || !reply.trim()}>
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

export function AdminBoard({ onBack }: { onBack: () => void }) {
  const { toast } = useToast();

  const [tab, setTab] = useState<"users" | "chat">("users");
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editBalance, setEditBalance] = useState<{ id: number; value: string } | null>(null);
  const [adjustDialog, setAdjustDialog] = useState<{ user: UserRecord; mode: "credit" | "debit" } | null>(null);
  const [adjustAmount, setAdjustAmount] = useState("");
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const url = search ? `/api/admin/users?search=${encodeURIComponent(search)}` : "/api/admin/users";
      const res = await authFetch(url);
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setUsers(data.users);
    } catch {
      toast({ title: "Failed to load users", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [search, toast]);

  const fetchChatSessions = useCallback(async () => {
    try {
      const res = await authFetch("/api/admin/chat");
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setChatSessions(data);
    } catch {}
  }, []);

  const fetchMessages = useCallback(async (userId: string) => {
    try {
      const res = await authFetch(`/api/admin/chat/${userId}`);
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setMessages(data);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch {}
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);
  useEffect(() => {
    fetchChatSessions();
    const iv = setInterval(fetchChatSessions, 10000);
    return () => clearInterval(iv);
  }, [fetchChatSessions]);
  useEffect(() => { if (tab === "chat") fetchChatSessions(); }, [tab, fetchChatSessions]);
  useEffect(() => {
    if (!selectedChat) return;
    fetchMessages(selectedChat);
    const iv = setInterval(() => fetchMessages(selectedChat), 3000);
    return () => clearInterval(iv);
  }, [selectedChat, fetchMessages]);

  const saveBalance = async (id: number, balance: string) => {
    try {
      const res = await authFetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ balance }),
      });
      if (!res.ok) throw new Error("Failed");
      const updated = await res.json();
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
      setEditBalance(null);
      toast({ title: "Balance updated" });
    } catch {
      toast({ title: "Failed to update balance", variant: "destructive" });
    }
  };

  const applyAdjustment = async () => {
    if (!adjustDialog) return;
    const adj = parseFloat(adjustAmount);
    if (isNaN(adj) || adj <= 0) {
      toast({ title: "Enter a valid positive amount", variant: "destructive" });
      return;
    }
    const current = parseFloat(adjustDialog.user.balance ?? "0");
    const newBalance = adjustDialog.mode === "credit" ? current + adj : Math.max(0, current - adj);
    await saveBalance(adjustDialog.user.id, newBalance.toFixed(2));
    setAdjustDialog(null);
    setAdjustAmount("");
  };

  const deleteUser = async (id: number) => {
    if (!confirm("Delete this user? This cannot be undone.")) return;
    try {
      const res = await authFetch(`/api/admin/users/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
      setUsers((prev) => prev.filter((u) => u.id !== id));
      toast({ title: "User deleted" });
    } catch {
      toast({ title: "Failed to delete user", variant: "destructive" });
    }
  };

  const sendReply = async (imageUrl?: string) => {
    if (!selectedChat || (!reply.trim() && !imageUrl)) return;
    setSending(true);
    try {
      const res = await authFetch(`/api/admin/chat/${selectedChat}`, {
        method: "POST",
        body: JSON.stringify({ content: reply.trim() || null, imageUrl: imageUrl ?? null }),
      });
      if (!res.ok) throw new Error("Failed");
      setReply("");
      await fetchMessages(selectedChat);
      await fetchChatSessions();
    } catch {
      toast({ title: "Failed to send message", variant: "destructive" });
    } finally {
      setSending(false);
    }
  };

  const uploadImage = async (file: File) => {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await authFetch("/api/upload", { method: "POST", body: form });
      if (!res.ok) throw new Error("Upload failed");
      const { url } = await res.json();
      await sendReply(url);
    } catch {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const totalBalance = users.reduce((s, u) => s + parseFloat(u.balance ?? "0"), 0);
  const totalUnread = chatSessions.reduce((s, c) => s + c.unreadCount, 0);

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card px-6 py-4 flex items-center gap-3 sticky top-0 z-10">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <Shield className="w-5 h-5 text-primary" />
        <h1 className="text-lg font-bold">Admin Board</h1>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard icon={<Users className="w-4 h-4" />} label="Total Users" value={String(users.length)} />
          <StatCard icon={<DollarSign className="w-4 h-4" />} label="Total Balance" value={`$${totalBalance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} />
          <StatCard icon={<MessageSquare className="w-4 h-4" />} label="Unread Messages" value={String(totalUnread)} highlight={totalUnread > 0} />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-border">
          {(["users", "chat"] as const).map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setSelectedChat(null); }}
              className={`px-5 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors capitalize ${tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              {t === "chat" ? `Support Chat${totalUnread > 0 ? ` (${totalUnread})` : ""}` : "Users"}
            </button>
          ))}
        </div>

        {/* Users Tab */}
        {tab === "users" && (
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search by email or business name..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && fetchUsers()} />
              </div>
              <Button variant="outline" size="icon" onClick={fetchUsers}><RefreshCw className="w-4 h-4" /></Button>
            </div>

            {loading ? (
              <div className="text-center py-16 text-muted-foreground text-sm flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading users...
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground text-sm">No users found</div>
            ) : (
              <div className="rounded-lg border border-border overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 border-b border-border">
                    <tr>
                      {["Email", "Business Name", "Balance", "Role", "Joined", "Actions"].map((h) => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-3 text-xs font-medium">{user.email}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{user.businessName || "—"}</td>
                        <td className="px-4 py-3">
                          {editBalance?.id === user.id ? (
                            <div className="flex items-center gap-1">
                              <Input className="h-7 w-28 text-xs font-mono" value={editBalance.value} onChange={(e) => setEditBalance({ id: user.id, value: e.target.value })} onKeyDown={(e) => { if (e.key === "Enter") saveBalance(user.id, editBalance.value); if (e.key === "Escape") setEditBalance(null); }} autoFocus />
                              <button onClick={() => saveBalance(user.id, editBalance.value)} className="text-green-500 hover:text-green-600"><Check className="w-4 h-4" /></button>
                              <button onClick={() => setEditBalance(null)} className="text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>
                            </div>
                          ) : (
                            <button onClick={() => setEditBalance({ id: user.id, value: user.balance ?? "0" })} className="flex items-center gap-1.5 text-xs font-mono hover:text-primary transition-colors group">
                              ${parseFloat(user.balance ?? "0").toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              <Edit2 className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${user.isAdmin ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                            {user.isAdmin && <Shield className="w-3 h-3" />}
                            {user.isAdmin ? "Admin" : "User"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <button onClick={() => { setAdjustDialog({ user, mode: "credit" }); setAdjustAmount(""); }} title="Credit balance" className="text-muted-foreground hover:text-green-500 transition-colors">
                              <PlusCircle className="w-4 h-4" />
                            </button>
                            <button onClick={() => { setAdjustDialog({ user, mode: "debit" }); setAdjustAmount(""); }} title="Debit balance" className="text-muted-foreground hover:text-amber-500 transition-colors">
                              <MinusCircle className="w-4 h-4" />
                            </button>
                            <button onClick={() => deleteUser(user.id)} title="Delete user" className="text-muted-foreground hover:text-red-500 transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Chat Tab */}
        {tab === "chat" && (
          selectedChat ? (
            <ChatView
              userId={selectedChat}
              session={chatSessions.find((s) => s.userId === selectedChat)}
              messages={messages}
              reply={reply}
              setReply={setReply}
              sending={sending}
              uploading={uploading}
              onSend={() => sendReply()}
              onUpload={uploadImage}
              onBack={() => { setSelectedChat(null); setMessages([]); fetchChatSessions(); }}
              messagesEndRef={messagesEndRef}
              fileInputRef={fileInputRef}
            />
          ) : (
            <div className="space-y-2">
              {chatSessions.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground text-sm">No chat sessions yet</div>
              ) : (
                chatSessions.map((s) => (
                  <button key={s.userId} onClick={() => { setSelectedChat(s.userId); setMessages([]); }} className="w-full flex items-center gap-4 px-4 py-3.5 rounded-lg border border-border bg-card hover:bg-accent transition-colors text-left">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <MessageSquare className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold truncate">{s.businessName || s.email}</span>
                        {s.lastMessageAt && <span className="text-xs text-muted-foreground shrink-0">{new Date(s.lastMessageAt).toLocaleDateString()}</span>}
                      </div>
                      {s.businessName && <p className="text-xs text-muted-foreground">{s.email}</p>}
                      <p className="text-xs text-muted-foreground truncate mt-0.5">{s.lastMessage ?? "No messages yet"}</p>
                    </div>
                    {s.unreadCount > 0 && (
                      <span className="shrink-0 min-w-5 h-5 px-1 bg-primary text-white rounded-full text-xs flex items-center justify-center font-bold">{s.unreadCount}</span>
                    )}
                  </button>
                ))
              )}
            </div>
          )
        )}
      </div>

      {/* Balance Adjustment Dialog */}
      {adjustDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border border-border rounded-lg shadow-xl w-full max-w-sm mx-4 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-base flex items-center gap-2">
                {adjustDialog.mode === "credit"
                  ? <PlusCircle className="w-5 h-5 text-green-500" />
                  : <MinusCircle className="w-5 h-5 text-amber-500" />}
                {adjustDialog.mode === "credit" ? "Credit Balance" : "Debit Balance"}
              </h2>
              <button onClick={() => { setAdjustDialog(null); setAdjustAmount(""); }} className="text-muted-foreground hover:text-foreground transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-muted/40 rounded-md px-4 py-2.5 text-sm space-y-1">
              <div className="text-muted-foreground text-xs">User</div>
              <div className="font-medium truncate">{adjustDialog.user.businessName || adjustDialog.user.email}</div>
              <div className="text-xs text-muted-foreground">
                Current balance:{" "}
                <span className="font-mono font-semibold text-foreground">
                  ${parseFloat(adjustDialog.user.balance ?? "0").toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="adj-amount">Amount (USD)</Label>
              <Input
                id="adj-amount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                value={adjustAmount}
                onChange={(e) => setAdjustAmount(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") applyAdjustment(); }}
                autoFocus
              />
              {adjustAmount && !isNaN(parseFloat(adjustAmount)) && parseFloat(adjustAmount) > 0 && (
                <p className="text-xs text-muted-foreground">
                  New balance:{" "}
                  <span className="font-mono font-semibold text-foreground">
                    ${(adjustDialog.mode === "credit"
                      ? parseFloat(adjustDialog.user.balance ?? "0") + parseFloat(adjustAmount)
                      : Math.max(0, parseFloat(adjustDialog.user.balance ?? "0") - parseFloat(adjustAmount))
                    ).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => { setAdjustDialog(null); setAdjustAmount(""); }}>Cancel</Button>
              <Button
                className={`flex-1 ${adjustDialog.mode === "credit" ? "bg-green-600 hover:bg-green-700" : "bg-amber-600 hover:bg-amber-700"}`}
                onClick={applyAdjustment}
                disabled={!adjustAmount || isNaN(parseFloat(adjustAmount)) || parseFloat(adjustAmount) <= 0}
              >
                {adjustDialog.mode === "credit" ? "Add Funds" : "Deduct Funds"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
