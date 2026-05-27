import { ArrowLeft, FileText } from 'lucide-react';
interface Props {
  proposalId?: string;
  initialCustomerId?: string | null;
  onBack: () => void;
  onSendToChat?: (text: string) => Promise<void>;
}
const ProposalBuilder = ({ onBack }: Props) => (
  <div className="flex flex-col h-full bg-background">
    <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card">
      <button onClick={onBack} className="text-muted-foreground hover:text-foreground"><ArrowLeft className="w-5 h-5" /></button>
      <h2 className="font-bold text-foreground">Proposta</h2>
    </div>
    <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground">
      <FileText className="w-12 h-12 opacity-30" />
      <p className="text-sm">Construtor de Propostas — em construção</p>
    </div>
  </div>
);
export default ProposalBuilder;
