
import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import {
  useGetMe,
  getGetMeQueryKey,
  useGetDashboardSummary,
  useListTransactions,
  useGetChatMessages,
  useSendChatMessage,
  getGetChatMessagesQueryKey,
  getGetDashboardSummaryQueryKey,
  getListTransactionsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Shield,
  LogOut,
  ArrowDownCircle,
  ArrowUpCircle,
  MessageSquare,
  Copy,
  CheckCheck,
  X,
  Send,
  Paperclip,
  AlertTriangle,
  Building2,
  BadgeCheck,
  Globe,
  TrendingUp,
  TrendingDown,
  Clock,
  CircleDollarSign,
  UserCircle2,
  Mail,
  ChevronDown,
  Lock,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { AdminBoard } from "@/pages/AdminBoard";
import { useAuthContext } from "@/App";

type DepositMethod = "bitcoin" | "bank_transfer" | null;
type WithdrawStep = "form" | "processing" | "hold";

function authFetch(url: string, options: RequestInit = {}) {
  const token = localStorage.getItem("veritas_token");
  return fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        });
      }}
      className="ml-2 text-muted-foreground hover:text-primary transition-colors"
    >
      {copied ? <CheckCheck className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
    </button>
  );
}

// ─── Profile Menu ─────────────────────────────────────────────────────────────

