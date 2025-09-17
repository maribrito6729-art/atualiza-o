import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useApp } from "@/contexts/AppContext";
import { 
  Settings, 
  Download, 
  Upload, 
  Trash2, 
  Eye, 
  EyeOff,
  Store,
  Key,
  Palette,
  HardDrive
} from "lucide-react";

export default function Configuracoes() {
  const { toast } = useToast();
  const { configuracaoLoja, setConfiguracaoLoja } = useApp();
  
  const [nomeLoja, setNomeLoja] = useState(configuracaoLoja.nomeLoja);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState(configuracaoLoja.logoUrl);
  const [tema, setTema] = useState(configuracaoLoja.tema);
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [senhaVisivel, setSenhaVisivel] = useState(false);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      toast({
        title: "Erro",
        description: "Por favor, selecione um arquivo de imagem PNG válido.",
        variant: "destructive",
      });
    }
  };

  const salvarConfiguracoes = () => {
    if (nomeLoja.trim() === "") {
      toast({
        title: "Erro",
        description: "Nome da loja é obrigatório.",
        variant: "destructive",
      });
      return;
    }

    setConfiguracaoLoja({
      nomeLoja: nomeLoja.trim(),
      logoUrl: logoPreview,
      tema: tema
    });

    toast({
      title: "Configurações salvas",
      description: "As configurações foram atualizadas com sucesso.",
    });
  };

  const alterarSenha = () => {
    if (!novaSenha || !confirmarSenha) {
      toast({
        title: "Erro",
        description: "Por favor, preencha todos os campos de senha.",
        variant: "destructive",
      });
      return;
    }

    if (novaSenha !== confirmarSenha) {
      toast({
        title: "Erro",
        description: "As senhas não coincidem.",
        variant: "destructive",
      });
      return;
    }

    if (novaSenha.length < 6) {
      toast({
        title: "Erro",
        description: "A senha deve ter pelo menos 6 caracteres.",
        variant: "destructive",
      });
      return;
    }

    // Aqui você implementaria a lógica real de alteração de senha
    setNovaSenha("");
    setConfirmarSenha("");
    toast({
      title: "Senha alterada",
      description: "Sua senha foi alterada com sucesso.",
    });
  };

  const exportarDados = () => {
    try {
      // Capturar todos os dados do contexto
      const dadosExportacao = {
        configuracaoLoja,
        produtos: JSON.parse(localStorage.getItem('produtos') || '[]'),
        vendas: JSON.parse(localStorage.getItem('vendas') || '[]'),
        canaisVenda: JSON.parse(localStorage.getItem('canaisVenda') || '[]'),
        despesasVendas: JSON.parse(localStorage.getItem('despesasVendas') || '[]'),
        faturamentoMensal: JSON.parse(localStorage.getItem('faturamentoMensal') || '[]'),
        configuracaoMEI: JSON.parse(localStorage.getItem('configuracaoMEI') || '{}'),
        dataExportacao: new Date().toISOString()
      };

      // Criar blob para download
      const dataStr = JSON.stringify(dadosExportacao, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      
      // Criar link para download
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `backup-acai-manager-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Dados exportados",
        description: "O arquivo de backup foi baixado com sucesso.",
      });
    } catch (error) {
      toast({
        title: "Erro na exportação",
        description: "Ocorreu um erro ao exportar os dados.",
        variant: "destructive",
      });
    }
  };

  const importarDados = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const dadosImportados = JSON.parse(e.target?.result as string);
          
          // Validar estrutura básica dos dados
          if (!dadosImportados.dataExportacao) {
            throw new Error('Arquivo de backup inválido');
          }

          // Restaurar dados no localStorage
          if (dadosImportados.produtos) localStorage.setItem('produtos', JSON.stringify(dadosImportados.produtos));
          if (dadosImportados.vendas) localStorage.setItem('vendas', JSON.stringify(dadosImportados.vendas));
          if (dadosImportados.canaisVenda) localStorage.setItem('canaisVenda', JSON.stringify(dadosImportados.canaisVenda));
          if (dadosImportados.despesasVendas) localStorage.setItem('despesasVendas', JSON.stringify(dadosImportados.despesasVendas));
          if (dadosImportados.faturamentoMensal) localStorage.setItem('faturamentoMensal', JSON.stringify(dadosImportados.faturamentoMensal));
          if (dadosImportados.configuracaoMEI) localStorage.setItem('configuracaoMEI', JSON.stringify(dadosImportados.configuracaoMEI));
          if (dadosImportados.configuracaoLoja) {
            localStorage.setItem('configuracaoLoja', JSON.stringify(dadosImportados.configuracaoLoja));
            setConfiguracaoLoja(dadosImportados.configuracaoLoja);
          }

          toast({
            title: "Dados importados",
            description: "Os dados foram restaurados com sucesso. Atualize a página para ver as mudanças.",
          });
        } catch (error) {
          toast({
            title: "Erro na importação",
            description: "Arquivo de backup inválido ou corrompido.",
            variant: "destructive",
          });
        }
      };
      reader.readAsText(file);
    };
    
    input.click();
  };

  const limparCache = () => {
    try {
      // Limpar localStorage
      localStorage.removeItem('produtos');
      localStorage.removeItem('vendas');
      localStorage.removeItem('canaisVenda');
      localStorage.removeItem('despesasVendas');
      localStorage.removeItem('faturamentoMensal');
      localStorage.removeItem('configuracaoMEI');
      localStorage.removeItem('configuracaoLoja');
      
      // Limpar sessionStorage também
      sessionStorage.clear();

      toast({
        title: "Cache limpo",
        description: "O cache do sistema foi limpo com sucesso. Atualize a página para ver as mudanças.",
      });
    } catch (error) {
      toast({
        title: "Erro ao limpar cache",
        description: "Ocorreu um erro ao limpar o cache do sistema.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
        <p className="text-muted-foreground">
          Gerencie as configurações da sua loja
        </p>
      </div>

      {/* Informações da Loja */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Store className="h-5 w-5" />
            Informações da Loja
          </CardTitle>
          <CardDescription>
            Configure o nome e logo da sua loja
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nome-loja">Nome da Loja</Label>
            <Input
              id="nome-loja"
              value={nomeLoja}
              onChange={(e) => setNomeLoja(e.target.value)}
              placeholder="Digite o nome da sua loja"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="logo">Logo da Loja (PNG)</Label>
            <div className="flex items-center gap-4">
              <Input
                id="logo"
                type="file"
                accept="image/png,image/jpg,image/jpeg"
                onChange={handleLogoChange}
                className="flex-1"
              />
              {logoPreview && (
                <img 
                  src={logoPreview} 
                  alt="Preview da logo" 
                  className="w-12 h-12 rounded-lg object-cover border"
                />
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Segurança */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Segurança
          </CardTitle>
          <CardDescription>
            Altere sua senha de acesso
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nova-senha">Nova Senha</Label>
            <div className="relative">
              <Input
                id="nova-senha"
                type={senhaVisivel ? "text" : "password"}
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                placeholder="Digite a nova senha"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7"
                onClick={() => setSenhaVisivel(!senhaVisivel)}
              >
                {senhaVisivel ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="confirmar-senha">Confirmar Nova Senha</Label>
            <Input
              id="confirmar-senha"
              type={senhaVisivel ? "text" : "password"}
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              placeholder="Confirme a nova senha"
            />
          </div>
          
          <Button onClick={alterarSenha} className="w-full">
            Alterar Senha
          </Button>
        </CardContent>
      </Card>

      {/* Aparência */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Aparência
          </CardTitle>
          <CardDescription>
            Personalize a aparência do painel
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tema">Tema do Painel</Label>
            <Select value={tema} onValueChange={(value: 'claro' | 'escuro' | 'cinza') => setTema(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tema" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="claro">Branco</SelectItem>
                <SelectItem value="cinza">Cinza</SelectItem>
                <SelectItem value="escuro">Preto</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Backup e Dados */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="h-5 w-5" />
            Backup e Dados
          </CardTitle>
          <CardDescription>
            Gerencie seus dados e configurações de backup
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button onClick={exportarDados} variant="outline" className="w-full">
              <Download className="mr-2 h-4 w-4" />
              Exportar Dados
            </Button>
            
            <Button onClick={importarDados} variant="outline" className="w-full">
              <Upload className="mr-2 h-4 w-4" />
              Importar Dados
            </Button>
            
            <Button onClick={limparCache} variant="outline" className="w-full">
              <Trash2 className="mr-2 h-4 w-4" />
              Limpar Cache
            </Button>
          </div>
          
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              <strong>Backup Automático:</strong> Seus dados são salvos automaticamente no navegador. 
              Use as opções acima para fazer backup manual ou transferir dados entre dispositivos.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Botão Salvar */}
      <div className="flex justify-end">
        <Button onClick={salvarConfiguracoes} className="px-8">
          <Settings className="mr-2 h-4 w-4" />
          Salvar Configurações
        </Button>
      </div>
    </div>
  );
}