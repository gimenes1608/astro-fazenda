const dadosGestacao = {
  Bovinos: { dias: 280, duracao: "280 dias" },
  Equinos: { dias: 330, duracao: "330 dias" },
  Caprinos: { dias: 150, duracao: "150 dias" },
  Ovinos: { dias: 150, duracao: "150 dias" },
  Suínos: { dias: 114, duracao: "114 dias" },
  Cunicultura: { dias: 28, duracao: "28 dias" },
  Cães: { dias: 63, duracao: "63 dias" },
  Gatos: { dias: 65, duracao: "63 a 67 dias (estimativa de 65)" }
};

function calcularPrevisaoNascimento(categoria, estado, dataInicioEstado) {
  const gestacao = dadosGestacao[categoria];
  if (estado !== "Gestação" || !dataInicioEstado || !gestacao) {
    return "";
  }

  const [ano, mes, dia] = dataInicioEstado.split("-").map(Number);
  const previsao = new Date(ano, mes - 1, dia);
  previsao.setDate(previsao.getDate() + gestacao.dias);

  return `${previsao.getFullYear()}-${String(previsao.getMonth() + 1).padStart(2, "0")}-${String(previsao.getDate()).padStart(2, "0")}`;
}

const formularioTipoAnimal = document.querySelector("#form-tipo-animal");

if (formularioTipoAnimal) {
  const categoriaSelect = formularioTipoAnimal.elements.categoria;
  const campoNovaCategoria = document.querySelector("#campo-nova-categoria");
  const novaCategoriaInput = formularioTipoAnimal.elements.novaCategoria;

  categoriaSelect.addEventListener("change", () => {
    const criarCategoria = categoriaSelect.value === "Outra";
    campoNovaCategoria.hidden = !criarCategoria;
    novaCategoriaInput.required = criarCategoria;
    if (!criarCategoria) {
      novaCategoriaInput.value = "";
    }
  });

  formularioTipoAnimal.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const dados = new FormData(formularioTipoAnimal);
    const categoria = dados.get("categoria") === "Outra"
      ? String(dados.get("novaCategoria") || "").trim()
      : String(dados.get("categoria") || "").trim();
    const tipo = String(dados.get("tipo") || "").trim();

    if (!categoria || !tipo) {
      alert("Preencha a categoria e o tipo de animal.");
      return;
    }

    const tiposPersonalizados = JSON.parse(localStorage.getItem("tiposAnimaisPersonalizados") || "[]");
    const tiposBase = {
      Bovinos: ["Vacas de corte", "Vacas leiteiras"],
      Equinos: ["Éguas"],
      Caprinos: ["Cabras"],
      Ovinos: ["Ovelhas"],
      Suínos: ["Porcas"],
      Cunicultura: ["Coelhas"],
      Cães: ["Cadelas"],
      Gatos: ["Gatas"]
    };
    const tipoJaExiste = [...(tiposBase[categoria] || []), ...tiposPersonalizados
      .filter((item) => item.categoria.toLocaleLowerCase() === categoria.toLocaleLowerCase())
      .map((item) => item.tipo)]
      .some((nome) => nome.toLocaleLowerCase() === tipo.toLocaleLowerCase());

    if (tipoJaExiste) {
      alert("Esse tipo já está cadastrado nessa categoria.");
      return;
    }

    tiposPersonalizados.push({ id: Date.now(), categoria, tipo });
    localStorage.setItem("tiposAnimaisPersonalizados", JSON.stringify(tiposPersonalizados));
    window.location.href = "tipos-animais.html";
  });
}

const tiposAnimaisPersonalizados = JSON.parse(localStorage.getItem("tiposAnimaisPersonalizados") || "[]");
const selectsDeCategoria = document.querySelectorAll(
  '#form-animal select[name="categoria"], #form-neonato select[name="especie"], #form-animal-calendario select[name="categoria"]'
);

