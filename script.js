document.addEventListener('DOMContentLoaded', () => {
    const swiperContainer = document.querySelector("swiper-container");
    const nextButton = document.querySelector(".nextButton");
    const prevButton = document.querySelector(".prevButton");
    const addTextButton = document.querySelector(".addText");
    const fontSizeInput = document.querySelector(".fontSizeInput");
    const fontColorInput = document.querySelector(".fontColorInput");
    const fontFamilyInput = document.querySelector(".fontFamilyInput");

    let activeContentElement = null;
    let swiper = swiperContainer ? swiperContainer.swiper : null;

    if (!swiper && swiperContainer) {
        setTimeout(() => { swiper = swiperContainer.swiper; }, 200);
    }

    nextButton.addEventListener('click', () => {
        if (swiper && swiper.slideNext) swiper.slideNext();
    });

    prevButton.addEventListener('click', () => {
        if (swiper && swiper.slidePrev) swiper.slidePrev();
    });

    function selectContent(element) {
        if (activeContentElement && activeContentElement !== element) {
            activeContentElement.classList.remove('selected');
        }
        if (element) {
            element.classList.add('selected');
            activeContentElement = element;
            syncInputs();
        } else {
            activeContentElement = null;
        }
    }

    function syncInputs() {
        if (!activeContentElement) return;
        const cs = getComputedStyle(activeContentElement);
        if (fontSizeInput) fontSizeInput.value = parseInt(cs.fontSize, 10) || 16;
        if (fontColorInput) fontColorInput.value = rgbToHex(cs.color || "rgb(0,0,0)");
        if (fontFamilyInput) fontFamilyInput.value = (cs.fontFamily || "sans-serif").replace(/['"]/g, "");
    }

    function attachContentListeners(contentEl) {
        contentEl.addEventListener("click", (e) => {
            e.stopPropagation();
            selectContent(contentEl);
        });

        const handle = contentEl.querySelector(".resize-handle");
        if (handle) handle.addEventListener("pointerdown", startResize);

        contentEl.addEventListener("pointerdown", startDrag);
    }

    document.querySelectorAll(".content").forEach(attachContentListeners);

    document.body.addEventListener("click", (e) => {
        const clickedInsideSwiper = !!(swiperContainer && swiperContainer.contains(e.target));
        const clickedInsideToolbar = !!(e.target && e.target.closest && e.target.closest('.editingOptions'));
        if (!clickedInsideSwiper && !clickedInsideToolbar) {
            selectContent(null);
        }
    });

    function startResize(e) {
        e.preventDefault();
        e.stopPropagation();

        const content = e.target.closest(".content");
        if (!content) return;
        selectContent(content);

        swiper = swiperContainer ? swiperContainer.swiper : swiper;
        if (swiper) swiper.allowTouchMove = false;

        const prevUserSelect = document.body.style.userSelect;
        document.body.style.userSelect = "none";

        const startY = e.clientY;
        const startSize = parseFloat(getComputedStyle(content).fontSize) || 16;

        function onMove(ev) {
            ev.preventDefault();
            const diff = ev.clientY - startY;
            const newSize = Math.max(8, Math.round(startSize + diff));
            content.style.fontSize = newSize + "px";
            if (fontSizeInput) fontSizeInput.value = newSize;
        }

        function stop() {
            if (swiper) swiper.allowTouchMove = true;
            document.body.style.userSelect = prevUserSelect;
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", stop);
        }

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", stop);
    }

    function startDrag(e) {
        const content = e.currentTarget;
        if (!content || activeContentElement !== content) return;
        if (e.target.classList.contains("resize-handle")) return;

        e.preventDefault();
        e.stopPropagation();

        swiper = swiperContainer ? swiperContainer.swiper : swiper;
        if (swiper) swiper.allowTouchMove = false;

        const prevUserSelect = document.body.style.userSelect;
        document.body.style.userSelect = "none";

        const startX = e.clientX;
        const startY = e.clientY;

        const initialLeft = parseFloat(content.style.left) || parseFloat(getComputedStyle(content).left) || 0;
        const initialTop = parseFloat(content.style.top) || parseFloat(getComputedStyle(content).top) || 0;

        function onMove(ev) {
            ev.preventDefault();
            const dx = ev.clientX - startX;
            const dy = ev.clientY - startY;
            content.style.left = (initialLeft + dx) + "px";
            content.style.top = (initialTop + dy) + "px";
        }

        function stop() {
            if (swiper) swiper.allowTouchMove = true;
            document.body.style.userSelect = prevUserSelect;
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", stop);
        }

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", stop);
    }

    addTextButton.addEventListener("click", () => {
        swiper = swiperContainer ? swiperContainer.swiper : swiper;
        if (!swiper || !swiper.slides) return;

        const currentSlide = swiper.slides[swiper.activeIndex];
        if (!currentSlide) return;

        const newText = document.createElement("div");
        newText.className = "content";
        newText.innerHTML = `New Text <div class="resize-handle"></div>`;
        newText.style.position = "absolute";
        newText.style.top = "150px";
        newText.style.left = "50px";
        newText.style.zIndex = "10";

        currentSlide.appendChild(newText);
        attachContentListeners(newText);
        selectContent(newText);
    });

    if (fontSizeInput) {
        fontSizeInput.addEventListener("input", () => {
            if (!activeContentElement) return;
            activeContentElement.style.fontSize = (fontSizeInput.value || 16) + "px";
        });
    }

    if (fontColorInput) {
        fontColorInput.addEventListener("input", () => {
            if (!activeContentElement) return;
            activeContentElement.style.color = fontColorInput.value || "#000";
        });
    }

    if (fontFamilyInput) {
        fontFamilyInput.addEventListener("change", () => {
            if (!activeContentElement) return;
            activeContentElement.style.fontFamily = fontFamilyInput.value || "sans-serif";
        });
    }

    function rgbToHex(rgb) {
        const nums = (rgb || "").match(/\d+/g);
        if (!nums || nums.length < 3) return "#000000";
        const r = parseInt(nums[0], 10);
        const g = parseInt(nums[1], 10);
        const b = parseInt(nums[2], 10);
        const toHex = (n) => {
            const h = n.toString(16);
            return h.length === 1 ? "0" + h : h;
        };
        return "#" + toHex(r) + toHex(g) + toHex(b);
    }
});
