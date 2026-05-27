import { useCustomers } from '@/hooks/use-crm';
import type { Customer } from '@/hooks/use-crm';
import { Users, Loader2, MessageSquare } from 'lucide-react';

interface Props { onOpenChat: (c: Customer) => void; }

const CustomersPage = ({ onOpenChat }: Props) => {
  const { data: customers, isLoading } = useCustomers();
  return (
    <div className="flex flex-col h-full bg-background">
      <div className="px-4 py-3 border-b border-border bg-card">
        <h2 className="font-bold text-foreground">Clientes</h2>
      </div>
      {isLoading ? (
        <div className="flex-1 flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
      ) : !customers?.length ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground">
          <Users className="w-12 h-12 opacity-30" />
          <p className="text-sm">Nenhum cliente cadastrado</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {customers.map(c => (
            <div key={c.id} className="flex items-center gap-3 px-4 py-3 border-b border-border">
              <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <span className="text-primary font-semibold text-sm">{c.name[0].toUpperCase()}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-foreground truncate">{c.name}</p>
                <p className="text-xs text-muted-foreground">{c.whatsapp ?? c.phone ?? c.email}</p>
              </div>
              <button onClick={() => onOpenChat(c)} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10">
                <MessageSquare className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default CustomersPage;