selectsDeCategoria.forEach((select) => {
  const categoriasDisponiveis = new Set(Array.from(select.options, (option) => option.value));
  tiposAnimaisPersonalizados.forEach((item) => {
    if (!categoriasDisponiveis.has(item.categoria)) {
      const option = document.createElement("option");
      option.value = item.categoria;
      option.textContent = item.categoria;
      select.append(option);
      categoriasDisponiveis.add(item.categoria);
    }
  });
});

const formulario = document.querySelector("#form-animal");

if (formulario) {
  const idAnimalEmEdicao = new URLSearchParams(window.location.search).get("editar");

  if (idAnimalEmEdicao) {
    const animais = JSON.parse(localStorage.getItem("animaisCadastrados") || "[]");
    const animal = animais.find((item) => String(item.id) === idAnimalEmEdicao);

    if (!animal) {
      alert("Animal não encontrado para edição.");
      window.location.href = "animais.html";
    } else {
      formulario.elements.namedItem("nome").value = animal.nome || "";
      formulario.elements.namedItem("categoria").value = animal.categoria || "";
      formulario.elements.namedItem("raca").value = animal.raca || "";
      formulario.elements.namedItem("estado").value = animal.estado || "";
      formulario.elements.namedItem("dataInicioEstado").value = animal.dataInicioEstado || "";
      formulario.elements.namedItem("dataInicioEstado").required = Boolean(animal.dataInicioEstado);
      formulario.elements.namedItem("nascimento").value = animal.nascimento || "";
      formulario.elements.namedItem("observacoes").value = animal.observacoes || "";
      formulario.querySelector('[type="submit"]').textContent = "Salvar alterações";
      document.querySelector(".cabecalho h1").textContent = "Editar animal";
      document.title = "Astro Fazenda - Editar animal";
    }
  }

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const dados = new FormData(formulario);
    const animal = {
      id: Date.now(),
      nome: dados.get("nome"),
      categoria: dados.get("categoria"),
      raca: String(dados.get("raca") || "").trim(),
      estado: dados.get("estado"),
      dataInicioEstado: dados.get("dataInicioEstado"),
      tempoGestacao: dadosGestacao[dados.get("categoria")]?.duracao || "",
      dataPrevisaoNascimento: calcularPrevisaoNascimento(
        dados.get("categoria"),
        dados.get("estado"),
        dados.get("dataInicioEstado")
      ),
      nascimento: dados.get("nascimento"),
      observacoes: dados.get("observacoes")
    };

    const animais = JSON.parse(localStorage.getItem("animaisCadastrados") || "[]");
    if (idAnimalEmEdicao) {
      const indiceAnimal = animais.findIndex((item) => String(item.id) === idAnimalEmEdicao);
      if (indiceAnimal === -1) {
        alert("Animal não encontrado para salvar as alterações.");
        return;
      }
      animais[indiceAnimal] = { ...animais[indiceAnimal], ...animal, id: animais[indiceAnimal].id };
    } else {
      animais.push(animal);
    }
    localStorage.setItem("animaisCadastrados", JSON.stringify(animais));

    window.location.href = "animais.html";
  });
}

const formularioNeonato = document.querySelector("#form-neonato");

