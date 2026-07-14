(function attachDogApi(global) {
  "use strict";

  const BASE_URL = "https://dog.ceo/api";
  let catalogCache = null;

  async function fetchJsonWithTimeout(url, timeoutMs) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) {
        throw new Error(`Resposta HTTP invalida (${response.status}).`);
      }
      return await response.json();
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async function initializeCatalog() {
    if (catalogCache) {
      return catalogCache;
    }

    const payload = await fetchJsonWithTimeout(`${BASE_URL}/breeds/list/all`, 10000);
    if (payload.status !== "success" || !payload.message) {
      throw new Error("Falha ao carregar o catalogo de racas da Dog CEO.");
    }

    catalogCache = payload.message;
    return catalogCache;
  }

  function getCatalog() {
    if (!catalogCache) {
      throw new Error("Catalogo ainda nao foi inicializado.");
    }
    return catalogCache;
  }

  async function fetchBreedImages(mapping, options) {
    if (!mapping || !mapping.dogCeoBreed) {
      return [];
    }

    const limit = Number.isFinite(options?.limit) ? options.limit : 20;
    const timeoutMs = Number.isFinite(options?.timeoutMs) ? options.timeoutMs : 10000;

    const { dogCeoBreed, dogCeoSubBreed } = mapping;
    const endpoint = dogCeoSubBreed
      ? `${BASE_URL}/breed/${dogCeoBreed}/${dogCeoSubBreed}/images`
      : `${BASE_URL}/breed/${dogCeoBreed}/images`;

    const payload = await fetchJsonWithTimeout(endpoint, timeoutMs);
    if (payload.status !== "success" || !Array.isArray(payload.message)) {
      return [];
    }

    const unique = Array.from(new Set(payload.message.filter(Boolean)));
    return unique.slice(0, Math.max(1, limit));
  }

  global.DogBreedsApi = {
    initializeCatalog,
    getCatalog,
    fetchBreedImages
  };
})(window);
