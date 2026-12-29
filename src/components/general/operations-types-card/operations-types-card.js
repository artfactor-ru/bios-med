let nextId = 0;

export function mobileCardDetails(context = document) {
    const cards = context.querySelectorAll(
        ".operations-types-card__text, .rehabilitation-rhinoplasty .border-card__content"
    );

    cards.forEach((content) => {
        if (content.dataset.init === "true" || !content.textContent.trim()) return;
        content.dataset.init = "true";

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
                delete content.dataset.init;
            },
            { once: true }
        );
    });
}