if (formularioNeonato) {
  const idNeonatoEmEdicao = new URLSearchParams(window.location.search).get("editar");

  if (idNeonatoEmEdicao) {
    const neonatos = JSON.parse(localStorage.getItem("neonatosCadastrados") || "[]");
    const neonato = neonatos.find((item) => String(item.id) === idNeonatoEmEdicao);

    if (!neonato) {
      alert("Filhote não encontrado para edição.");
      window.location.href = "neonatos.html";
    } else {
      formularioNeonato.elements.namedItem("nome").value = neonato.nome || "";
      formularioNeonato.elements.namedItem("especie").value = neonato.especie || "";
      formularioNeonato.elements.namedItem("raca").value = neonato.raca || "";
      formularioNeonato.elements.namedItem("nascimento").value = neonato.nascimento || "";
      formularioNeonato.elements.namedItem("mae").value = neonato.mae || "";
      formularioNeonato.elements.namedItem("imagem").value = neonato.imagem || "";
      formularioNeonato.elements.namedItem("observacoes").value = neonato.observacoes || "";
      formularioNeonato.querySelector('[type="submit"]').textContent = "Salvar alterações";
      document.querySelector(".cabecalho h1").textContent = "Editar filhote";
      document.title = "Astro Fazenda - Editar filhote";
    }
  }

  formularioNeonato.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const dados = new FormData(formularioNeonato);
    const imagem = String(dados.get("imagem") || "").trim();

    if (imagem) {
      let urlImagem;
      try {
        urlImagem = new URL(imagem);
      } catch {
        alert("Digite um link de imagem válido.");
        return;
      }

      if (urlImagem.protocol !== "http:" && urlImagem.protocol !== "https:") {
        alert("O link da imagem precisa começar com http:// ou https://.");
        return;
      }
    }

    const neonato = {
      id: idNeonatoEmEdicao || Date.now(),
      nome: String(dados.get("nome")).trim(),
      especie: dados.get("especie"),
      raca: String(dados.get("raca") || "").trim(),
      nascimento: dados.get("nascimento"),
      mae: String(dados.get("mae") || "").trim(),
      imagem,
      observacoes: String(dados.get("observacoes") || "").trim()
    };

    const neonatos = JSON.parse(localStorage.getItem("neonatosCadastrados") || "[]");
    if (idNeonatoEmEdicao) {
      const indiceNeonato = neonatos.findIndex((item) => String(item.id) === idNeonatoEmEdicao);
      if (indiceNeonato === -1) {
        alert("Filhote não encontrado para salvar as alterações.");
        return;
      }
      neonatos[indiceNeonato] = { ...neonatos[indiceNeonato], ...neonato, id: neonatos[indiceNeonato].id };
    } else {
      neonatos.push(neonato);
    }
    localStorage.setItem("neonatosCadastrados", JSON.stringify(neonatos));
    window.location.href = "neonatos.html";
  });
}

const listaAnimais = document.querySelector("#lista-animais");

if (listaAnimais) {
  const animais = JSON.parse(localStorage.getItem("animaisCadastrados") || "[]");
  const contador = document.querySelector("#contador-animais");
  const emojis = {
    Bovinos: "🐄",
    Equinos: "🐎",
    Caprinos: "🐐",
    Ovinos: "🐑",
    Suínos: "🐖",
    Cunicultura: "🐇",
    Cães: "🐕",
    Gatos: "🐈"
  };

  contador.textContent = `${animais.length} ${animais.length === 1 ? "animal" : "animais"}`;

  if (animais.length === 0) {
    listaAnimais.innerHTML = `
      <div class="estado-vazio">
        <span>🐾</span>
        <h3>Nenhum animal cadastrado</h3>
        <p>Cadastre o primeiro animal para vê-lo aqui.</p>
        <a class="botao-principal" href="cadastro.html">Cadastrar animal</a>
      </div>
    `;
  } else {
    listaAnimais.innerHTML = animais.map((animal) => `
      <article class="animal-card">
        <div class="animal-card-topo">
          <span class="animal-emoji">${emojis[animal.categoria] || "🐾"}</span>
          <div class="animal-card-acoes">
            <a class="botao-editar" href="cadastro.html?editar=${encodeURIComponent(animal.id)}">Editar</a>
            <button class="remover-animal" type="button" data-id="${animal.id}" aria-label="Remover ${animal.nome}">×</button>
          </div>
        </div>
        <h3>${animal.nome}</h3>
        <p><strong>Categoria:</strong> ${animal.categoria}</p>
        ${animal.raca ? `<p><strong>Raça:</strong> ${animal.raca}</p>` : ""}
        <p><strong>Estado:</strong> ${animal.estado}</p>
        ${animal.dataInicioEstado ? `<p><strong>Início do estado:</strong> ${formatarData(animal.dataInicioEstado)}</p>` : ""}
        ${calcularPrevisaoNascimento(animal.categoria, animal.estado, animal.dataInicioEstado) ? `<p><strong>Nascimento provável:</strong> ${formatarData(calcularPrevisaoNascimento(animal.categoria, animal.estado, animal.dataInicioEstado))}</p>` : ""}
        ${animal.nascimento ? `<p><strong>Nascimento:</strong> ${formatarData(animal.nascimento)}</p>` : ""}
        ${animal.observacoes ? `<p class="observacao">${animal.observacoes}</p>` : ""}
      </article>
    `).join("");

    document.querySelectorAll(".remover-animal").forEach((botao) => {
      botao.addEventListener("click", () => {
        const novosAnimais = animais.filter((animal) => String(animal.id) !== botao.dataset.id);
        localStorage.setItem("animaisCadastrados", JSON.stringify(novosAnimais));
        window.location.reload();
      });
    });
  }
}

