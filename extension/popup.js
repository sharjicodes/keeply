const button = document.querySelector("button");
async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!/^https?:/.test(tab?.url)) throw Error("Open a website to save it.");
  document.querySelector("p").textContent = tab.title;
  button.disabled = false;
  button.onclick = async () => {
    try {
      button.disabled = true;
      const [current] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      if (current.id !== tab.id || current.url !== tab.url)
        throw Error("Page changed. Reopen Keeply.");
      const meta = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () =>
          document.querySelector(
            'meta[name="description"],meta[property="og:description"]',
          )?.content || "",
      });
      const q = new URLSearchParams({
        title: tab.title,
        url: tab.url,
        body: meta[0].result.slice(0, 500),
      });
      if (document.querySelector("input").checked) {
        const img = new Image();
        img.src = await chrome.tabs.captureVisibleTab(tab.windowId, {
          format: "jpeg",
        });
        await img.decode();
        const c = document.createElement("canvas");
        c.width = 720;
        c.height = 430;
        c.getContext("2d").drawImage(
          img,
          0,
          0,
          img.width,
          (img.width * 430) / 720,
          0,
          0,
          720,
          430,
        );
        q.set("cover", c.toDataURL("image/webp", 0.7));
      }
      await chrome.tabs.create({
        url: "https://sharjicodes.github.io/keeply/#save?" + q,
      });
      window.close();
    } catch (e) {
      fail(e);
    }
  };
}
function fail(e) {
  document.querySelector("p").textContent = e.message;
  button.disabled = true;
}
init().catch(fail);
