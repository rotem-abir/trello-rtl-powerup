/* RTL editor inside a Trello card. The text is stored in the card (Trello Power-Up storage). */
const t = window.TrelloPowerUp.iframe();
const TEXT_KEY = "myRTLText";

// Trello allows 4,096 characters per card for everything the Power-Up stores.
const TRELLO_LIMIT = 4096;
const RESERVED = 96; // key names and the "hidden" setting
const MAX_LENGTH = TRELLO_LIMIT - RESERVED;
const WARN_LENGTH = 3500;

// Only plain formatting is stored and shown, never attributes.
const ALLOWED_TAGS = new Set(["P", "DIV", "BR", "H1", "H2", "H3", "H4", "H5", "H6", "B", "STRONG", "I", "EM", "UL", "OL", "LI"]);
const DROPPED_TAGS = new Set(["SCRIPT", "STYLE", "TEMPLATE", "IFRAME", "OBJECT", "SVG", "MATH", "TITLE", "NOSCRIPT", "TEXTAREA", "SELECT"]);

function cleanInto(source, target) {
  source.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      target.appendChild(document.createTextNode(node.data));
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const tag = node.tagName.toUpperCase();
      if (DROPPED_TAGS.has(tag)) return;
      if (ALLOWED_TAGS.has(tag)) {
        const copy = document.createElement(tag);
        cleanInto(node, copy);
        target.appendChild(copy);
      } else {
        cleanInto(node, target); // keep the text, drop the tag
      }
    }
  });
}

// DOMParser never runs scripts or loads images.
function sanitize(html) {
  const parsed = new DOMParser().parseFromString(String(html || ""), "text/html");
  const box = document.createElement("div");
  cleanInto(parsed.body, box);
  return box.innerHTML;
}

const storedLength = (html) => JSON.stringify(html).length;

const $ = (id) => document.getElementById(id);
const container = $("container");
const editor = $("editor");
const toolbar = $("toolbar");
const textInput = $("text-input");
const editorControls = $("editor-controls");
const saveBtn = $("saveBtn");
const cancelBtn = $("cancelBtn");
const editBtn = $("editBtn");
const status = $("status");
const savedText = $("savedText");
const headingToggle = $("heading-toggle");
const headingMenu = $("heading-menu");

let originalText = "";
let saving = false;

const resize = () => t.sizeTo("#container").done();

function setStatus(text, isError) {
  status.textContent = text;
  status.classList.toggle("is-error", Boolean(isError));
}

function showLength() {
  const length = storedLength(sanitize(textInput.innerHTML));
  if (length > MAX_LENGTH) {
    setStatus(`Too long to save: ${length} of ${MAX_LENGTH} characters, including formatting`, true);
  } else if (length > WARN_LENGTH) {
    setStatus(`${length} of ${MAX_LENGTH} characters, including formatting`);
  } else {
    setStatus("");
  }
}

function showSaved() {
  const hasText = Boolean(originalText);
  savedText.innerHTML = originalText;
  savedText.style.display = hasText ? "block" : "none";
  editor.style.display = hasText ? "block" : "none";
  editor.classList.add("saved-mode");
  toolbar.style.display = "none";
  textInput.style.display = "none";
  editorControls.style.display = "none";
  editBtn.style.display = "block";
  requestAnimationFrame(resize);
}

function showEditor() {
  editor.classList.remove("saved-mode");
  editor.style.display = "block";
  toolbar.style.display = "flex";
  textInput.style.display = "block";
  editorControls.style.display = "block";
  editBtn.style.display = "none";
  savedText.style.display = "none";
  textInput.innerHTML = originalText;
  showLength();
  textInput.focus();
  requestAnimationFrame(resize);
}

async function save() {
  if (saving || editorControls.style.display !== "block") return;
  const html = textInput.textContent.trim() ? sanitize(textInput.innerHTML) : "";
  if (storedLength(html) > MAX_LENGTH) {
    showLength();
    resize();
    return;
  }
  saving = true;
  saveBtn.disabled = cancelBtn.disabled = true;
  textInput.contentEditable = "false"; // nothing typed while saving can get lost
  setStatus("Saving…");
  try {
    await t.set("card", "shared", TEXT_KEY, html);
    originalText = html;
    setStatus("");
    showSaved();
  } catch (error) {
    console.error("RTL Power-Up: saving failed", error);
    setStatus("Not saved. Your text is still here: copy it before you close the card, then try again.", true);
    resize();
  } finally {
    saving = false;
    saveBtn.disabled = cancelBtn.disabled = false;
    textInput.contentEditable = "true";
  }
}

/* Toolbar */
toolbar.querySelectorAll("[data-cmd]").forEach((button) => {
  button.addEventListener("click", () => {
    textInput.focus();
    if (button.dataset.cmd === "emoji") document.execCommand("insertText", false, "🙂");
    else document.execCommand(button.dataset.cmd, false, null);
  });
});

function setBlock(tag) {
  textInput.focus();
  document.execCommand("formatBlock", false, `<${tag}>`);
}

function openMenu() {
  headingMenu.hidden = false;
  headingToggle.setAttribute("aria-expanded", "true");
  t.sizeTo(container.scrollHeight + 200).done();
}

function closeMenu() {
  if (headingMenu.hidden) return;
  headingMenu.hidden = true;
  headingToggle.setAttribute("aria-expanded", "false");
  resize();
}

headingToggle.addEventListener("click", (event) => {
  event.stopPropagation();
  if (headingMenu.hidden) openMenu();
  else closeMenu();
});
headingMenu.addEventListener("click", (event) => event.stopPropagation());
headingMenu.querySelectorAll("[data-block]").forEach((button) => {
  button.addEventListener("click", () => {
    setBlock(button.dataset.block);
    closeMenu();
  });
});
document.addEventListener("click", closeMenu);

/* Editing */
document.addEventListener("keydown", (event) => {
  if (!event.ctrlKey) return;
  if (event.key === "Enter") {
    event.preventDefault();
    save();
  } else if (event.altKey && /^[0-6]$/.test(event.key)) {
    event.preventDefault();
    setBlock(event.key === "0" ? "p" : `h${event.key}`);
  }
});

textInput.addEventListener("input", () => {
  showLength();
  resize();
});

// Word and websites bring fonts, colours and sizes along: take the text only.
function insertPlain(event, data) {
  event.preventDefault();
  const text = data ? data.getData("text/plain") : "";
  if (text) document.execCommand("insertText", false, text);
}
textInput.addEventListener("paste", (event) => insertPlain(event, event.clipboardData));
textInput.addEventListener("drop", (event) => insertPlain(event, event.dataTransfer));

saveBtn.addEventListener("click", save);
cancelBtn.addEventListener("click", showSaved);
editBtn.addEventListener("click", showEditor);
savedText.addEventListener("click", showEditor);

t.get("card", "shared", TEXT_KEY).then((stored) => {
  originalText = sanitize(stored);
  showSaved();
});
