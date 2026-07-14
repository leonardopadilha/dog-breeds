(function bootstrapDogBreedsApp(global) {
  "use strict";

  const fieldLabels = {
    Breed: "Raca",
    "Country of Origin": "Pais de origem",
    "Fur Color": "Cor da pelagem",
    "Height (in)": "Altura (pol)",
    "Color of Eyes": "Cor dos olhos",
    "Longevity (yrs)": "Longevidade (anos)",
    "Character Traits": "Tracos de personalidade",
    "Common Health Problems": "Problemas de saude comuns"
  };

  const state = {
    headers: [],
    records: [],
    breedIndex: new Map(),
    aliases: {},
    catalogIndex: null
  };

  const elements = {
    select: document.getElementById("breedSelect"),
    statusMessage: document.getElementById("statusMessage"),
    details: document.getElementById("breedDetails"),
    image: document.getElementById("breedImage"),
    imageFallbackMessage: document.getElementById("imageFallbackMessage"),
    prevButton: document.getElementById("prevImageBtn"),
    nextButton: document.getElementById("nextImageBtn"),
    carouselCounter: document.getElementById("carouselCounter")
  };

  const carousel = global.DogBreedsCarousel.createCarousel({
    imageEl: elements.image,
    fallbackMessageEl: elements.imageFallbackMessage,
    prevButtonEl: elements.prevButton,
    nextButtonEl: elements.nextButton,
    counterEl: elements.carouselCounter
  });

  function updateStatus(message, kind) {
    elements.statusMessage.textContent = message;
    elements.statusMessage.dataset.state = kind ?? "info";
  }

  function renderPlaceholderDetails() {
    elements.details.innerHTML = `
      <div class="placeholder">
        <dt>Raca</dt>
        <dd>Selecione uma raca para visualizar os detalhes.</dd>
      </div>
    `;
  }

  function renderBreedDetails(record) {
    const rows = state.headers
      .map((header) => {
        const label = fieldLabels[header] ?? header;
        const value = record[header] || "-";
        return `<div class="row"><dt>${label}</dt><dd>${value}</dd></div>`;
      })
      .join("");

    elements.details.innerHTML = rows;
  }

  function populateSelect(records) {
    elements.select.innerHTML = '<option value="">Selecione uma raca...</option>';

    records.forEach((record) => {
      const key = global.DogBreedsCsv.canonicalBreedKey(record.Breed);
      const option = document.createElement("option");
      option.value = key;
      option.textContent = record.Breed;
      elements.select.appendChild(option);
    });
  }

  async function showBreedImages(breedName) {
    if (!state.catalogIndex) {
      carousel.setFallbackMessage("Nao foi possivel carregar a API de imagens.");
      carousel.setImages([], breedName);
      updateStatus("Falha ao carregar catalogo da Dog CEO.", "error");
      return;
    }

    const resolution = global.DogBreedsMapping.resolveBreed(
      breedName,
      state.catalogIndex,
      state.aliases
    );

    if (!resolution.mapping) {
      carousel.setFallbackMessage("Nao foi encontrado mapeamento desta raca para a Dog CEO.");
      carousel.setImages([], breedName);
      updateStatus("Raca sem mapeamento na API de imagens.", "warning");
      return;
    }

    const mappedName = resolution.mapping.dogCeoSubBreed
      ? `${resolution.mapping.dogCeoBreed}/${resolution.mapping.dogCeoSubBreed}`
      : resolution.mapping.dogCeoBreed;

    updateStatus(`Buscando imagens (${mappedName})...`, "info");
    carousel.setFallbackMessage("Carregando imagens...");
    carousel.setImages([], breedName);

    try {
      const images = await global.DogBreedsApi.fetchBreedImages(resolution.mapping, {
        limit: 20,
        timeoutMs: 12000
      });

      if (images.length === 0) {
        carousel.setFallbackMessage("Nao ha imagens disponiveis para esta raca.");
        carousel.setImages([], breedName);
        updateStatus("Nenhuma imagem encontrada para a raca selecionada.", "warning");
        return;
      }

      carousel.setImages(images, breedName);
      updateStatus(`Imagens carregadas com sucesso (${images.length}).`, "success");
    } catch (error) {
      console.error(error);
      carousel.setFallbackMessage("Falha ao consultar a Dog CEO. Tente novamente.");
      carousel.setImages([], breedName);
      updateStatus("Erro de comunicacao com a API de imagens.", "error");
    }
  }

  async function handleBreedChange() {
    const selectedKey = elements.select.value;
    if (!selectedKey) {
      renderPlaceholderDetails();
      carousel.setFallbackMessage("Selecione uma raca para carregar imagens.");
      carousel.setImages([], "");
      updateStatus("Selecione uma raca para ver os detalhes.", "info");
      return;
    }

    const selectedRecord = state.breedIndex.get(selectedKey);
    if (!selectedRecord) {
      renderPlaceholderDetails();
      updateStatus("A raca selecionada nao foi encontrada.", "error");
      return;
    }

    renderBreedDetails(selectedRecord);
    await showBreedImages(selectedRecord.Breed);
  }

  async function initializeApp() {
    updateStatus("Carregando dados de racas...", "info");
    elements.select.disabled = true;

    try {
      const csvText = await global.DogBreedsCsv.loadCsvText("./docs/dog_breeds.csv");
      const parsedCsv = global.DogBreedsCsv.parseCsv(csvText);
      const preparedData = global.DogBreedsCsv.prepareBreedData(parsedCsv);

      state.headers = preparedData.headers;
      state.records = preparedData.records;
      state.breedIndex = preparedData.index;

      populateSelect(state.records);

      state.aliases = await global.DogBreedsMapping.loadAliases("./data/breed_aliases.json");
      const catalog = await global.DogBreedsApi.initializeCatalog();
      state.catalogIndex = global.DogBreedsMapping.buildCatalogIndex(catalog);

      elements.select.disabled = false;
      updateStatus(
        `Dados carregados com sucesso (${state.records.length} racas unicas).`,
        "success"
      );
    } catch (error) {
      console.error(error);
      updateStatus(
        "Falha ao inicializar a aplicacao. Verifique se os arquivos estao acessiveis.",
        "error"
      );
      renderPlaceholderDetails();
      carousel.setFallbackMessage(
        "Nao foi possivel iniciar a galeria por problema no carregamento inicial."
      );
      carousel.setImages([], "");
    }
  }

  elements.select.addEventListener("change", () => {
    handleBreedChange();
  });

  document.addEventListener("DOMContentLoaded", initializeApp);
})(window);
