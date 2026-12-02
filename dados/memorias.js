/*
  e-ciano · o céu inteiro mora neste arquivo.

  Cada CONSTELAÇÃO tem:
    id        — sem espaço nem acento (vira o link: eciano.com.br/#id)
    nome      — aparece grande no topo
    sub       — a frase pequena embaixo do nome
    estrelas  — a lista de memórias
    ligacoes  — quais estrelas são ligadas por linha: [["a","b"], ["b","c"]]
    bloqueada — (opcional) true deixa a constelação trancada ("em breve").
                Pra destrancar, apague a linha.

  Cada ESTRELA tem:
    id        — sem espaço nem acento
    x, y      — posição dentro da constelação (de -300 a 300 na horizontal,
                de -210 a 210 na vertical; y negativo = mais pra cima)
    titulo    — o nome da memória
    data      — "2026-08-10", ou "2023-10" / "2023" se não lembrar o dia (null = sem data)
    acesa     — true = já vivemos · false = ainda vamos (fica apagadinha)
    texto     — um parágrafo, ou uma lista de parágrafos ["...", "..."]
    quem      — (opcional) quem apresentou, nas noites de slides
    fotos     — (opcional) [{ src: "fotos/arquivo.jpg", legenda: "..." }]
    links     — (opcional) [{ texto: "slides", url: "https://..." }]
    grande    — (opcional) true deixa a estrela maior

  Pra acender uma estrela: mude acesa pra true e coloque a data.
  Pra criar uma: copie uma estrela inteira, troque o id e a posição,
  e ligue ela a outra em "ligacoes".

  ⚠ Os textos abaixo são RASCUNHOS. Reescreva com as suas palavras —
  é isso que transforma o site em presente.
*/

