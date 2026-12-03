import { HashRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import WordSearch from "./pages/WordSearch";
import Crossword from "./pages/Crossword";
import Bingo from "./pages/Bingo";
import Matching from "./pages/Matching";
import Memory from "./pages/Memory";
import Quiz from "./pages/Quiz";
import Scrambled from "./pages/Scrambled";
import Cryptogram from "./pages/Cryptogram";
import Coloring from "./pages/Coloring";
import CaseStudy from "./pages/CaseStudy";
import SevenErrors from "./pages/SevenErrors";
import Suggestions from "./pages/Suggestions";
import Privacy from "./pages/Privacy";
import Copyright from "./pages/Copyright";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/caca-palavras" element={<WordSearch />} />
          <Route path="/cruzadinha" element={<Crossword />} />
          <Route path="/bingo" element={<Bingo />} />
          <Route path="/associacao" element={<Matching />} />
          <Route path="/memoria" element={<Memory />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/embaralhadas" element={<Scrambled />} />
          <Route path="/criptograma" element={<Cryptogram />} />
          <Route path="/colorir" element={<Coloring />} />
          <Route path="/estudo-de-caso" element={<CaseStudy />} />
          <Route path="/sete-erros" element={<SevenErrors />} />
          <Route path="/sugestoes" element={<Suggestions />} />
          <Route path="/privacidade" element={<Privacy />} />
          <Route path="/direitos" element={<Copyright />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
