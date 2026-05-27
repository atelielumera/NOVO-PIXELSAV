import { useProducts } from '@/hooks/use-chat-data';
import { ArrowLeft, ShoppingBag, Loader2, Send } from 'lucide-react';

interface Props {
  onClose: () => void;
  onSendProduct: (productId: string, chatId: string) => void;
}

const ProductCatalog = ({ onClose }: Props) => {
  const { data: products, isLoading } = useProducts();

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card shrink-0">
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="font-bold text-foreground">Catálogo</h2>
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : !products?.length ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground">
          <ShoppingBag className="w-12 h-12 opacity-30" />
          <p className="text-sm">Nenhum produto cadastrado</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-3">
          {products.map(p => (
            <div key={p.id} className="bg-card border border-border rounded-xl overflow-hidden">
              {p.image_url ? (
                <img src={p.image_url} alt={p.name} className="w-full h-28 object-cover" />
              ) : (
                <div className="w-full h-28 bg-muted flex items-center justify-center">
                  <ShoppingBag className="w-8 h-8 text-muted-foreground" />
                </div>
              )}
              <div className="p-2.5">
                <p className="text-xs font-medium text-foreground truncate">{p.name}</p>
                <p className="text-xs text-primary font-semibold mt-1">
                  {Number(p.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductCatalog;
