import { ArrowLeft, QrCode } from 'lucide-react';
interface Props {
  onBack: () => void;
  onSendToChat?: (pixPayload: string, amount?: number) => Promise<void>;
}
const PixPayment = ({ onBack }: Props) => (
  <div className="flex flex-col h-full bg-background">
    <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card">
      <button onClick={onBack} className="text-muted-foreground hover:text-foreground"><ArrowLeft className="w-5 h-5" /></button>
      <h2 className="font-bold text-foreground">Pagamento PIX</h2>
    </div>
    <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground">
      <QrCode className="w-12 h-12 opacity-30" />
      <p className="text-sm">Gerador de PIX — em construção</p>
    </div>
  </div>
);
export default PixPayment;