const listaNeonatos = document.querySelector("#lista-neonatos");

if (listaNeonatos) {
  const neonatos = JSON.parse(localStorage.getItem("neonatosCadastrados") || "[]");
  const contador = document.querySelector("#contador-neonatos");
  const emojis = {
    Bovinos: "🐄",
    Equinos: "🐎",
    Caprinos: "🐐",
    Ovinos: "🐑",
    Suínos: "🐖",
    Cunicultura: "🐇",
    Cães: "🐕",
    Gatos: "🐈"
  };

  contador.textContent = `${neonatos.length} ${neonatos.length === 1 ? "filhote" : "filhotes"}`;

  if (neonatos.length === 0) {
    const estadoVazio = document.createElement("div");
    estadoVazio.className = "estado-vazio";
    estadoVazio.innerHTML = "<span>🐣</span><h3>Nenhum filhote cadastrado</h3><p>Cadastre o primeiro neonato para vê-lo aqui.</p>";
    const linkCadastro = document.createElement("a");
    linkCadastro.className = "botao-principal";
    linkCadastro.href = "cadastro-neonato.html";
    linkCadastro.textContent = "Cadastrar filhote";
    estadoVazio.append(linkCadastro);
    listaNeonatos.append(estadoVazio);
  } else {
    neonatos.forEach((neonato) => {
      const card = document.createElement("article");
      card.className = "animal-card neonato-card";

      const topo = document.createElement("div");
      topo.className = "animal-card-topo";
      const foto = document.createElement("div");
      foto.className = "neonato-foto";

      let urlImagem = null;
      if (neonato.imagem) {
        try {
          const url = new URL(neonato.imagem);
          if (url.protocol === "http:" || url.protocol === "https:") {
            urlImagem = url.href;
          }
        } catch {
          urlImagem = null;
        }
      }

      if (urlImagem) {
        const imagem = document.createElement("img");
        imagem.src = urlImagem;
        imagem.alt = `Imagem de ${neonato.nome}`;
        imagem.addEventListener("error", () => {
          foto.textContent = emojis[neonato.especie] || "🐣";
        }, { once: true });
        foto.append(imagem);
      } else {
        foto.textContent = emojis[neonato.especie] || "🐣";
      }

      const botaoRemover = document.createElement("button");
      botaoRemover.className = "remover-animal";
      botaoRemover.type = "button";
      botaoRemover.textContent = "×";
      botaoRemover.setAttribute("aria-label", `Remover ${neonato.nome}`);
      const linkEditar = document.createElement("a");
      linkEditar.className = "botao-editar";
      linkEditar.href = `cadastro-neonato.html?editar=${encodeURIComponent(neonato.id)}`;
      linkEditar.textContent = "Editar";
      const acoes = document.createElement("div");
      acoes.className = "animal-card-acoes";
      acoes.append(linkEditar, botaoRemover);
      topo.append(foto, acoes);

      const nome = document.createElement("h3");
      nome.textContent = neonato.nome;
      const especie = document.createElement("p");
      especie.textContent = `Espécie: ${neonato.especie}`;
      const raca = document.createElement("p");
      raca.textContent = `Raça: ${neonato.raca || "Não informada"}`;
      const nascimento = document.createElement("p");
      nascimento.textContent = `Nascimento: ${formatarData(neonato.nascimento)}`;
      card.append(topo, nome, especie, raca, nascimento);

      if (neonato.mae) {
        const mae = document.createElement("p");
        mae.textContent = `Mãe: ${neonato.mae}`;
        card.append(mae);
      }
      if (neonato.observacoes) {
        const observacoes = document.createElement("p");
        observacoes.className = "observacao";
        observacoes.textContent = neonato.observacoes;
        card.append(observacoes);
      }

      botaoRemover.addEventListener("click", () => {
        const neonatosAtualizados = neonatos.filter((item) => item.id !== neonato.id);
        localStorage.setItem("neonatosCadastrados", JSON.stringify(neonatosAtualizados));
        window.location.reload();
      });

      listaNeonatos.append(card);
    });
  }
}

