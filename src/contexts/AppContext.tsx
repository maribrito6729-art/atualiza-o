import { createContext, useContext, useState, ReactNode } from 'react';

// Interfaces
export interface Produto {
  id: string;
  nome: string;
  custoUnitario: number;
  valorVenda: number;
  lucro: number;
  margemLucro: number;
  dataCriacao: string;
}

export interface CanalVenda {
  id: string;
  nome: string;
  taxa: number;
  icon: string;
}

export interface ItemVenda {
  produtoId: string;
  produto: Produto;
  quantidade: number;
  valorUnitario: number;
  subtotal: number;
}

export interface Venda {
  id: string;
  itens: ItemVenda[];
  canalVendaId: string;
  canalVenda: CanalVenda;
  frete: number;
  taxarFrete: boolean;
  subtotalProdutos: number;
  taxaCanal: number;
  valorTotal: number;
  lucroTotal: number;
  status: 'ativa' | 'cancelada';
  dataVenda: string;
  observacoes?: string;
}

export interface DespesaVenda {
  id: string;
  vendaId: string;
  tipo: 'taxa_canal' | 'custo_produto';
  descricao: string;
  valor: number;
  data: string;
}

export interface FaturamentoMensal {
  id: string;
  mes: number;
  ano: number;
  faturamento: number;
  lucroPJDistribuido: number; // Lucro distribuído da PJ para PF
  transferenciaPF: number; // Valor transferido para conta PF
  dataFechamento: string;
}

export interface ConfiguracaoMEI {
  limiteMEI: number;
  anoCorrente: number;
}

// Canais de venda padrão
const canaisVendaInicial: CanalVenda[] = [
  { id: '1', nome: 'Instagram', taxa: 0, icon: 'Instagram' },
  { id: '2', nome: 'iFood', taxa: 12, icon: 'Truck' },
  { id: '3', nome: 'Uber Eats', taxa: 25, icon: 'Truck' },
  { id: '4', nome: 'Rappi', taxa: 18, icon: 'Truck' },
  { id: '5', nome: 'WhatsApp', taxa: 0, icon: 'Phone' },
  { id: '6', nome: 'Ponto Físico', taxa: 0, icon: 'Store' }
];

// Produtos iniciais (sincronizado com Produtos.tsx)
const produtosIniciais: Produto[] = [
  {
    id: '1',
    nome: 'Açaí 500ml',
    custoUnitario: 2.50,
    valorVenda: 8.00,
    lucro: 5.50,
    margemLucro: 68.75,
    dataCriacao: new Date().toISOString().split('T')[0]
  },
  {
    id: '2',
    nome: 'Açaí 300ml',
    custoUnitario: 1.80,
    valorVenda: 6.00,
    lucro: 4.20,
    margemLucro: 70.00,
    dataCriacao: new Date().toISOString().split('T')[0]
  }
];

// Configurações da loja
export interface ConfiguracaoLoja {
  nomeLoja: string;
  logoUrl: string;
  tema: 'claro' | 'escuro' | 'cinza';
}

interface AppContextType {
  // Produtos
  produtos: Produto[];
  setProdutos: (produtos: Produto[]) => void;
  
  // Vendas
  vendas: Venda[];
  setVendas: (vendas: Venda[]) => void;
  adicionarVenda: (venda: Omit<Venda, 'id' | 'dataVenda'>) => void;
  cancelarVenda: (vendaId: string) => void;
  
  // Canais de venda
  canaisVenda: CanalVenda[];
  setCanaisVenda: (canais: CanalVenda[]) => void;
  
  // Despesas geradas pelas vendas
  despesasVendas: DespesaVenda[];
  
  // Faturamento Mensal e MEI
  faturamentoMensal: FaturamentoMensal[];
  setFaturamentoMensal: (faturamento: FaturamentoMensal[]) => void;
  adicionarFaturamentoMensal: (faturamento: Omit<FaturamentoMensal, 'id' | 'dataFechamento'>) => void;
  configuracaoMEI: ConfiguracaoMEI;
  setConfiguracaoMEI: (config: ConfiguracaoMEI) => void;
  adicionarLucroPJ: (mes: number, ano: number, valor: number) => void;
  adicionarTransferenciaPF: (mes: number, ano: number, valor: number) => void;
  
  // Configurações da loja
  configuracaoLoja: ConfiguracaoLoja;
  setConfiguracaoLoja: (config: ConfiguracaoLoja) => void;
  
  // Métricas calculadas
  getMetricas: () => {
    vendasHoje: number;
    vendasSemana: number;
    vendasMes: number;
    despesasHoje: number;
    despesasSemana: number;
    despesasMes: number;
    lucroHoje: number;
    lucroSemana: number;
    lucroMes: number;
    totalVendas: number;
    totalCanceladas: number;
    vendasPorCanal: Array<{
      canal: CanalVenda;
      quantidade: number;
      valorBruto: number;
      valorLiquido: number;
      taxas: number;
    }>;
  };
  
