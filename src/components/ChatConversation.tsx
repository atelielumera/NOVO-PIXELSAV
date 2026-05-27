import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSendMessage } from '@/hooks/use-chat-data';
import { ArrowLeft, Send, ShoppingBag, QrCode, FileText, Loader2 } from 'lucide-react';

interface Message {
  id: string;
  content?: string | null;
  sender?: string | null;
  message_type?: string | null;
  attachment_url?: string | null;
  created_at?: string | null;
}

interface Props {
  chatId: string;
  onBack: () => void;
  onOpenCatalog: () => void;
  onOpenPix: () => void;
  onOpenProposal: (customerId: string | null) => void;
}

const ChatConversation = ({ chatId, onBack, onOpenCatalog, onOpenPix, onOpenProposal }: Props) => {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const sendMessage = useSendMessage();

  const { data: chat } = useQuery({
    queryKey: ['chat', chatId],
    queryFn: async () => {
      const { data } = await supabase.from('chats').select('*').eq('id', chatId).maybeSingle();
      return data;
    },
  });

  const { data: messages, refetch } = useQuery({
    queryKey: ['messages', chatId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('chat_id', chatId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data as Message[];
    },
    refetchInterval: 5000,
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    setSending(true);
    try {
      await sendMessage({ chatId, content: input.trim() });
      setInput('');
      refetch();
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card shrink-0">
        <button onClick={onBack} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
          <span className="text-primary font-semibold text-xs">
            {(chat?.client_name ?? 'S')[0]?.toUpperCase()}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm text-foreground truncate">{chat?.client_name ?? 'Conversa'}</p>
          <p className="text-xs text-muted-foreground">{chat?.client_phone}</p>
        </div>
        <div className="flex gap-1">
          <button onClick={() => onOpenProposal(chat?.customer_id ?? null)} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/30" title="Proposta">
            <FileText className="w-4 h-4" />
          </button>
          <button onClick={onOpenPix} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/30" title="PIX">
            <QrCode className="w-4 h-4" />
          </button>
          <button onClick={onOpenCatalog} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/30" title="Catálogo">
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {messages?.map(msg => (
          <div key={msg.id} className={`flex ${msg.sender === 'agent' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm ${
              msg.sender === 'agent'
                ? 'bg-primary text-primary-foreground rounded-br-sm'
                : 'bg-card text-foreground rounded-bl-sm border border-border'
            }`}>
              {msg.message_type === 'image' && msg.attachment_url ? (
                <img src={msg.attachment_url} alt="" className="rounded-lg max-w-full mb-1" />
              ) : null}
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="flex gap-2 px-4 py-3 border-t border-border bg-card shrink-0">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Digite uma mensagem..."
          className="flex-1 px-3 py-2 rounded-xl bg-input border border-border text-foreground placeholder-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          className="w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 disabled:opacity-40"
        >
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </form>
    </div>
  );
};

export default ChatConversation;