window.CEU = {
  constelacoes: [
    {
      id: "estrela-guia",
      bloqueada: true,
      nome: "Estrela-guia",
      sub: "por onde tudo começa",
      altura: -20,
      estrelas: [
        {
          id: "pra-voce", x: 0, y: 0, grande: true, acesa: true,
          titulo: "Pra você, Ciano",
          data: "2026-12-02",
          texto: [
            "Eu penso no amor como dois barquinhos num céu escuro. As estrelas são os pontos que brilham e fazem a gente ir atrás delas. E, de tanto ir atrás, a gente vai desenhando as nossas próprias constelações: as coisas que a gente ama.",
            "O e-ciano é onde eu quero guardar essas constelações. Cada estrela é uma memória. As mais apagadinhas são as que a gente ainda vai acender junto.",
            "Esse céu não termina aqui. Cada noite nova vira estrela."
          ]
        }
      ],
      ligacoes: []
    },

    {
      id: "enemies-to-lovers",
      nome: "Enemies to Lovers",
      sub: "as pontas da ferradura se encontram",
      altura: 20,
      // as estrelas seguem a ferradura: da extrema esquerda, passando pelo centro, até a extrema direita
      estrelas: [
        {
          id: "festa-halloween", x: -82, y: 191, acesa: true, grande: true,
          titulo: "A sua festa de Halloween",
          data: "2023",
          texto: "Foi na sua festa de Halloween que eu te conheci."
        },
        {
          id: "el-matador", x: -230, y: 45, acesa: true,
          titulo: "El Matador",
          data: "2023",
          texto: [
            "Depois de uma festa, fomos pro El Matador: eu, você e Pilla.",
            "Você me contou da fanfic de South Park, e aquilo não saiu mais da minha cabeça. Eu te achei muito divertida naquela noite."
          ],
          fotos: [{ src: "fotos/el-matador.jpg" }]
        },
        {
          id: "ei-amgg", x: -192, y: -155, acesa: true,
          titulo: "Ei amgg",
          data: "2026-08-10",
          texto: "Quase meia-noite de uma segunda-feira, você puxou conversa pedindo desculpa pelo horário. Descobrimos que a gente morava do lado, e naquela madrugada mesmo você veio pra minha casa. Foi tudo muito rápido, inesperado e muito bom."
        },
        {
          id: "cafe-da-manha", x: 0, y: -245, acesa: true,
          titulo: "Bons cafés da manhã",
          data: "2026-08-19",
          texto: "“Eu faço bons cafés da manhã.” Fez mesmo."
        },
        {
          id: "o-baque", x: 192, y: -155, acesa: true,
          titulo: "O baque",
          data: "2026-08-19",
          texto: [
            "O dia em que você descobriu que eu tinha opiniões políticas muito diferentes das suas. A gente começou a falar de política e foi um baque. Pra você, quase uma traição.",
            "Eu tive que me explicar. E explicar. E explicar."
          ]
        },
        {
          id: "seis-horas", x: 230, y: 45, acesa: true,
          titulo: "Seis horas de política",
          data: "2026-08-20",
          texto: "No dia seguinte, a conversa virou madrugada. Cada um de um lado, os dois tentando entender o mundo pelo jeito do outro."
        },
        {
          id: "piscina", x: 82, y: 191, acesa: true,
          titulo: "Primeiro date de piscina",
          data: "2026-09-26",
          texto: "Você me levou pro seu clube. Você ama nadar, e eu amei te ver na água."
        }
      ],
      ligacoes: [["festa-halloween", "el-matador"], ["el-matador", "ei-amgg"], ["ei-amgg", "cafe-da-manha"], ["cafe-da-manha", "o-baque"], ["o-baque", "seis-horas"], ["seis-horas", "piscina"]]
    },

    {
      id: "pelas-lentes",
      nome: "Pelas Lentes",
      sub: "as fotos que a gente tirou (e as que faltam)",
      altura: 10,
      estrelas: [
        {
          id: "its-us", x: 0, y: 0, acesa: true, grande: true,
          titulo: "It's us omg",
          data: null,
          texto: "As fotos da câmera revelando a gente.",
          fotos: [{ src: "fotos/its-us.jpg" }]
        },
        {
          id: "karaoke", x: 0, y: -185, acesa: true,
          titulo: "Karaokê e tábua de frios",
          data: null,
          texto: "Salão de festas, joguinhos e karaokê.",
          fotos: []
        },
        {
          id: "halloween", x: 185, y: -60, acesa: true,
          titulo: "Halloween",
          data: null,
          texto: "Eu de Aladdin.",
          fotos: [{ src: "fotos/halloween.jpg" }]
        },
        {
          id: "piquenique", x: 115, y: 155, acesa: true,
          titulo: "Piquenique no Mangabeiras",
          data: null,
          fotos: []
        },
        {
          id: "adesivos", x: -115, y: 155, acesa: true,
          titulo: "Hora dos adesivos",
          data: null,
          fotos: [{ src: "fotos/adesivos.jpg" }]
        },
        {
          id: "mais-fotos", x: -185, y: -60, acesa: false,
          titulo: "Tirar mais fotos",
          data: null,
          texto: "“Agnt tem que tirar mais fotos.” Anotado."
        }
      ],
      ligacoes: [["karaoke", "halloween"], ["halloween", "piquenique"], ["piquenique", "adesivos"], ["adesivos", "mais-fotos"], ["mais-fotos", "karaoke"], ["its-us", "karaoke"]]
    },

    {
      id: "noites-de-slides",
      bloqueada: true,
      nome: "Noites de Slides",
      sub: "o mundo do jeito de cada um",
      altura: -30,
      estrelas: [
        {
          id: "a-ideia", x: -210, y: -150, acesa: true,
          titulo: "A ideia do e-ciano",
          data: "2026-11-24",
          texto: [
            "O e-ciano nasceu como “nosso site de noites de powerpoint”.",
            "Aqui cada noite de slides vira uma estrela: quem apresentou, o tema, o link dos slides e o que a gente levou pra casa."
          ]
        },
        {
          id: "seu-painel", x: 210, y: -150, acesa: true,
          titulo: "Te ver apresentando",
          data: "2026-11-07",
          texto: "Fui te ver falar no painel. Você fala de orçamento público com um brilho no olho que eu queria guardar num pote."
        },
        {
          id: "motores", x: 210, y: 60, acesa: false,
          titulo: "Motores 1 e 2 e capitalismo de plataforma",
          quem: "Victor",
          data: null,
          texto: "Próxima noite de slides. Depois que acontecer: o link dos slides, o que você achou e o que a gente discordou."
        },
        {
          id: "terror", x: -210, y: 60, acesa: false,
          titulo: "Terror e os medos modernos",
          quem: "Ciano",
          data: null,
          texto: "Por que o terror é o gênero que melhor representa a condição humana. Eu já tô com medo."
        },
        {
          id: "globonews", x: 0, y: 190, acesa: false,
          titulo: "Ver GloboNews e falar mal",
          data: null,
          texto: "Edição especial, sem slides. Só comentário."
        }
      ],
      ligacoes: [["a-ideia", "seu-painel"], ["seu-painel", "motores"], ["motores", "terror"], ["terror", "a-ideia"], ["terror", "globonews"], ["motores", "globonews"]]
    },

    {
      id: "odisseia",
      bloqueada: true,
      nome: "Odisseia",
      sub: "o que um mostra pro outro",
      altura: -10,
      estrelas: [
        {
          id: "epic", x: 10, y: -210, acesa: true, grande: true,
          titulo: "EPIC",
          data: null,
          texto: "Odisseu, Calipso e um barco tentando voltar pra casa. Fazia sentido esta constelação ter forma de barco."
        },
        {
          id: "agua-viva", x: -160, y: 10, acesa: true,
          titulo: "Água Viva",
          data: "2026-08-12",
          texto: "Você me mandou um trecho de Clarice."
        },
        {
          id: "hamilton", x: 170, y: 10, acesa: true,
          titulo: "Hamilton",
          data: null
        },
        {
          id: "hannibal", x: -250, y: 60, acesa: false,
          titulo: "Hannibal",
          data: null,
          texto: "A obra da sua vida. Pra ver junto (com meu poder de veto guardado)."
        },
        {
          id: "nimona", x: -160, y: 140, acesa: false,
          titulo: "Nimona + Helluva Boss",
          data: null,
          texto: "A noite de filme que você montou."
        },
        {
          id: "fleabag", x: 160, y: 140, acesa: false,
          titulo: "Fleabag",
          data: null
        },
        {
          id: "good-place", x: 250, y: 60, acesa: false,
          titulo: "The Good Place",
          data: null
        }
      ],
      ligacoes: [["epic", "agua-viva"], ["agua-viva", "hamilton"], ["hamilton", "epic"], ["hannibal", "nimona"], ["nimona", "fleabag"], ["fleabag", "good-place"], ["good-place", "hannibal"]]
    },

    {
      id: "viciano",
      bloqueada: true,
      nome: "Viciano",
      sub: "o nosso dicionário",
      altura: 30,
      estrelas: [
        {
          id: "eu-marciano", x: -280, y: 0, acesa: true, grande: true,
          titulo: "Eu 🩵 marciano",
          data: "2026-11-13"
        },
        {
          id: "beijinhos", x: -170, y: -80, acesa: true,
          titulo: "Beijinhos como moeda",
          data: null,
          texto: "Doze beijinhos e três abraços valem vinte. Se perder a conta, recomeça."
        },
        {
          id: "schrodinger", x: -60, y: 0, acesa: true,
          titulo: "Namorado de Schrödinger",
          data: "2026-11-05"
        },
        {
          id: "charles-gepeto", x: 50, y: 80, acesa: true,
          titulo: "Charles Gepeto",
          data: null
        },
        {
          id: "pereca", x: 160, y: 0, acesa: true,
          titulo: "Pereça",
          data: null,
          texto: "Sucumba."
        },
        {
          id: "viciano", x: 270, y: -80, acesa: true,
          titulo: "Viciano",
          data: "2026-12-01"
        }
      ],
      ligacoes: [["eu-marciano", "beijinhos"], ["beijinhos", "schrodinger"], ["schrodinger", "charles-gepeto"], ["charles-gepeto", "pereca"], ["pereca", "viciano"]]
    },

    {
      id: "hestia",
      bloqueada: true,
      nome: "Héstia",
      sub: "a deusa do fogo do lar",
      altura: 0,
      estrelas: [
        {
          id: "pintar-o-teto", x: 0, y: -185, acesa: false, grande: true,
          titulo: "Pintar o teto de estrelas",
          data: null,
          texto: "A tinta que brilha no escuro já chegou. Falta o teto."
        },
        {
          id: "cachoeira", x: -215, y: -30, acesa: false,
          titulo: "Cachoeira",
          data: null
        },
        {
          id: "fantasia", x: 215, y: -30, acesa: false,
          titulo: "Festa à fantasia",
          data: null,
          texto: "Vampira e Aladdin."
        },
        {
          id: "academia", x: -215, y: 165, acesa: false,
          titulo: "Academia uma vez por semana",
          data: null
        },
        {
          id: "jazz", x: 215, y: 165, acesa: false,
          titulo: "Uma noite de jazz",
          data: null
        },
        {
          id: "morar-junto", x: 0, y: 90, acesa: false,
          titulo: "Morar junto",
          data: null,
          texto: "Você disse “em três anos”. Tô contando."
        }
      ],
      ligacoes: [["pintar-o-teto", "cachoeira"], ["pintar-o-teto", "fantasia"], ["cachoeira", "academia"], ["fantasia", "jazz"], ["academia", "jazz"]]
    }
  ]
};
