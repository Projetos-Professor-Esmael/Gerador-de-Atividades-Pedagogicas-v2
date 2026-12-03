import {
  Search,
  Grid3x3,
  LayoutGrid,
  Link2,
  Layers,
  HelpCircle,
  Shuffle,
  KeyRound,
  Brush,
  BookOpen,
  Eye,
  type LucideIcon,
} from "lucide-react";

export interface Activity {
  to: string;
  label: string;
  short: string;
  desc: string;
  icon: LucideIcon;
}

export const ACTIVITIES: Activity[] = [
  { to: "/caca-palavras", label: "Caça-palavras", short: "Caça-palavras", desc: "Grade com palavras ocultas e gabarito.", icon: Search },
  { to: "/cruzadinha", label: "Cruzadinha", short: "Cruzadinha", desc: "Grade numerada com dicas e gabarito.", icon: Grid3x3 },
  { to: "/bingo", label: "Bingo", short: "Bingo", desc: "Cartelas A4 com sorteio opcional.", icon: LayoutGrid },
  { to: "/associacao", label: "Associação", short: "Associação", desc: "Relacione colunas de pares.", icon: Link2 },
  { to: "/memoria", label: "Memória", short: "Memória", desc: "Jogo de encontrar pares.", icon: Layers },
  { to: "/quiz", label: "Quiz", short: "Quiz", desc: "Perguntas e respostas em duas colunas.", icon: HelpCircle },
  { to: "/embaralhadas", label: "Palavras embaralhadas", short: "Embaralhadas", desc: "Reordene as letras das palavras.", icon: Shuffle },
  { to: "/criptograma", label: "Criptograma", short: "Criptograma", desc: "Substituição de letras por símbolos.", icon: KeyRound },
  { to: "/colorir", label: "Desenhos para colorir", short: "Colorir", desc: "Mandalas e figuras vetoriais.", icon: Brush },
  { to: "/estudo-de-caso", label: "Estudo de caso", short: "Estudo de caso", desc: "Situação-problema e resposta.", icon: BookOpen },
  { to: "/sete-erros", label: "Jogo dos 7 erros", short: "7 erros", desc: "Duas imagens, encontre as diferenças.", icon: Eye },
];