const listaTiposAnimais = document.querySelector("#lista-tipos-animais");

if (listaTiposAnimais) {
  const contadorTipos = document.querySelector("#contador-tipos");
  const emojis = {
    Bovinos: "🐄",
    Equinos: "🐎",
    Caprinos: "🐐",
    Ovinos: "🐑",
    Suínos: "🐖",
    Cunicultura: "🐇",
    Cães: "🐕",
    Gatos: "🐈"
  };

  tiposAnimaisPersonalizados.forEach((item) => {
    let cartao = Array.from(listaTiposAnimais.querySelectorAll(".tipo-animal-card"))
      .find((elemento) => elemento.dataset.categoria === item.categoria);

    if (!cartao) {
      cartao = document.createElement("article");
      cartao.className = "animal-card tipo-animal-card";
      cartao.dataset.categoria = item.categoria;

      const topo = document.createElement("div");
      topo.className = "animal-card-topo";
      const emoji = document.createElement("span");
      emoji.className = "animal-emoji";
      emoji.textContent = emojis[item.categoria] || "🐾";
      topo.append(emoji);

      const titulo = document.createElement("h3");
      titulo.textContent = item.categoria;
      const lista = document.createElement("ul");
      lista.className = "lista-tipos";
      cartao.append(topo, titulo, lista);
      listaTiposAnimais.append(cartao);
    }

    const lista = cartao.querySelector(".lista-tipos");
    const tipo = document.createElement("li");
    tipo.textContent = item.tipo;
    lista.append(tipo);
  });

  contadorTipos.textContent = `${9 + tiposAnimaisPersonalizados.length} tipos`;
}

const diasCalendario = document.querySelector("#dias-calendario");

