import { BarChart3, Users, MessageSquare, TrendingUp } from 'lucide-react';

const AdminDashboard = () => (
  <div className="flex flex-col h-full bg-background overflow-y-auto">
    <div className="px-4 py-4 border-b border-border bg-card">
      <h2 className="font-bold text-lg text-foreground">Dashboard</h2>
      <p className="text-xs text-muted-foreground">Visão geral do sistema</p>
    </div>
    <div className="p-4 grid grid-cols-2 gap-3">
      {[
        { label: 'Conversas', icon: MessageSquare, value: '—' },
        { label: 'Clientes', icon: Users, value: '—' },
        { label: 'Vendas', icon: TrendingUp, value: '—' },
        { label: 'Relatórios', icon: BarChart3, value: '—' },
      ].map(item => (
        <div key={item.label} className="bg-card border border-border rounded-xl p-4 flex flex-col gap-2">
          <item.icon className="w-5 h-5 text-primary" />
          <span className="text-xl font-bold text-foreground">{item.value}</span>
          <span className="text-xs text-muted-foreground">{item.label}</span>
        </div>
      ))}
    </div>
    <div className="px-4 pb-4 text-xs text-muted-foreground text-center">Em construção</div>
  </div>
);

export default AdminDashboard;
