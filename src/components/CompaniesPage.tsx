import { Building2 } from 'lucide-react';
const CompaniesPage = () => (
  <div className="flex flex-col h-full bg-background">
    <div className="px-4 py-3 border-b border-border bg-card">
      <h2 className="font-bold text-foreground">Empresas</h2>
    </div>
    <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground">
      <Building2 className="w-12 h-12 opacity-30" />
      <p className="text-sm">Empresas — em construção</p>
    </div>
  </div>
);
export default CompaniesPage;