function ProfileMenu({
  me,
  onSignOut,
  onAdmin,
}: {
  me: any;
  onSignOut: () => void;
  onAdmin: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { user: authUser } = useAuthContext();

  const email = me?.email ?? authUser?.email ?? "";
  const fullName = me?.businessName || authUser?.email?.split("@")[0] || "Business Account";

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-2 py-1.5 rounded-full border border-border bg-card hover:bg-accent transition-colors"
        aria-label="Profile menu"
      >
        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
          <UserCircle2 className="w-5 h-5 text-white" />
        </div>
        <span className="hidden sm:block text-xs font-medium text-foreground max-w-[120px] truncate">
          {fullName}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 bg-card border border-border rounded-md shadow-2xl z-50 overflow-hidden">
          <div className="bg-primary px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center shrink-0">
                <UserCircle2 className="w-8 h-8 text-white" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-white text-sm truncate">{fullName}</div>
                <div className="flex items-center gap-1 mt-0.5">
                  <Mail className="w-3 h-3 text-white/60 shrink-0" />
                  <span className="text-[11px] text-white/60 truncate">{email}</span>
                </div>
                <div className="flex items-center gap-1 mt-1.5">
                  <BadgeCheck className="w-3 h-3 text-green-300" />
                  <span className="text-[10px] text-green-300 font-semibold uppercase tracking-wider">
                    Verified Business Account
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="px-4 py-3 space-y-3 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded bg-muted flex items-center justify-center shrink-0">
                <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Account Type</div>
                <div className="text-xs font-semibold text-foreground">Enterprise B2B Client</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded bg-muted flex items-center justify-center shrink-0">
                <Globe className="w-3.5 h-3.5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Access Level</div>
                <div className="text-xs font-semibold text-foreground">Global Payment Network</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded bg-muted flex items-center justify-center shrink-0">
                <Shield className="w-3.5 h-3.5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Compliance</div>
                <div className="text-xs font-semibold text-foreground">PCI DSS · AML · KYB Verified</div>
              </div>
            </div>
          </div>

          <div className="p-2">
            {me?.isAdmin && (
              <button
                onClick={() => { setOpen(false); onAdmin(); }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-accent rounded transition-colors text-left"
              >
                <Shield className="w-4 h-4" />
                Admin Panel
              </button>
            )}
            <button
              onClick={() => { setOpen(false); onSignOut(); }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded transition-colors text-left"
            >
              <LogOut className="w-4 h-4" />
              Sign Out of Account
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Chat Widget ──────────────────────────────────────────────────────────────

function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [unread, setUnread] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  useEffect(() => {
    if (open) { setUnread(0); return; }
    const poll = () => {
      authFetch("/api/chat/unread")
        .then((r) => r.json())
        .then((d) => setUnread(d.unread ?? 0))
        .catch(() => {});
    };
    poll();
    const iv = setInterval(poll, 8000);
    return () => clearInterval(iv);
  }, [open]);

  const { data: messagesRaw } = useGetChatMessages({
    query: {
      queryKey: getGetChatMessagesQueryKey(),
      refetchInterval: open ? 3000 : false,
    },
  });

  const messages: any[] = Array.isArray(messagesRaw)
    ? messagesRaw
    : (messagesRaw as any)?.messages ??
      (messagesRaw as any)?.data ??
      (messagesRaw as any)?.items ??
      [];

  const sendMsg = useSendChatMessage({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetChatMessagesQueryKey() });
        setMessage("");
      },
    },
  });

  useEffect(() => {
    if (open) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const handleSend = () => {
    if (!message.trim()) return;
    sendMsg.mutate({ data: { content: message.trim(), imageUrl: null } });
  };

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await authFetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      const { url } = await res.json();
      sendMsg.mutate({ data: { content: null, imageUrl: url } });
    } catch {
      toast({ title: "Upload failed", description: "Could not upload image.", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setOpen(true)}
          className="relative w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-2xl hover:bg-primary/90 hover:scale-105 transition-all"
        >
          <MessageSquare className="w-5 h-5" />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-red-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center shadow">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      </div>

      {open && (
        <div className="fixed bottom-24 right-6 w-80 h-[500px] bg-card border border-border rounded-md flex flex-col shadow-2xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-primary border-b border-border">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <div>
                <div className="text-sm font-semibold text-white">Veritas Support</div>
                <div className="text-[10px] text-white/60">Enterprise Support Desk · 24/7</div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/60 hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {messages.length === 0 && (
              <div className="text-center text-xs text-muted-foreground pt-8 px-4">
                <Shield className="w-8 h-8 mx-auto mb-2 opacity-20" />
                <p>Our enterprise support team is available 24/7. All conversations are encrypted end-to-end.</p>
              </div>
            )}
            {messages.map((msg: any) => (
              <div key={msg.id} className={`flex ${msg.fromAdmin ? "justify-start" : "justify-end"}`}>
                <div
                  className={`max-w-[75%] px-3 py-2 text-xs rounded-md ${
                    msg.fromAdmin ? "bg-secondary text-foreground" : "bg-primary text-white"
                  }`}
                >
                  {msg.content && <p>{msg.content}</p>}
                  {msg.imageUrl && (
                    <a href={msg.imageUrl} target="_blank" rel="noopener noreferrer">
                      <img src={msg.imageUrl} alt="attachment" className="max-w-full mt-1 rounded cursor-zoom-in" />
                    </a>
                  )}
                  <div className={`text-[10px] mt-1 ${msg.fromAdmin ? "text-muted-foreground" : "text-white/60"}`}>
                    {formatDate(msg.createdAt)}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-border p-2 flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImageUpload(file);
                e.target.value = "";
              }}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="text-muted-foreground hover:text-primary transition-colors p-1"
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Paperclip className="w-4 h-4" />}
            </button>
            <input
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              placeholder="Type a message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            />
            <button
              onClick={handleSend}
              disabled={!message.trim() || sendMsg.isPending}
              className="text-primary disabled:text-muted-foreground transition-colors p-1"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// ─── Withdraw Dialog ──────────────────────────────────────────────────────────

function WithdrawDialog({
  open,
  onOpenChange,
  onSubmitted,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSubmitted?: (amount: string) => void;
}) {
  const [step, setStep] = useState<WithdrawStep>("form");
  const [accountName, setAccountName] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [swiftCode, setSwiftCode] = useState("");
  const [country, setCountry] = useState("");
  const [amount, setAmount] = useState("");
  const [iban, setIban] = useState("");
  const [routingNumber, setRoutingNumber] = useState("");
  const [bankAddress, setBankAddress] = useState("");
  const [reference, setReference] = useState("");

  const reset = () => {
    setStep("form");
    setAccountName(""); setBankName(""); setAccountNumber("");
    setSwiftCode(""); setCountry(""); setAmount("");
    setIban(""); setRoutingNumber(""); setBankAddress(""); setReference("");
  };

  const handleNext = () => {
    setStep("processing");
    onSubmitted?.(amount);
    setTimeout(() => {
      setStep("hold");
    }, 2500);
  };

  const canSubmit = accountName && bankName && accountNumber && swiftCode && country && amount;

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) reset(); onOpenChange(v); }}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <ArrowUpCircle className="w-5 h-5 text-primary" />
            Withdraw Funds — International Wire Transfer
          </DialogTitle>
        </DialogHeader>

        {step === "form" && (
          <div className="space-y-5 pt-1">
            <p className="text-xs text-muted-foreground leading-relaxed">
              Enter your international banking details below. Fields marked{" "}
              <span className="text-red-500 font-semibold">*</span> are required.
            </p>

            <div className="space-y-3">
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold border-b border-border pb-1.5">
                Required Information
              </p>
              {[
                { id: "w-name", label: "Account Holder Name", placeholder: "Full legal name or registered business name", value: accountName, onChange: setAccountName },
                { id: "w-bank", label: "Bank Name", placeholder: "e.g. HSBC, Barclays, JPMorgan Chase", value: bankName, onChange: setBankName },
                { id: "w-acct", label: "Account Number", placeholder: "Your bank account number", value: accountNumber, onChange: setAccountNumber },
                { id: "w-swift", label: "SWIFT / BIC Code", placeholder: "e.g. CHASUS33, HBUKGB4B", value: swiftCode, onChange: setSwiftCode },
                { id: "w-country", label: "Country", placeholder: "e.g. United Kingdom, United States", value: country, onChange: setCountry },
              ].map(({ id, label, placeholder, value, onChange }) => (
                <div key={id} className="space-y-1.5">
                  <Label htmlFor={id}>{label} <span className="text-red-500">*</span></Label>
                  <Input id={id} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
                </div>
              ))}
              <div className="space-y-1.5">
                <Label htmlFor="w-amount">Withdrawal Amount (USD) <span className="text-red-500">*</span></Label>
                <Input id="w-amount" type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} />
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold border-b border-border pb-1.5">
                Optional — Speeds Up Processing
              </p>
              <div className="space-y-1.5">
                <Label htmlFor="w-iban">IBAN <span className="text-muted-foreground font-normal text-xs">(International Bank Account Number)</span></Label>
                <Input id="w-iban" placeholder="e.g. GB29 NWBK 6016 1331 9268 19" value={iban} onChange={(e) => setIban(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="w-routing">Routing / ABA Number <span className="text-muted-foreground font-normal text-xs">(US banks only)</span></Label>
                <Input id="w-routing" placeholder="9-digit routing number" value={routingNumber} onChange={(e) => setRoutingNumber(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="w-address">Bank Branch Address</Label>
                <Input id="w-address" placeholder="Street, City, Postal Code, Country" value={bankAddress} onChange={(e) => setBankAddress(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="w-ref">Payment Reference / Purpose</Label>
                <Input id="w-ref" placeholder="e.g. Invoice #1234, Profit withdrawal" value={reference} onChange={(e) => setReference(e.target.value)} />
              </div>
            </div>

            <div className="flex items-start gap-2 bg-yellow-500/10 border border-yellow-500/20 rounded-md p-3 text-xs text-yellow-600">
              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>All withdrawals are subject to compliance review. Minimum withdrawal: $500 USD.</span>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button className="flex-1" disabled={!canSubmit} onClick={handleNext}>Next</Button>
            </div>
          </div>
        )}

        {step === "processing" && (
          <div className="flex flex-col items-center justify-center py-12 space-y-5">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
            <div className="text-center space-y-1">
              <p className="font-semibold text-foreground">Processing Transfer</p>
              <p className="text-xs text-muted-foreground">Routing your international wire request through the SWIFT network…</p>
            </div>
          </div>
        )}

        {step === "hold" && (
          <div className="space-y-5 pt-1">
            <div className="flex flex-col items-center gap-3 pb-2">
              <div className="w-14 h-14 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
                <AlertTriangle className="w-7 h-7 text-amber-500" />
              </div>
              <div className="text-center">
                <p className="font-bold text-foreground text-sm">Transaction Hold</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Action Required</p>
              </div>
            </div>

            <div className="bg-amber-500/8 border border-amber-500/25 rounded-md p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                <p className="text-xs text-foreground leading-relaxed">
                  <span className="font-semibold text-amber-700">Transaction Hold:</span>{" "}
                  First time international vendor account detected. To comply with cross border
                  anti money laundering regulations, beneficiary must establish a{" "}
                  <span className="font-semibold">Liquidity Verification Balance</span> inside
                  their portal wallet to authenticate corporate routing. Please Contact customer support
                </p>
              </div>
            </div>

            <div className="bg-muted/40 border border-border rounded-md p-3 space-y-2">
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Transfer Summary</p>
              <div className="flex justify-between text-xs"><span className="text-muted-foreground">Beneficiary</span><span className="font-semibold">{accountName}</span></div>
              <div className="flex justify-between text-xs"><span className="text-muted-foreground">Bank</span><span className="font-semibold">{bankName}</span></div>
              <div className="flex justify-between text-xs"><span className="text-muted-foreground">SWIFT / BIC</span><span className="font-semibold font-mono">{swiftCode}</span></div>
              <div className="flex justify-between text-xs"><span className="text-muted-foreground">Amount</span><span className="font-semibold">{formatCurrency(amount)}</span></div>
            </div>

            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              Please contact your dedicated relationship manager via the{" "}
              <span className="text-primary font-semibold">support chat</span> for next steps.
            </p>

            <Button className="w-full" onClick={() => { reset(); onOpenChange(false); }}>Close</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ─── Dashboard Page ───────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [, navigate] = useLocation();
  const { logout } = useAuthContext();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [showAdmin, setShowAdmin] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [depositMethod, setDepositMethod] = useState<DepositMethod>(null);
  const [depositAmount, setDepositAmount] = useState("");
  const [depositConfirmed, setDepositConfirmed] = useState(false);

  const { data: me } = useGetMe({
    query: {
      queryKey: getGetMeQueryKey(),
      refetchInterval: 20000,
      refetchOnWindowFocus: true,
      staleTime: 0,
    },
  });
  const { data: summary } = useGetDashboardSummary({
    query: {
      queryKey: getGetDashboardSummaryQueryKey(),
      refetchInterval: 20000,
      refetchOnWindowFocus: true,
      staleTime: 0,
    },
  });
  const { data: transactionsRaw } = useListTransactions({
    query: {
      queryKey: getListTransactionsQueryKey(),
      refetchInterval: 20000,
      refetchOnWindowFocus: true,
      staleTime: 0,
    },
  });
  const transactions: any[] = Array.isArray(transactionsRaw)
    ? transactionsRaw
    : (transactionsRaw as any)?.transactions ??
      (transactionsRaw as any)?.data ??
      (transactionsRaw as any)?.items ??
      [];

  if (showAdmin) {
    return <AdminBoard onBack={() => setShowAdmin(false)} />;
  }

  const handleDepositConfirm = async () => {
    setDepositConfirmed(true);
    try {
      await authFetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "deposit",
          method: depositMethod ?? "bitcoin",
          amount: depositAmount || "0",
        }),
      });
    } catch {}
    queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
    queryClient.invalidateQueries({ queryKey: getListTransactionsQueryKey() });
  };

  const handleDepositClose = () => {
    setDepositOpen(false);
    setDepositMethod(null);
    setDepositAmount("");
    setDepositConfirmed(false);
  };

  const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
    pending: { label: "Pending Review", color: "text-yellow-600", bg: "bg-yellow-500/10" },
    completed: { label: "Completed", color: "text-green-600", bg: "bg-green-500/10" },
    rejected: { label: "Rejected", color: "text-red-600", bg: "bg-red-500/10" },
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
              <CircleDollarSign className="w-4 h-4 text-white" />
            </div>
            <div className="hidden sm:block leading-tight">
              <div className="font-bold text-sm tracking-tight">Veritas B2B Global</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-widest">Payment Gateway</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs text-green-600 font-medium">Systems Operational</span>
            </div>
            <ProfileMenu
              me={me}
              onSignOut={() => { logout(); navigate("/sign-in"); }}
              onAdmin={() => setShowAdmin(true)}
            />
          </div>
        </div>
      </header>

      {/* Scrollable Main */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-28 space-y-8">
        {/* Welcome bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">
              Welcome back,{" "}
              <span className="text-primary">
                {(me as any)?.businessName || (me as any)?.email?.split("@")[0] || "Partner"}
              </span>
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Here is your account overview and payment activity.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground border border-border px-3 py-1.5 rounded w-fit">
            <Clock className="w-3.5 h-3.5" />
            <span>
              {new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
            </span>
          </div>
        </div>

        {/* Balance card */}
        <div className="relative overflow-hidden rounded-lg bg-primary text-white p-6 sm:p-10">
          <span className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/10 pointer-events-none" />
          <span className="absolute -bottom-16 -left-8 w-64 h-64 rounded-full bg-white/5 pointer-events-none" />
          <div className="relative">
            <p className="text-[10px] uppercase tracking-widest text-white/50 mb-1">Total Available Balance</p>
            <p className="text-5xl sm:text-6xl font-bold tracking-tight mb-1">
              {formatCurrency((summary as any)?.balance ?? "0.00")}
            </p>
            <p className="text-sm text-white/40 mb-8">
              {(me as any)?.businessName ?? "Enterprise Account"} · Verified Client
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setDepositOpen(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-white text-primary text-sm font-semibold rounded hover:bg-white/90 transition-colors"
              >
                <ArrowDownCircle className="w-4 h-4" /> Deposit Funds
              </button>
              <button
                onClick={() => setWithdrawOpen(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-primary-foreground/10 border border-white/30 text-white text-sm font-semibold rounded hover:bg-white/25 transition-colors"
              >
                <ArrowUpCircle className="w-4 h-4" /> Withdraw Funds
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              label: "Total Inflow",
              value: formatCurrency((summary as any)?.totalDeposits ?? "0.00"),
              sub: "Lifetime deposits received",
              icon: <TrendingUp className="w-4 h-4 text-green-500" />,
              iconBg: "bg-green-500/10",
              valueColor: "text-green-500",
            },
            {
              label: "Total Outflow",
              value: formatCurrency((summary as any)?.totalWithdrawals ?? "0.00"),
              sub: "Lifetime withdrawals processed",
              icon: <TrendingDown className="w-4 h-4 text-red-500" />,
              iconBg: "bg-red-500/10",
              valueColor: "text-red-500",
            },
            {
              label: "Transactions",
              value: String(transactions.length),
              sub: "Total lifetime transactions",
              icon: <CircleDollarSign className="w-4 h-4 text-primary" />,
              iconBg: "bg-primary/10",
              valueColor: "text-foreground",
            },
          ].map((s) => (
            <div key={s.label} className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground">{s.label}</span>
                <div className={`w-9 h-9 rounded flex items-center justify-center ${s.iconBg}`}>{s.icon}</div>
              </div>
              <div className={`text-2xl font-bold ${s.valueColor}`}>{s.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Transaction history */}
        <div>
          <div className="mb-4">
            <h2 className="text-sm font-semibold">Transaction History</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Full audit trail of all payment activity on your account</p>
          </div>

          <div className="border border-border rounded-lg overflow-hidden">
            {transactions.length === 0 ? (
              <div className="py-20 text-center">
                <CircleDollarSign className="w-10 h-10 mx-auto text-muted-foreground/20 mb-3" />
                <p className="text-sm font-medium">No transactions yet</p>
                <p className="text-xs text-muted-foreground mt-1">Your payment history will appear here after your first deposit</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[500px]">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      {["Type", "Amount (USD)", "Status", "Date & Time"].map((h) => (
                        <th key={h} className="text-left text-[10px] uppercase tracking-widest text-muted-foreground font-medium px-6 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx: any, i: number) => {
                      const isCredit = tx.type === "deposit" || tx.type === "admin_credit";
                      const label = isCredit ? "Deposit" : "Withdrawal";
                      const s = statusConfig[tx.status] ?? { label: tx.status, color: "text-muted-foreground", bg: "bg-muted" };
                      return (
                        <tr key={tx.id} className={`border-b border-border last:border-0 hover:bg-muted/20 transition-colors ${i % 2 === 0 ? "bg-background" : "bg-card"}`}>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className={`w-7 h-7 rounded flex items-center justify-center ${isCredit ? "bg-green-500/10" : "bg-red-500/10"}`}>
                                {isCredit
                                  ? <ArrowDownCircle className="w-3.5 h-3.5 text-green-500" />
                                  : <ArrowUpCircle className="w-3.5 h-3.5 text-red-500" />}
                              </div>
                              <span className="text-sm font-medium">{label}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm font-semibold">{formatCurrency(tx.amount)}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${s.color} ${s.bg}`}>{s.label}</span>
                          </td>
                          <td className="px-6 py-4 text-sm text-muted-foreground whitespace-nowrap">{formatDate(tx.createdAt)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Security strip */}
        <div className="flex flex-wrap items-center justify-center gap-6 py-6 border-t border-border text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> 256-bit SSL Encrypted</span>
          <span className="flex items-center gap-1.5"><BadgeCheck className="w-3.5 h-3.5" /> PCI DSS Compliant</span>
          <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> Global SWIFT Network</span>
          <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> AML / KYB Verified</span>
        </div>
      </main>

      {/* Deposit Dialog */}
      <Dialog open={depositOpen} onOpenChange={(v) => { if (!v) handleDepositClose(); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ArrowDownCircle className="w-5 h-5 text-green-500" />
              Deposit Funds
            </DialogTitle>
          </DialogHeader>

          {depositConfirmed ? (
            <div className="flex flex-col items-center justify-center py-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-green-500" />
              </div>
              <div className="text-center space-y-1.5">
                <p className="font-bold text-foreground">Deposit Received</p>
                <p className="text-xs text-muted-foreground leading-relaxed max-w-xs mx-auto">
                  Your transaction has been submitted and is currently under review.
                </p>
              </div>
              <div className="w-full bg-muted/40 border border-border rounded-md p-3 text-center">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Transaction Status</p>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-600 text-xs font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse" />
                  Pending Review
                </span>
              </div>
              <Button className="w-full" onClick={handleDepositClose}>Done</Button>
            </div>
          ) : !depositMethod ? (
            <div className="space-y-3 pt-2">
              <p className="text-sm text-muted-foreground">Select your preferred deposit method:</p>
              <button onClick={() => setDepositMethod("bitcoin")} className="w-full border border-border rounded-md p-4 text-left hover:border-primary hover:bg-accent transition-all group">
                <div className="font-semibold text-sm group-hover:text-primary transition-colors">Bitcoin (BTC)</div>
                <div className="text-xs text-muted-foreground mt-1">Send cryptocurrency to our secure escrow wallet</div>
              </button>
              <button onClick={() => setDepositMethod("bank_transfer")} className="w-full border border-border rounded-md p-4 text-left hover:border-primary hover:bg-accent transition-all group">
                <div className="font-semibold text-sm group-hover:text-primary transition-colors">International Bank Wire Transfer</div>
                <div className="text-xs text-muted-foreground mt-1">SWIFT / IBAN wire transfer in USD or local currency</div>
              </button>
            </div>
          ) : (
            <div className="space-y-4 pt-2">
              {depositMethod === "bitcoin" && (
                <div className="bg-muted/40 border border-border rounded-md p-4 space-y-2">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">BTC Deposit Address</p>
                  <div className="flex items-start gap-1">
                    <code className="text-xs font-mono break-all leading-relaxed">bc1q3w9n2w2lkfy9huadz0wm4ve0xftjutn7wdx9jp</code>
                    <CopyButton text="bc1q3w9n2w2lkfy9huadz0wm4ve0xftjutn7wdx9jp" />
                  </div>
                </div>
              )}
              {depositMethod === "bank_transfer" && (
                <div className="bg-muted/40 border border-border rounded-md p-4 space-y-3">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Veritas Wire Transfer Details</p>
                  {[
                    { label: "Beneficiary", value: "Veritas B2B Global Ltd" },
                    { label: "Bank Name", value: "Veritas International Bank" },
                    { label: "Account Number", value: "0123456789", copy: true },
                    { label: "SWIFT / BIC", value: "VRTSGB2LXXX", copy: true },
                    { label: "IBAN", value: "GB29VRTS60161331926819", copy: true },
                    { label: "Bank Address", value: "1 Finance Square, London EC2V 8RF, UK" },
                  ].map(({ label, value, copy }) => (
                    <div key={label} className="flex justify-between items-start gap-4 text-sm">
                      <span className="text-xs text-muted-foreground shrink-0">{label}</span>
                      <span className="text-xs font-semibold text-right flex items-center gap-1">
                        {value}
                        {copy && <CopyButton text={value} />}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="dep-amount">Amount (USD) <span className="text-red-500">*</span></Label>
                <Input id="dep-amount" type="number" placeholder="0.00" value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)} />
              </div>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setDepositMethod(null)}>Back</Button>
                <Button className="flex-1" disabled={!depositAmount} onClick={handleDepositConfirm}>Confirm Deposit</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <WithdrawDialog
        open={withdrawOpen}
        onOpenChange={setWithdrawOpen}
        onSubmitted={async (amt) => {
          try {
            await authFetch("/api/transactions", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ type: "withdrawal", method: "bank_transfer", amount: amt }),
            });
          } catch {}
          queryClient.invalidateQueries({ queryKey: getListTransactionsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
        }}
      />
      <ChatWidget />
    </div>
  );
}
