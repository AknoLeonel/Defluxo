# DEFLUXO® desentupimentos: site

Landing de urgência com identidade "água". Tudo leva a **ligar agora** (919 413 536, piquete 24h) ou a **enviar foto por WhatsApp**.
HTML, CSS e JavaScript puros, sem build. A pasta `site/` sobe direta no Vercel.

## Estrutura

```
index.html      página única (hero, confiança, "O que se passa?", serviços, ShortLiner, roturas,
                para quem, como trabalhamos + equipa, zona, avaliações, FAQ, contacto)
css/style.css   estilos; cores em :root (--navy, --blue #0a6fc2, --aqua #4cc3ff...)
js/main.js      motion e interações (ver abaixo)
img/            fotos do cliente
favicon.svg     gota da marca (círculo azul + gota branca)
robots.txt  sitemap.xml  vercel.json
```

Os ficheiros CSS/JS são chamados com `?v=N` no `index.html`. Depois de mudar o CSS ou o JS, suba o número para limpar a cache dos visitantes.

## Motion (momentos-assinatura)

1. **Hero:** uma gota cai, bate e transforma-se na gota do logótipo, com anéis de ondulação; o título sobe linha a linha por uma máscara "líquida".
2. **Água viva:** 3 faixas de onda SVG em loop (hero e divisórias) + brilho de cáusticas no fundo escuro.
3. **Salpicos:** `<canvas>` leve com coroa de salpico e gotas ao tocar num botão de ligar/WhatsApp e quando cada secção aparece (máx. 180 partículas, pára quando não há nada a animar ou o separador está oculto).
4. **Linha de água:** um tubo fino corre pela margem esquerda; a água avança com o scroll e chega ao botão "Ligar" do contacto ("A água corre até si").
5. **ShortLiner:** a manta "insufla" ao longo dos 4 passos com o scroll (horizontal no computador, vertical no telemóvel).
6. **Roturas:** sonar a pulsar sobre o equipamento de deteção.
7. Contadores (4,9 · 373), brilho de água nos cartões, botões magnéticos (rato) e com toque.

Só anima `transform`, `opacity`, `stroke-dashoffset` e canvas. Com `prefers-reduced-motion` fica tudo parado e visível; sem JavaScript o conteúdo também aparece todo.

**Demonstração:** se o computador onde vai mostrar o site tiver "reduzir movimento" ligado (Windows: Definições → Acessibilidade → Efeitos visuais → Efeitos de animação), abra `index.html?motion=1` para forçar o motion.

### Slot `.splash-art` (brushes de água reais)

Há dois espaços vazios prontos para PNG transparentes de água (os "brushes" que o cliente gosta): `.splash-art--hero` (hero, à direita) e `.splash-art--liner` (secção ShortLiner). Para os ativar:

1. Exportar o brush em PNG (ou WebP) com fundo transparente, ~1000 px, < 120 KB, para `img/splash-hero.png`.
2. No `css/style.css`, acrescentar:
   ```css
   .splash-art--hero  { --splash-src: url("../img/splash-hero.png"); }
   .splash-art--liner { --splash-src: url("../img/splash-liner.png"); }
   ```
   A opacidade e o `mix-blend-mode: screen` já estão definidos em `.splash-art` (ajustar `opacity` se for preciso).

## Fotos (`img/`)

| Ficheiro | Tamanho atual | Onde |
|---|---|---|
| `carrinha-garagem.jpg` | 1290×505 | Hero (carrega primeiro) e imagem de partilha provisória |
| `carrinha-24h.jpg` | 560×283 | Só no JSON-LD (imagem extra) |
| `tecnico.jpg` | 275×314 | "Fale com quem resolve" |
| `roturas.jpg` | 268×745 | Pesquisa de roturas (com sonar) |
| `shortliner.jpg` | 285×385 | Secção ShortLiner |
| `passo-1..4.jpg` | ~175×96 | Os 4 passos do ShortLiner |

As fotos vieram das publicações do Facebook e são pequenas. **Pedir ao cliente os originais em alta resolução** (sobretudo hero ≥ 2000 px, técnico, roturas e passos ShortLiner) e o **logótipo vetorial** (SVG/PDF/AI). O logótipo do site é uma recriação em SVG (círculo + gota + "DEFLUXO®" + "desentupimentos").

