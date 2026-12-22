let items = [];

const TAG_ORDER = ["test", "urgent", "today", "tomorrow", "school", "work", "personal", "task"];
const itemsDIv = document.getElementById("items");
const input = document.getElementById("itemInput");
const tagSelect = document.getElementById("tagSelect");
const storageKey = "items";

function getTagRank(rawItem) {
    const text = typeof rawItem === "string" ? rawItem : (rawItem?.text ?? "");
    const match = text.match(/#(\w+)/);
    if (!match) return TAG_ORDER.length;
    const idx = TAG_ORDER.indexOf(match[1].toLowerCase());
    return idx === -1 ? TAG_ORDER.length : idx;
}

function loadItems() {
    try {
        const oldItems = localStorage.getItem(storageKey);
        const parsed = oldItems ? JSON.parse(oldItems) : [];

        items = Array.isArray(parsed)
            ? parsed.filter(item => typeof item === "string")
            : [];
    } catch {
        items = [];
    }

    renderItems();
}

function saveItems() {
    const stringItems = JSON.stringify(items);
    localStorage.setItem(storageKey, stringItems);
}

function renderItems() {
    itemsDIv.innerHTML = "";

    const sorted = items
        .map((item, idx) => ({ item, idx: Number(idx) }))
        .sort((a, b) => getTagRank(a.item) - getTagRank(b.item));

    for (const { item, idx } of sorted) {
        const container = document.createElement("div");
        container.className = "container";
        container.style.marginBottom = "20px";

        const text = document.createElement("p");
        text.style.display = "inline";
        text.style.marginRight = "10px";

        const tagMatch = String(item).match(/#\w+/);

        if (tagMatch) {
            const tag = tagMatch[0];
            const cleanTag = tag.toLowerCase().replace("#", "").trim();
            const cleanTitle = String(item).replace(tag, "").trim();

            const tagSpan = document.createElement("span");
            tagSpan.textContent = tag;
            tagSpan.className = TAG_ORDER.includes(cleanTag)
                ? `task-tag tag-${cleanTag}`
                : "task-tag tag-default";

            text.appendChild(tagSpan);

            const titleSpan = document.createElement("span");
            titleSpan.textContent = ` ${cleanTitle}`;
            text.appendChild(titleSpan);
        } else {
            text.textContent = item;
        }

        const button = document.createElement("button");
        button.textContent = "X";
        button.className = "deleteButton";
        button.onclick = () => removeItems(idx);

        container.appendChild(text);
        container.appendChild(button);

        itemsDIv.appendChild(container);
    }
}

function addItem() {
    const rawValue = input.value.trim();
    if (!rawValue) {
        alert("You cannot add an empty item");
        input.focus();
        return;
    }

    const selectedTag = tagSelect ? tagSelect.value.trim() : "";
    const cleanMsg = rawValue.replace(/^#\w+\s*/, "").trim();
    const finalText = selectedTag ? `#${selectedTag} ${cleanMsg}` : rawValue;

    items.push(finalText);
    input.value = "";
    if (tagSelect) tagSelect.value = "";
    saveItems();
    renderItems();
    input.focus();
}

function removeItems(idx) {
    items.splice(idx, 1);
    saveItems();
    renderItems();
}


document.addEventListener("DOMContentLoaded", () => {
    const applyStatusBar = () => {
        if (window.Capacitor?.Plugins?.StatusBar) {
            window.Capacitor.Plugins.StatusBar.setStyle({ style: "DARK" }).catch(() => {});
        }
    };

    applyStatusBar();
    document.addEventListener("deviceready", applyStatusBar, { once: true });

    loadItems();
});



document.getElementById("itemInput")
    .addEventListener("keyup", function(event) {
    event.preventDefault();
    if (event.keyCode === 13) {
        document.getElementById("addTask").click();
    }
});
