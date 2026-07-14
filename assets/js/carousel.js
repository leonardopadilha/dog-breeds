(function attachCarousel(global) {
  "use strict";

  function createCarousel(elements) {
    const {
      imageEl,
      fallbackMessageEl,
      prevButtonEl,
      nextButtonEl,
      counterEl
    } = elements;

    const state = {
      images: [],
      currentIndex: 0,
      currentBreedName: ""
    };

    function setButtonsState() {
      const disabled = state.images.length <= 1;
      prevButtonEl.disabled = disabled;
      nextButtonEl.disabled = disabled;
    }

    function renderCounter() {
      if (state.images.length === 0) {
        counterEl.textContent = "0 / 0";
        return;
      }
      counterEl.textContent = `${state.currentIndex + 1} / ${state.images.length}`;
    }

    function renderImage() {
      if (state.images.length === 0) {
        imageEl.hidden = true;
        imageEl.removeAttribute("src");
        imageEl.alt = "";
        fallbackMessageEl.hidden = false;
        renderCounter();
        setButtonsState();
        return;
      }

      const src = state.images[state.currentIndex];
      imageEl.src = src;
      imageEl.alt = `Imagem da raca ${state.currentBreedName}`;
      imageEl.hidden = false;
      fallbackMessageEl.hidden = true;
      renderCounter();
      setButtonsState();
    }

    function nextImage() {
      if (state.images.length <= 1) {
        return;
      }
      state.currentIndex = (state.currentIndex + 1) % state.images.length;
      renderImage();
    }

    function previousImage() {
      if (state.images.length <= 1) {
        return;
      }
      state.currentIndex = (state.currentIndex - 1 + state.images.length) % state.images.length;
      renderImage();
    }

    function setImages(images, breedName) {
      state.images = Array.isArray(images) ? images : [];
      state.currentIndex = 0;
      state.currentBreedName = breedName ?? "";
      renderImage();
    }

    function setFallbackMessage(message) {
      fallbackMessageEl.textContent = message;
    }

    prevButtonEl.addEventListener("click", previousImage);
    nextButtonEl.addEventListener("click", nextImage);

    renderImage();

    return {
      setImages,
      setFallbackMessage
    };
  }

  global.DogBreedsCarousel = {
    createCarousel
  };
})(window);
