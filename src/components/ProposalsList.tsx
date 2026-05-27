import { FileText, Plus } from 'lucide-react';
interface Props {
  onNew: () => void;
  onOpen: (id: string) => void;
  onConverted: (orderId: string) => void;
}
const ProposalsList = ({ onNew }: Props) => (
  <div className="flex flex-col h-full bg-background">
    <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card">
      <h2 className="font-bold text-foreground">Propostas</h2>
      <button onClick={onNew} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium">
        <Plus className="w-3.5 h-3.5" /> Nova
      </button>
    </div>
    <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground">
      <FileText className="w-12 h-12 opacity-30" />
      <p className="text-sm">Propostas — em construção</p>
    </div>
  </div>
);
export default ProposalsList;
