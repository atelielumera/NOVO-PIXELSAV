import { ArrowLeft, AlertTriangle } from 'lucide-react';
interface Props { onBack: () => void; }
const DisasterRecoveryPanel = ({ onBack }: Props) => (
  <div className="flex flex-col h-full bg-background">
    <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card">
      <button onClick={onBack} className="text-muted-foreground hover:text-foreground"><ArrowLeft className="w-5 h-5" /></button>
      <h2 className="font-bold text-foreground">Recuperação de Desastre</h2>
    </div>
    <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground">
      <AlertTriangle className="w-12 h-12 opacity-30 text-destructive" />
      <p className="text-sm">Recuperação de Desastre — em construção</p>
    </div>
  </div>
);
export default DisasterRecoveryPanel;
