const state = { publications: [], selectedTag: "todos" };

const cards = document.querySelector("#cards");
const searchInput = document.querySelector("#searchInput");
const typeFilter = document.querySelector("#typeFilter");
const tagFilters = document.querySelector("#tagFilters");

async function loadPublications(){
  const response = await fetch("data/publicacoes.json");
  state.publications = await response.json();
  setupFilters();
  updateStats();
  renderCards();
}

function setupFilters(){
  const types = [...new Set(state.publications.map(item => item.tipo))];
  types.forEach(type => {
    const option = document.createElement("option");
    option.value = type;
    option.textContent = type;
    typeFilter.appendChild(option);
  });

  const tags = ["todos", ...new Set(state.publications.flatMap(item => item.tema))];
  tagFilters.innerHTML = tags.map(tag => `<button class="tag ${tag === "todos" ? "active" : ""}" data-tag="${tag}">${tag}</button>`).join("");

  document.querySelectorAll(".tag").forEach(button => {
    button.addEventListener("click", () => {
      state.selectedTag = button.dataset.tag;
      document.querySelectorAll(".tag").forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");
      renderCards();
    });
  });
}

function updateStats(){
  document.querySelector("#totalPublicacoes").textContent = state.publications.length;
  document.querySelector("#totalLivros").textContent = state.publications.filter(item => item.tipo === "Livro").length;
  document.querySelector("#totalTemas").textContent = new Set(state.publications.flatMap(item => item.tema)).size;
}

function renderCards(){
  const term = searchInput.value.toLowerCase().trim();
  const selectedType = typeFilter.value;

  const filtered = state.publications.filter(item => {
    const searchable = `${item.titulo} ${item.autoria} ${item.ano} ${item.tipo} ${item.tema.join(" ")}`.toLowerCase();
    const matchesSearch = searchable.includes(term);
    const matchesType = selectedType === "todos" || item.tipo === selectedType;
    const matchesTag = state.selectedTag === "todos" || item.tema.includes(state.selectedTag);
    return matchesSearch && matchesType && matchesTag;
  });

  cards.innerHTML = filtered.map(item => `
    <article class="card">
      <div class="cover-wrap"><img src="${item.capa}" alt="Capa de ${item.titulo}"></div>
      <div class="card-body">
        <span class="type">${item.tipo} · ${item.ano}</span>
        <h3>${item.titulo}</h3>
        <p class="meta">${item.autoria}<br>${item.editora || ""}</p>
        <p class="summary">${item.resumo}</p>
        <div class="chip-list">${item.tema.map(tag => `<span class="chip">${tag}</span>`).join("")}</div>
        <div class="card-actions">
          <a class="read" href="${item.arquivo}" target="_blank" rel="noopener">Abrir</a>
          <a class="download" href="${item.arquivo}" download>Baixar PDF</a>
        </div>
      </div>
    </article>
  `).join("") || `<p>Nenhuma publicação encontrada.</p>`;
}

searchInput.addEventListener("input", renderCards);
typeFilter.addEventListener("change", renderCards);
loadPublications();
