/* Trello RTL Power-Up: adds the editor section and a button that hides or shows it per card. */
const HIDDEN_KEY = "rtlHidden";

window.TrelloPowerUp.initialize({
  "card-back-section": async (t) => {
    if (await t.get("card", "shared", HIDDEN_KEY)) throw t.NotHandled();
    return {
      title: "RTL Text Editor",
      icon: "./rtl-icon.png",
      content: {
        type: "iframe",
        url: t.signUrl("./cardBackEditor.html"),
        height: 50, // first height in px, the editor adjusts it
      },
    };
  },
  "card-buttons": async (t) => {
    const hidden = await t.get("card", "shared", HIDDEN_KEY);
    return [
      {
        icon: new URL("./rtl-icon.png", window.location.href).href,
        text: hidden ? "Show RTL Editor" : "Hide RTL Editor",
        callback: (t) => (hidden ? t.remove("card", "shared", HIDDEN_KEY) : t.set("card", "shared", HIDDEN_KEY, true)),
      },
    ];
  },
});
