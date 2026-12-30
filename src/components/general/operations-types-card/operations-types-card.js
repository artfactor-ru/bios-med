let nextId = 0;

function markContentEnd(content) {
    let node = content.lastChild;
    while (node) {
        if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) break;
        if (node.nodeType === Node.ELEMENT_NODE) {
            if (node.textContent.trim()) {
                node.classList.add("card-details-last");
                node = node.lastChild;
                continue;
            }
            if (!node.matches("br, p, div, span, li, ul, ol") || node.querySelector("img, svg, video, iframe, input")) {
                break;
            }
            node.classList.add("card-details-empty");
        }
        node = node.previousSibling;
    }
}

export function mobileCardDetails(context = document) {
    const cards = context.querySelectorAll(`
        .operations-types-card__text,
        .rehabilitation-rhinoplasty .border-card__content,
        .technology__grid .information-card__text,
        .surgeons__footer-text,
        .surgeons-enlargemen__footer-text
    `);

    cards.forEach((content) => {
        if (content.dataset.init === "true" || !content.textContent.trim()) return;
        content.dataset.init = "true";
        markContentEnd(content);

        const controller = new AbortController();
        const button = document.createElement("button");
        button.type = "button";
        button.className = "card-details-toggle";
        const actions = content.closest(".operations-types-card")?.querySelector(".operations-types-card__buttons");
        const elements = [content];
        if (actions?.childElementCount) elements.push(actions);

        const panels = elements.map((element) => {
            const panel = document.createElement("div");
            panel.id = `card-details-${++nextId}`;
            panel.className = "card-details-panel";
            element.before(panel);
            panel.append(element);
            return panel;
        });
        button.setAttribute("aria-controls", panels.map((panel) => panel.id).join(" "));

        function setExpanded(expanded) {
            panels.forEach((panel) => panel.classList.toggle("is-expanded", expanded));
            button.setAttribute("aria-expanded", String(expanded));
            button.textContent = expanded ? "Свернуть" : "Подробнее";
        }

        setExpanded(false);
        panels[0].after(button);
        button.addEventListener("click", () => setExpanded(button.getAttribute("aria-expanded") !== "true"), {
            signal: controller.signal
        });

        content.addEventListener(
            "destroy",
            () => {
                controller.abort();
                button.remove();
                panels.forEach((panel) => panel.replaceWith(...panel.childNodes));
                content.querySelectorAll(".card-details-last, .card-details-empty").forEach((node) => {
                    node.classList.remove("card-details-last", "card-details-empty");
                });
                delete content.dataset.init;
            },
            { once: true }
        );
    });
}
