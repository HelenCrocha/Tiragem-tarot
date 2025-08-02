async function gerarSinopseIA(tiragem) {
  const significados = tiragem.map(carta => `${carta.nome}: ${carta.significado}`).join("\n\n");
  const prompt = `Você é um oráculo místico. Crie uma sinopse (fazendo a leitura) breve que resuma os seguintes significados das cartas de tarô, use as palavras de forma que dê pra entender, pode ser um pouco direto as vezes, unificando a mensagem das 5 cartas:\n\n${significados}\n\nSinopse:`;

  try {
    const response = await puter.ai.chat(prompt, {
      model: "gpt-4.1-nano",
      max_tokens: 250,
      temperature: 0.7
    });
    return response.message?.content || "Não foi possível gerar a sinopse.";
  } catch (error) {
    return "Erro ao gerar sinopse.";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("drawBtn");
  const container = document.getElementById("cardContainer");
  const meanings = document.getElementById("meanings");
  const subtitle = document.getElementById("subTitle");

  const textosMisticos = [
    "As estrelas sussurram respostas escondidas...",
    "O seu futuro se revela através das cartas...",
    "Deixe o destino guiar suas escolhas...",
    "Cinco chaves para seu futuro estão prestes a ser reveladas...",
    "O Oráculo vê o que os olhos não enxergam..."
  ];

  let baralho = [];
  let carregandoSinopse = false;

  fetch('assets/data/baralho.json')
    .then(res => res.json())
    .then(data => {
      baralho = data;

      btn.addEventListener("click", async () => {
        if (carregandoSinopse) return; 
        carregandoSinopse = true;
        btn.disabled = true;
        btn.style.opacity = "0.6";
        btn.style.cursor = "not-allowed";

        container.innerHTML = "";
        meanings.innerHTML = "";
        meanings.style.display = "none";

        const randomText = textosMisticos[Math.floor(Math.random() * textosMisticos.length)];
        subtitle.textContent = randomText;

        const tiragem = [...baralho].sort(() => 0.5 - Math.random()).slice(0, 5);

        tiragem.forEach((carta, index) => {
          const cartaDiv = document.createElement("div");
          cartaDiv.classList.add("card");
          cartaDiv.style.animationDelay = `${index * 0.3}s`;
          cartaDiv.innerHTML = `<img src="${carta.imagem}" alt="${carta.nome}" title="${carta.nome}">`;
          container.appendChild(cartaDiv);
        });

        setTimeout(async () => {
          meanings.style.display = "block";
          meanings.innerHTML = "<h3>Interpretação Mística Detalhada:</h3>";
          tiragem.forEach((carta, i) => {
            meanings.innerHTML += `<p><strong>${i + 1}.</strong> <em>${carta.nome}</em> — ${carta.significado}</p>`;
          });

          const sinopseDiv = document.createElement("div");
          sinopseDiv.id = "sinopseDiv";
          sinopseDiv.innerHTML = `<hr><h3>✨ Sinopse das Cartas ✨</h3><p style="font-style: italic; color:#aaa; margin-top:1rem; transition:opacity 0.5s;">Carregando sinopse mística...</p>`;
          meanings.appendChild(sinopseDiv);

          let sinopseIA = await gerarSinopseIA(tiragem);

          setTimeout(() => {
            sinopseDiv.querySelector("p").style.opacity = "0";
            setTimeout(() => {
              if (!sinopseIA || sinopseIA.startsWith("Erro")) {
                sinopseDiv.innerHTML = `<hr><h3>✨ Sinopse das Cartas ✨</h3><p style="color:red;">${sinopseIA}</p>`;
              } else {
                sinopseDiv.innerHTML = `<hr><h3>✨ Sinopse das Cartas ✨</h3><p style="font-style: italic; color:#ddd; margin-top:1rem; transition:opacity 0.5s;">${sinopseIA}</p>`;
              }
              sinopseDiv.querySelector("p").style.opacity = "0";
              setTimeout(() => {
                sinopseDiv.querySelector("p").style.opacity = "1";
              }, 50);
            }, 500);
          }, 800);

          carregandoSinopse = false;
          btn.disabled = false;
          btn.style.opacity = "1";
          btn.style.cursor = "pointer";
        }, 2000);
      });
    });
});