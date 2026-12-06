const blockTags = ["P", "DIV", "UL", "OL", "BR", "H1", "H2", "H3", "H4", "H5", "H6", "SECTION", "TR"];

export function cleanText(text) {
    return text.replace(/\s+/g, " ").trim();
}

export function findText(doc, selectors) {
    for (const selector of selectors) {
        const element = doc.querySelector(selector);
        if (element && cleanText(element.textContent) !== "") {
            return cleanText(element.textContent);
        }
    }
    return "";
}

// like innerText, but works in tests too: keeps paragraphs and list items on their own lines
export function blockText(element) {
    let text = "";
    for (const node of element.childNodes) {
        if (node.nodeType === 3) {
            text += node.textContent.replace(/\s+/g, " ");
        } else if (node.nodeType === 1) {
            if (node.tagName === "LI") {
                text += "\n- " + blockText(node);
            } else if (blockTags.includes(node.tagName)) {
                text += "\n" + blockText(node) + "\n";
            } else {
                text += blockText(node);
            }
        }
    }
    return text;
}

export function findBlockText(doc, selectors) {
    for (const selector of selectors) {
        const element = doc.querySelector(selector);
        if (element && cleanText(element.textContent) !== "") {
            return blockText(element)
                .split("\n")
                .map((line) => line.trim())
                .join("\n")
                .replace(/\n{3,}/g, "\n\n")
                .trim();
        }
    }
    return "";
}
