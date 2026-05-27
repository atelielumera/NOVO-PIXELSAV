import { useAuth } from '@/contexts/AuthContext';
import { ArrowLeft, User, Bot, DollarSign, Shield, AlertTriangle, LogOut, ChevronRight } from 'lucide-react';

interface Props {
  onBack: () => void;
  onOpenRoleManagement: () => void;
  onOpenBotSettings: () => void;
  onOpenPricingConfigurator: () => void;
  onOpenDisasterRecovery: () => void;
}

const ProfilePage = ({ onBack, onOpenRoleManagement, onOpenBotSettings, onOpenPricingConfigurator, onOpenDisasterRecovery }: Props) => {
  const { user, isAdmin, signOut } = useAuth();

  const items = [
    ...(isAdmin ? [
      { label: 'Funções e Permissões', icon: User, action: onOpenRoleManagement },
      { label: 'Configurações do Bot', icon: Bot, action: onOpenBotSettings },
      { label: 'Configurador de Preços', icon: DollarSign, action: onOpenPricingConfigurator },
      { label: 'Recuperação de Desastre', icon: AlertTriangle, action: onOpenDisasterRecovery, danger: true },
    ] : []),
  ];

  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card">
        <button onClick={onBack} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="font-bold text-foreground">Perfil</h2>
      </div>

      <div className="flex flex-col items-center gap-3 p-6 border-b border-border">
        <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
          <User className="w-8 h-8 text-primary" />
        </div>
        <div className="text-center">
          <p className="font-semibold text-foreground">{user?.email}</p>
          <span className={`text-xs px-2 py-0.5 rounded-full ${isAdmin ? 'bg-primary/20 text-primary' : 'bg-secondary text-muted-foreground'}`}>
            {isAdmin ? 'Admin' : 'Vendedor'}
          </span>
        </div>
      </div>

      <div className="flex-1 p-4 space-y-2">
        {items.map(item => (
          <button
            key={item.label}
            onClick={item.action}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-border bg-card hover:bg-accent/30 transition-colors text-left ${item.danger ? 'border-destructive/30' : ''}`}
          >
            <item.icon className={`w-5 h-5 ${item.danger ? 'text-destructive' : 'text-primary'}`} />
            <span className={`flex-1 text-sm font-medium ${item.danger ? 'text-destructive' : 'text-foreground'}`}>{item.label}</span>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        ))}

        <button
          onClick={signOut}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-destructive/30 bg-card hover:bg-destructive/10 transition-colors text-left mt-4"
        >
          <LogOut className="w-5 h-5 text-destructive" />
          <span className="text-sm font-medium text-destructive">Sair</span>
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;