if (diasCalendario) {
  const mesCalendario = document.querySelector("#mes-calendario");
  const mesAnterior = document.querySelector("#mes-anterior");
  const mesProximo = document.querySelector("#mes-proximo");
  const formularioCalendario = document.querySelector("#form-animal-calendario");
  const mensagemCadastro = document.querySelector("#mensagem-cadastro-calendario");
  const categoriaCalendario = formularioCalendario.elements.categoria;
  const tempoGestacao = formularioCalendario.elements.tempoGestacao;
  const emojis = {
    Bovinos: "🐄",
    Equinos: "🐎",
    Caprinos: "🐐",
    Ovinos: "🐑",
    Suínos: "🐖",
    Cunicultura: "🐇",
    Cães: "🐕",
    Gatos: "🐈"
  };
  const hoje = new Date();
  const mesExibido = new Date(hoje.getFullYear(), hoje.getMonth(), 1);

  function renderizarCalendario() {
    const ano = mesExibido.getFullYear();
    const mes = mesExibido.getMonth();
    const animais = JSON.parse(localStorage.getItem("animaisCadastrados") || "[]");
    const primeiroDia = new Date(ano, mes, 1).getDay();
    const quantidadeDias = new Date(ano, mes + 1, 0).getDate();
    const quantidadeSemanas = Math.ceil((primeiroDia + quantidadeDias) / 7);

    mesCalendario.textContent = new Intl.DateTimeFormat("pt-BR", {
      month: "long",
      year: "numeric"
    }).format(mesExibido);

    diasCalendario.replaceChildren();

    for (let semana = 0; semana < quantidadeSemanas; semana += 1) {
      const linha = document.createElement("tr");

      for (let diaSemana = 0; diaSemana < 7; diaSemana += 1) {
        const numeroDia = semana * 7 + diaSemana - primeiroDia + 1;
        const celula = document.createElement("td");

        if (numeroDia >= 1 && numeroDia <= quantidadeDias) {
          const numero = document.createElement("span");
          numero.className = "numero-dia";
          numero.textContent = numeroDia;
          celula.append(numero);

          const chaveData = `${ano}-${String(mes + 1).padStart(2, "0")}-${String(numeroDia).padStart(2, "0")}`;
          const eventosInicio = animais.filter((animal) => animal.dataInicioEstado === chaveData);
          const eventosNascimento = animais.filter((animal) => {
            const previsao = animal.dataPrevisaoNascimento
              || calcularPrevisaoNascimento(animal.categoria, animal.estado, animal.dataInicioEstado);
            return previsao === chaveData;
          });

          if (eventosInicio.length > 0 || eventosNascimento.length > 0) {
            celula.classList.add("dia-ciclo");
            eventosInicio.forEach((animal) => {
              adicionarEventoCalendario(
                celula,
                emojis[animal.categoria] || "🐾",
                `${animal.nome} · ${animal.estado}`,
                animal.estado === "Gestação" ? "evento-gestacao" : "evento-cio",
                `${animal.nome} — ${animal.estado}${animal.tempoGestacao ? ` — Gestação: ${animal.tempoGestacao}` : ""}`
              );
            });
            eventosNascimento.forEach((animal) => {
              adicionarEventoCalendario(
                celula,
                "🐣",
                `${animal.nome} · Nascimento provável`,
                "evento-nascimento",
                `${animal.nome} — nascimento provável${animal.tempoGestacao ? ` — Gestação: ${animal.tempoGestacao}` : ""}`
              );
            });
          }
        }

        linha.append(celula);
      }

      diasCalendario.append(linha);
    }

  }

  mesAnterior.addEventListener("click", () => {
    mesExibido.setMonth(mesExibido.getMonth() - 1);
    renderizarCalendario();
  });

  mesProximo.addEventListener("click", () => {
    mesExibido.setMonth(mesExibido.getMonth() + 1);
    renderizarCalendario();
  });

  categoriaCalendario.addEventListener("change", () => {
    tempoGestacao.value = dadosGestacao[categoriaCalendario.value]?.duracao || "";
  });

  formularioCalendario.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const dados = new FormData(formularioCalendario);
    const animal = {
      id: Date.now(),
      nome: String(dados.get("nome")).trim(),
      categoria: dados.get("categoria"),
      tempoGestacao: dados.get("tempoGestacao"),
      estado: dados.get("estado"),
      dataInicioEstado: dados.get("dataInicioEstado"),
      tempoGestacao: dadosGestacao[dados.get("categoria")]?.duracao || "",
      dataPrevisaoNascimento: calcularPrevisaoNascimento(
        dados.get("categoria"),
        dados.get("estado"),
        dados.get("dataInicioEstado")
      ),
      nascimento: dados.get("nascimento"),
      observacoes: String(dados.get("observacoes") || "").trim()
    };

    const animais = JSON.parse(localStorage.getItem("animaisCadastrados") || "[]");
    animais.push(animal);
    localStorage.setItem("animaisCadastrados", JSON.stringify(animais));

    const dataParaExibir = animal.dataPrevisaoNascimento || animal.dataInicioEstado;
    const [ano, mes] = dataParaExibir.split("-").map(Number);
    mesExibido.setFullYear(ano, mes - 1, 1);
    formularioCalendario.reset();
    mensagemCadastro.textContent = `${animal.nome} foi cadastrado e marcado no calendário.`;
    mensagemCadastro.hidden = false;
    renderizarCalendario();
  });

  renderizarCalendario();
}

function formatarData(data) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function adicionarEventoCalendario(celula, emojiTexto, descricao, classe, titulo) {
  const evento = document.createElement("div");
  evento.className = `evento-calendario ${classe}`;
  evento.title = titulo;

  const emoji = document.createElement("span");
  emoji.textContent = emojiTexto;
  const texto = document.createElement("span");
  texto.textContent = descricao;
  evento.append(emoji, texto);
  celula.append(evento);
}
