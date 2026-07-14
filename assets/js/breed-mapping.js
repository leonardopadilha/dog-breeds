(function attachBreedMapping(global) {
  "use strict";

  const defaultAliases = {
    "french bulldog": { dogCeoBreed: "bulldog", dogCeoSubBreed: "french" },
    "english bulldog": { dogCeoBreed: "bulldog", dogCeoSubBreed: "english" },
    "boston terrier": { dogCeoBreed: "terrier", dogCeoSubBreed: "boston" },
    "scottish terrier": { dogCeoBreed: "terrier", dogCeoSubBreed: "scottish" },
    "west highland white terrier": { dogCeoBreed: "terrier", dogCeoSubBreed: "westhighland" },
    "irish terrier": { dogCeoBreed: "terrier", dogCeoSubBreed: "irish" },
    "welsh terrier": { dogCeoBreed: "terrier", dogCeoSubBreed: "welsh" },
    "american bulldog": { dogCeoBreed: "bulldog", dogCeoSubBreed: "american" },
    "australian shepherd": { dogCeoBreed: "australian", dogCeoSubBreed: "shepherd" },
    "old english sheepdog": { dogCeoBreed: "sheepdog", dogCeoSubBreed: "english" },
    "shetland sheepdog": { dogCeoBreed: "sheepdog", dogCeoSubBreed: "shetland" },
    "cardigan welsh corgi": { dogCeoBreed: "corgi", dogCeoSubBreed: "cardigan" },
    "welsh corgi": { dogCeoBreed: "corgi", dogCeoSubBreed: "pembroke" },
    "miniature poodle": { dogCeoBreed: "poodle", dogCeoSubBreed: "miniature" },
    "toy poodle": { dogCeoBreed: "poodle", dogCeoSubBreed: "toy" },
    "standard poodle": { dogCeoBreed: "poodle", dogCeoSubBreed: "standard" },
    "cocker spaniel": { dogCeoBreed: "spaniel", dogCeoSubBreed: "cocker" },
    "irish water spaniel": { dogCeoBreed: "spaniel", dogCeoSubBreed: "irish" },
    "welsh springer spaniel": { dogCeoBreed: "spaniel", dogCeoSubBreed: "welsh" },
    "english toy spaniel": { dogCeoBreed: "spaniel", dogCeoSubBreed: "blenheim" },
    "english springer spaniel": { dogCeoBreed: "springer", dogCeoSubBreed: "english" },
    "great pyrenees": { dogCeoBreed: "pyrenees" },
    "german shepherd": { dogCeoBreed: "germanshepherd" },
    "rhodesian ridgeback": { dogCeoBreed: "ridgeback", dogCeoSubBreed: "rhodesian" },
    "miniature shiba inu": { dogCeoBreed: "shiba" },
    "staffordshire bull terrier": { dogCeoBreed: "terrier", dogCeoSubBreed: "staffordshire" }
  };

  function normalizeLabel(value) {
    return String(value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function normalizeSlug(value) {
    return normalizeLabel(value).replace(/\s+/g, "");
  }

  async function loadAliases(aliasesPath) {
    try {
      const response = await fetch(aliasesPath, { cache: "no-store" });
      if (!response.ok) {
        throw new Error("Falha ao ler aliases externos.");
      }
      const externalAliases = await response.json();
      return { ...defaultAliases, ...externalAliases };
    } catch (error) {
      return { ...defaultAliases };
    }
  }

  function buildCatalogIndex(catalogMessage) {
    const directBreeds = new Set();
    const subBreedPairs = [];

    Object.entries(catalogMessage).forEach(([breed, subBreeds]) => {
      const breedSlug = normalizeSlug(breed);
      directBreeds.add(breedSlug);
      subBreeds.forEach((subBreed) => {
        subBreedPairs.push({
          dogCeoBreed: breedSlug,
          dogCeoSubBreed: normalizeSlug(subBreed),
          tokens: [normalizeLabel(subBreed), normalizeLabel(breed)]
        });
      });
    });

    return { directBreeds, subBreedPairs };
  }

  function isValidMapping(mapping, catalogIndex) {
    if (!mapping || !mapping.dogCeoBreed) {
      return false;
    }
    if (!catalogIndex.directBreeds.has(mapping.dogCeoBreed)) {
      return false;
    }
    if (!mapping.dogCeoSubBreed) {
      return true;
    }
    return catalogIndex.subBreedPairs.some(
      (pair) =>
        pair.dogCeoBreed === mapping.dogCeoBreed &&
        pair.dogCeoSubBreed === mapping.dogCeoSubBreed
    );
  }

  function tryAlias(name, aliases, catalogIndex) {
    const normalized = normalizeLabel(name);
    const aliasMatch = aliases[normalized];
    if (!aliasMatch) {
      return null;
    }
    const candidate = {
      dogCeoBreed: normalizeSlug(aliasMatch.dogCeoBreed),
      dogCeoSubBreed: aliasMatch.dogCeoSubBreed
        ? normalizeSlug(aliasMatch.dogCeoSubBreed)
        : undefined
    };
    if (isValidMapping(candidate, catalogIndex)) {
      return candidate;
    }
    return null;
  }

  function tryDirectMatch(name, catalogIndex) {
    const normalized = normalizeLabel(name);
    const compact = normalized.replace(/\s+/g, "");
    if (catalogIndex.directBreeds.has(compact)) {
      return { dogCeoBreed: compact };
    }

    const tokens = normalized.split(" ");
    for (let i = tokens.length - 1; i >= 0; i -= 1) {
      const token = tokens[i];
      if (catalogIndex.directBreeds.has(token)) {
        return { dogCeoBreed: token };
      }
    }
    return null;
  }

  function trySubBreedHeuristic(name, catalogIndex) {
    const normalized = normalizeLabel(name);
    const nameTokens = new Set(normalized.split(" "));

    const exactTokenMatch = catalogIndex.subBreedPairs.find((pair) =>
      pair.tokens.every((token) => nameTokens.has(token))
    );
    if (exactTokenMatch) {
      return {
        dogCeoBreed: exactTokenMatch.dogCeoBreed,
        dogCeoSubBreed: exactTokenMatch.dogCeoSubBreed
      };
    }

    const fuzzyPair = catalogIndex.subBreedPairs.find((pair) =>
      pair.tokens.every((token) => normalized.includes(token))
    );
    if (fuzzyPair) {
      return {
        dogCeoBreed: fuzzyPair.dogCeoBreed,
        dogCeoSubBreed: fuzzyPair.dogCeoSubBreed
      };
    }

    return null;
  }

  function resolveBreed(csvBreedName, catalogIndex, aliases) {
    if (!csvBreedName) {
      return { source: "unmapped" };
    }

    const aliasMatch = tryAlias(csvBreedName, aliases, catalogIndex);
    if (aliasMatch) {
      return { source: "alias", mapping: aliasMatch };
    }

    const directMatch = tryDirectMatch(csvBreedName, catalogIndex);
    if (directMatch && isValidMapping(directMatch, catalogIndex)) {
      return { source: "direct", mapping: directMatch };
    }

    const heuristicMatch = trySubBreedHeuristic(csvBreedName, catalogIndex);
    if (heuristicMatch && isValidMapping(heuristicMatch, catalogIndex)) {
      return { source: "heuristic", mapping: heuristicMatch };
    }

    return { source: "unmapped" };
  }

  global.DogBreedsMapping = {
    normalizeLabel,
    normalizeSlug,
    loadAliases,
    buildCatalogIndex,
    resolveBreed
  };
})(window);