Falta criar `img/og.jpg` (1200×630: logótipo + "Desentupimentos 24h no Seixal" + 4,9 ★) e trocar `og:image`/`twitter:image` no `<head>`.

## Trocar textos e contactos

- Textos no `index.html`, por secção (`<!-- ===== Nome ===== -->`).
- FAQ: se mudar uma resposta, mude também o bloco `FAQPage` (JSON-LD) no `<head>`.
- Telemóvel/WhatsApp: procurar `919413536` (tel:, wa.me e JSON-LD). Fixo: `211995504`.
- Mensagens do WhatsApp: estão codificadas nos `href` (wa.me/...?text=) e, no seletor "O que se passa?", nos atributos `data-problem` dos botões (o `main.js` monta a mensagem "Olá Defluxo! Tenho …").
- Horário: contacto, rodapé, JSON-LD (`openingHoursSpecification`) e `js/main.js` (indicador "Escritório aberto/fechado"; o piquete aparece sempre como disponível).

## Publicar no Vercel

1. Dentro de `site/`: `npx vercel` e depois `npx vercel --prod` (ou importar o repositório em vercel.com, *Root Directory* = `site`, preset **Other**, sem build).
2. **Settings → Domains:** ligar `www.defluxo.com` (o domínio hoje não resolve). Canonical, Open Graph, JSON-LD, `robots.txt` e `sitemap.xml` já usam `https://www.defluxo.com/`.
3. Na ficha Google: corrigir o botão "Website" e acrescentar o piquete 24h / telemóvel.

## TODO: confirmar com o cliente

1. **Piquete 24h:** confirmar a redação "Piquete 24h para urgências" (hero, faixa, FAQ, contacto, JSON-LD `contactPoint` 24/7). Base: carrinhas com "24h" e "Piquete de saneamento" e o post do mau tempo.
2. **WhatsApp no 919 413 536** (todos os `wa.me` usam este número).
3. **Facebook e Instagram:** URLs exatos (página "DEFLUXO Desentupimentos, Lda", ~2 mil seguidores). Acrescentar no rodapé e em `sameAs` no JSON-LD.
4. **Link direto para as avaliações Google** (hoje é uma pesquisa no Google Maps; trocar em Avaliações e Rodapé).
5. **Fatura com NIF** (faixa de confiança + FAQ).
6. **Zona servida:** Seixal (Corroios, Amora, Seixal, Arrentela, Paio Pires, Fernão Ferro), Almada (Cova da Piedade, Laranjeiro, Feijó, Charneca e Costa da Caparica), Barreiro (Lavradio, Santo André, Alto do Seixalinho).
7. **Âmbito de alguns serviços:** limpeza de fossas (no seletor, dentro de "Limpezas técnicas"), limpeza de terrenos e impermeabilização (textos genéricos).
8. **Morada completa e código postal** (acrescentar `streetAddress`/`postalCode` ao JSON-LD) e **NIF**.
9. **Denominação social:** usado "DEFLUXO Desentupimentos, Lda" (Empresite indica Unipessoal Lda).
10. **Fotos em alta resolução, logótipo vetorial e `og.jpg`** (ver acima); opcional: PNG transparentes de brushes de água para `.splash-art`.
11. **Feriados:** o indicador do escritório só conhece o horário semanal.
12. `priceRange` está "Sob orçamento" (sem preços no briefing).

## Checagem feita (18/12/2026)

- 375×812, 768×1024 e 1280×800: sem scroll lateral (`scrollWidth` = largura útil), sem erros na consola.
- `node --check js/main.js` OK; os 2 blocos JSON-LD (`Plumber`, `FAQPage`) passam no `JSON.parse`.
- Links: `tel:+351919413536`, `tel:+351211995504`, `mailto:geral@defluxo.com`, 6 links `wa.me/351919413536` com mensagem pré-preenchida.
- Com "reduzir movimento": 0 elementos escondidos; motion testado com `?motion=1`.
