(function attachCsvParser(global) {
  "use strict";

  function normalizeText(value) {
    return String(value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function canonicalBreedKey(breedName) {
    return normalizeText(breedName).replace(/\s+/g, " ");
  }

  function parseCsvRows(csvText) {
    const rows = [];
    let currentField = "";
    let currentRow = [];
    let insideQuotes = false;

    for (let i = 0; i < csvText.length; i += 1) {
      const char = csvText[i];
      const nextChar = csvText[i + 1];

      if (char === '"') {
        if (insideQuotes && nextChar === '"') {
          currentField += '"';
          i += 1;
        } else {
          insideQuotes = !insideQuotes;
        }
        continue;
      }

      if (char === "," && !insideQuotes) {
        currentRow.push(currentField);
        currentField = "";
        continue;
      }

      if ((char === "\n" || char === "\r") && !insideQuotes) {
        if (char === "\r" && nextChar === "\n") {
          i += 1;
        }
        currentRow.push(currentField);
        currentField = "";
        if (currentRow.some((value) => value.trim() !== "")) {
          rows.push(currentRow);
        }
        currentRow = [];
        continue;
      }

      currentField += char;
    }

    if (currentField.length > 0 || currentRow.length > 0) {
      currentRow.push(currentField);
      if (currentRow.some((value) => value.trim() !== "")) {
        rows.push(currentRow);
      }
    }

    return rows;
  }

  function parseCsv(csvText) {
    const matrix = parseCsvRows(csvText);
    if (matrix.length < 2) {
      throw new Error("O CSV nao possui linhas suficientes para processamento.");
    }

    const headers = matrix[0].map((header) => header.trim());
    const rows = matrix.slice(1).map((rawRow) => {
      const record = {};
      headers.forEach((header, idx) => {
        record[header] = (rawRow[idx] ?? "").trim();
      });
      return record;
    });

    return { headers, rows };
  }

  function loadCsvTextWithXhr(csvPath) {
    return new Promise((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.open("GET", csvPath, true);
      request.onreadystatechange = function onReadyStateChange() {
        if (request.readyState !== 4) {
          return;
        }

        const isLocalFile = request.status === 0 && request.responseText;
        if (request.status === 200 || isLocalFile) {
          resolve(request.responseText);
          return;
        }

        reject(new Error(`Falha ao carregar CSV por XHR (${request.status}).`));
      };
      request.onerror = function onError() {
        reject(new Error("Falha de rede ao carregar CSV por XHR."));
      };
      request.send();
    });
  }

  function prepareBreedData(parsedCsv) {
    const { headers, rows } = parsedCsv;
    const index = new Map();
    const records = [];
    const duplicates = [];

    rows.forEach((row, indexInCsv) => {
      const breedName = row.Breed;
      if (!breedName) {
        return;
      }

      const normalizedRow = {};
      headers.forEach((header) => {
        normalizedRow[header] = (row[header] ?? "").trim();
      });

      const breedKey = canonicalBreedKey(breedName);
      if (!index.has(breedKey)) {
        index.set(breedKey, normalizedRow);
        records.push(normalizedRow);
        return;
      }

      const existing = index.get(breedKey);
      if (JSON.stringify(existing) !== JSON.stringify(normalizedRow)) {
        duplicates.push({
          breed: breedName,
          csvLine: indexInCsv + 2,
          kept: existing,
          discarded: normalizedRow
        });
      }
    });

    records.sort((a, b) => a.Breed.localeCompare(b.Breed, "pt-BR"));
    return { headers, records, index, duplicates };
  }

  async function loadCsvText(csvPath) {
    try {
      const response = await fetch(csvPath, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Falha ao carregar CSV (${response.status}).`);
      }
      return await response.text();
    } catch (fetchError) {
      try {
        return await loadCsvTextWithXhr(csvPath);
      } catch (xhrError) {
        throw new Error(
          "Nao foi possivel ler o arquivo CSV local. Abra em um navegador com suporte a leitura local ou use um servidor estatico."
        );
      }
    }
  }

  global.DogBreedsCsv = {
    normalizeText,
    canonicalBreedKey,
    parseCsv,
    prepareBreedData,
    loadCsvText
  };
})(window);