  // Métricas MEI
  getMetricasMEI: () => {
    faturamentoAnoCorrente: number;
    percentualLimite: number;
    statusLimite: 'normal' | 'atencao' | 'critico';
    faturamentoPorMes: Array<{
      mes: number;
      ano: number;
      faturamento: number;
      lucroPJDistribuido: number;
      transferenciaPF: number;
    }>;
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [produtos, setProdutos] = useState<Produto[]>(produtosIniciais);
  const [vendas, setVendas] = useState<Venda[]>([]);
  const [canaisVenda, setCanaisVenda] = useState<CanalVenda[]>(canaisVendaInicial);
  const [despesasVendas, setDespesasVendas] = useState<DespesaVenda[]>([]);
  const [faturamentoMensal, setFaturamentoMensal] = useState<FaturamentoMensal[]>([]);
  const [configuracaoMEI, setConfiguracaoMEI] = useState<ConfiguracaoMEI>({
    limiteMEI: 81000,
    anoCorrente: new Date().getFullYear()
  });
  const [configuracaoLoja, setConfiguracaoLoja] = useState<ConfiguracaoLoja>({
    nomeLoja: 'Açaí Manager',
    logoUrl: '',
    tema: 'claro'
  });

  const adicionarVenda = (dadosVenda: Omit<Venda, 'id' | 'dataVenda'>) => {
    const novaVenda: Venda = {
      ...dadosVenda,
      id: Date.now().toString(),
      dataVenda: new Date().toISOString(),
    };

    // Adicionar venda
    setVendas(prev => [...prev, novaVenda]);

    // Gerar despesas automáticas
    const novasDespesas: DespesaVenda[] = [];

    // Despesa da taxa do canal (se houver)
    if (novaVenda.taxaCanal > 0) {
      const descricaoTaxa = novaVenda.taxarFrete && novaVenda.frete > 0 
        ? `Taxa ${novaVenda.canalVenda.nome} (${novaVenda.canalVenda.taxa}%) sobre produtos + frete`
        : `Taxa ${novaVenda.canalVenda.nome} (${novaVenda.canalVenda.taxa}%) sobre produtos`;
        
      novasDespesas.push({
        id: `taxa-${novaVenda.id}`,
        vendaId: novaVenda.id,
        tipo: 'taxa_canal',
        descricao: descricaoTaxa,
        valor: novaVenda.taxaCanal,
        data: novaVenda.dataVenda
      });
    }

    // Despesas dos custos dos produtos
    novaVenda.itens.forEach((item, index) => {
      const custoTotal = item.produto.custoUnitario * item.quantidade;
      novasDespesas.push({
        id: `custo-${novaVenda.id}-${index}`,
        vendaId: novaVenda.id,
        tipo: 'custo_produto',
        descricao: `Custo ${item.produto.nome} (${item.quantidade}x)`,
        valor: custoTotal,
        data: novaVenda.dataVenda
      });
    });

    setDespesasVendas(prev => [...prev, ...novasDespesas]);
  };

  const adicionarFaturamentoMensal = (dadosFaturamento: Omit<FaturamentoMensal, 'id' | 'dataFechamento'>) => {
    const novoFaturamento: FaturamentoMensal = {
      ...dadosFaturamento,
      id: `${dadosFaturamento.ano}-${dadosFaturamento.mes}`,
      dataFechamento: new Date().toISOString()
    };

    setFaturamentoMensal(prev => {
      const existente = prev.findIndex(f => f.mes === dadosFaturamento.mes && f.ano === dadosFaturamento.ano);
      if (existente >= 0) {
        const updated = [...prev];
        updated[existente] = novoFaturamento;
        return updated;
      }
      return [...prev, novoFaturamento];
    });
  };

  const adicionarLucroPJ = (mes: number, ano: number, valor: number) => {
    setFaturamentoMensal(prev => 
      prev.map(f => 
        f.mes === mes && f.ano === ano
          ? { ...f, lucroPJDistribuido: f.lucroPJDistribuido + valor }
          : f
      )
    );
  };

  const adicionarTransferenciaPF = (mes: number, ano: number, valor: number) => {
    setFaturamentoMensal(prev => 
      prev.map(f => 
        f.mes === mes && f.ano === ano
          ? { ...f, transferenciaPF: f.transferenciaPF + valor }
          : f
      )
    );
  };

  const cancelarVenda = (vendaId: string) => {
    // Atualizar status da venda
    setVendas(prev => 
      prev.map(venda => 
        venda.id === vendaId 
          ? { ...venda, status: 'cancelada' }
          : venda
      )
    );

    // Remover despesas relacionadas (ou marcar como canceladas)
    setDespesasVendas(prev => 
      prev.filter(despesa => despesa.vendaId !== vendaId)
    );
  };

  const getMetricas = () => {
    const hoje = new Date();
    const inicioHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    const inicioSemana = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - hoje.getDay());
    const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);

    const vendasAtivas = vendas.filter(v => v.status === 'ativa');
    const vendasCanceladas = vendas.filter(v => v.status === 'cancelada');

