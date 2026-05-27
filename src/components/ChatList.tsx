import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { MessageSquare, Loader2, Zap } from 'lucide-react';
import { formatDistanceToNow } from '../lib/date';

interface Chat {
  id: string;
  client_name?: string | null;
  client_phone?: string | null;
  label?: string | null;
  status?: string | null;
  updated_at?: string | null;
  last_message?: string | null;
}

interface Props {
  onSelectChat: (chatId: string) => void;
  selectedChatId?: string;
}

const labelColors: Record<string, string> = {
  pendente: 'bg-yellow-500/20 text-yellow-400',
  ativo: 'bg-green-500/20 text-green-400',
  fechado: 'bg-zinc-500/20 text-zinc-400',
};

const ChatList = ({ onSelectChat, selectedChatId }: Props) => {
  const { user, isAdmin } = useAuth();

  const { data: chats, isLoading } = useQuery({
    queryKey: ['chats'],
    queryFn: async () => {
      let query = supabase
        .from('chats')
        .select('id, client_name, client_phone, label, status, updated_at, last_message')
        .eq('status', 'active')
        .order('updated_at', { ascending: false });
      if (!isAdmin && user) query = query.eq('seller_id', user.id);
      const { data, error } = await query;
      if (error) throw error;
      return data as Chat[];
    },
    refetchInterval: 10000,
  });

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-primary" />
          <span className="font-bold text-foreground text-lg tracking-tight">PIXELSAV</span>
        </div>
        <span className="ml-auto text-xs text-muted-foreground">Conversas</span>
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : !chats?.length ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground px-6 text-center">
          <MessageSquare className="w-12 h-12 opacity-30" />
          <p className="text-sm">Nenhuma conversa ativa</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {chats.map(chat => (
            <button
              key={chat.id}
              onClick={() => onSelectChat(chat.id)}
              className={`w-full flex items-start gap-3 px-4 py-3 border-b border-border hover:bg-accent/30 transition-colors text-left ${selectedChatId === chat.id ? 'bg-primary/10' : ''}`}
            >
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <span className="text-primary font-semibold text-sm">
                  {(chat.client_name ?? 'S')[0].toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground text-sm truncate">
                    {chat.client_name ?? chat.client_phone ?? 'Sem nome'}
                  </span>
                  {chat.label && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full shrink-0 ${labelColors[chat.label] ?? 'bg-zinc-500/20 text-zinc-400'}`}>
                      {chat.label}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <p className="text-xs text-muted-foreground truncate">{chat.last_message ?? 'Sem mensagens'}</p>
                  {chat.updated_at && (
                    <span className="text-[10px] text-muted-foreground shrink-0">
                      {formatDistanceToNow(chat.updated_at)}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatList;