    // Vendas por período
    const vendasHoje = vendasAtivas
      .filter(v => new Date(v.dataVenda) >= inicioHoje)
      .reduce((sum, v) => sum + v.valorTotal, 0);

    const vendasSemana = vendasAtivas
      .filter(v => new Date(v.dataVenda) >= inicioSemana)
      .reduce((sum, v) => sum + v.valorTotal, 0);

    const vendasMes = vendasAtivas
      .filter(v => new Date(v.dataVenda) >= inicioMes)
      .reduce((sum, v) => sum + v.valorTotal, 0);

    // Despesas por período (apenas das vendas ativas)
    const vendasAtivasIds = vendasAtivas.map(v => v.id);
    const despesasAtivas = despesasVendas.filter(d => vendasAtivasIds.includes(d.vendaId));

    const despesasHoje = despesasAtivas
      .filter(d => new Date(d.data) >= inicioHoje)
      .reduce((sum, d) => sum + d.valor, 0);

    const despesasSemana = despesasAtivas
      .filter(d => new Date(d.data) >= inicioSemana)
      .reduce((sum, d) => sum + d.valor, 0);

    const despesasMes = despesasAtivas
      .filter(d => new Date(d.data) >= inicioMes)
      .reduce((sum, d) => sum + d.valor, 0);

    // Lucros
    const lucroHoje = vendasHoje - despesasHoje;
    const lucroSemana = vendasSemana - despesasSemana;
    const lucroMes = vendasMes - despesasMes;

    // Vendas por canal
    const vendasPorCanal = canaisVenda.map(canal => {
      const vendasDoCanal = vendasAtivas.filter(v => v.canalVendaId === canal.id);
      const quantidade = vendasDoCanal.length;
      const valorBruto = vendasDoCanal.reduce((sum, v) => sum + v.subtotalProdutos + v.frete, 0);
      const taxas = vendasDoCanal.reduce((sum, v) => sum + v.taxaCanal, 0);
      const valorLiquido = valorBruto - taxas;

      return {
        canal,
        quantidade,
        valorBruto,
        valorLiquido,
        taxas
      };
    });

    return {
      vendasHoje,
      vendasSemana,
      vendasMes,
      despesasHoje,
      despesasSemana,
      despesasMes,
      lucroHoje,
      lucroSemana,
      lucroMes,
      totalVendas: vendasAtivas.length,
      totalCanceladas: vendasCanceladas.length,
      vendasPorCanal: vendasPorCanal.filter(v => v.quantidade > 0)
    };
  };

  const getMetricasMEI = () => {
    const anoCorrente = configuracaoMEI.anoCorrente;
    
    // Calcular faturamento do ano corrente baseado nas vendas
    const vendasAnoCorrente = vendas
      .filter(v => v.status === 'ativa' && new Date(v.dataVenda).getFullYear() === anoCorrente)
      .reduce((sum, v) => sum + v.valorTotal, 0);

    // Somar faturamento registrado manualmente
    const faturamentoRegistrado = faturamentoMensal
      .filter(f => f.ano === anoCorrente)
      .reduce((sum, f) => sum + f.faturamento, 0);

    const faturamentoAnoCorrente = vendasAnoCorrente + faturamentoRegistrado;
    const percentualLimite = (faturamentoAnoCorrente / configuracaoMEI.limiteMEI) * 100;
    
    let statusLimite: 'normal' | 'atencao' | 'critico' = 'normal';
    if (faturamentoAnoCorrente >= 60000) statusLimite = 'atencao';
    if (faturamentoAnoCorrente >= 71000) statusLimite = 'critico';

    const faturamentoPorMes = Array.from({ length: 12 }, (_, i) => {
      const mes = i + 1;
      const vendasMes = vendas
        .filter(v => {
          const dataVenda = new Date(v.dataVenda);
          return v.status === 'ativa' && 
                 dataVenda.getFullYear() === anoCorrente && 
                 dataVenda.getMonth() + 1 === mes;
        })
        .reduce((sum, v) => sum + v.valorTotal, 0);

      const registroMensal = faturamentoMensal.find(f => f.mes === mes && f.ano === anoCorrente);
      
      return {
        mes,
        ano: anoCorrente,
        faturamento: vendasMes + (registroMensal?.faturamento || 0),
        lucroPJDistribuido: registroMensal?.lucroPJDistribuido || 0,
        transferenciaPF: registroMensal?.transferenciaPF || 0
      };
    });

    return {
      faturamentoAnoCorrente,
      percentualLimite,
      statusLimite,
      faturamentoPorMes
    };
  };

  return (
    <AppContext.Provider value={{
      produtos,
      setProdutos,
      vendas,
      setVendas,
      adicionarVenda,
      cancelarVenda,
      canaisVenda,
      setCanaisVenda,
      despesasVendas,
      faturamentoMensal,
      setFaturamentoMensal,
      adicionarFaturamentoMensal,
      configuracaoMEI,
      setConfiguracaoMEI,
      adicionarLucroPJ,
      adicionarTransferenciaPF,
      configuracaoLoja,
      setConfiguracaoLoja,
      getMetricas,
      getMetricasMEI
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}