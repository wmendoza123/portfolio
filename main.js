/**
 * Portfolio interactions:
 *  1. Hide badge images that fail to load.
 *  2. Copy the email address to the clipboard.
 *  3. Build the network switch, one port per project and badge.
 */

// Blue Cat5e cable with an RJ45 plug, drawn in SVG
const CABLE_SVG = `<svg class="lan" viewBox="0 0 100 300" aria-hidden="true">
  <path d="M50 120V300" stroke="#1d5cf0" stroke-width="20"/>
  <path d="M45 128V300" stroke="#7fa8ff" stroke-width="4"/>
  <path d="M22 96H78V112L64 134H36L22 112Z" fill="#1d5cf0"/>
  <path d="M30 108H70M34 116H66M38 124H62" stroke="#0b37a8" stroke-width="3"/>
  <path d="M14 28H86V74H68V98H32V74H14Z" fill="#dceaf2" stroke="#8fa5b3" stroke-width="2"/>
  <path d="M24 30V46M31 30V46M39 30V46M46 30V46M54 30V46M61 30V46M69 30V46M76 30V46" stroke="#d99a16" stroke-width="3"/>
  <path d="M38 56H62L58 96H42Z" fill="#fff" stroke="#8fa5b3" stroke-width="2"/>
</svg>`;

function hideMissingBadgeImages() {
  document.querySelectorAll(".badges img").forEach((image) => {
    const hide = () => {
      image.hidden = true;
    };

    image.addEventListener("error", hide);

    // The image may have failed before this script ran
    if (image.complete && !image.naturalWidth) {
      hide();
    }
  });
}

function setUpCopyEmail() {
  const button = document.getElementById("copy");
  const status = document.getElementById("status");

  button.addEventListener("click", async () => {
    const { email } = button.dataset;

    try {
      await navigator.clipboard.writeText(email);
      status.textContent = "Email copied";
    } catch {
      status.textContent = `Copy failed. Email: ${email}`;
    }
  });
}

/** Shows the title, date, and link of a project or badge on the screen. */
function showDetails(screen, item) {
  const heading = item.querySelector("h3").cloneNode(true);
  const date = item.querySelector("p").cloneNode(true);
  const link = item.querySelector("a").cloneNode(true);
  link.className = "";

  screen.replaceChildren(heading, date, link);

  // Restart the animation: reading offsetWidth forces a reflow
  screen.classList.remove("plug");
  void screen.offsetWidth;
  screen.classList.add("plug");
}

function createPort(item, index) {
  const number = index + 1;
  const title = item.querySelector("h3").textContent;

  const port = document.createElement("button");
  port.type = "button";
  port.textContent = number;
  port.setAttribute("aria-label", `Port ${number}: ${title}`);
  port.setAttribute("aria-pressed", "false");
  // Offsets each status light so they do not blink together
  port.style.setProperty("--d", `${index * 0.23}s`);

  return port;
}

function buildSwitch() {
  const screen = document.querySelector(".lcd");
  const panel = document.querySelector(".ports");
  const items = document.querySelectorAll(".project, .badges li");

  items.forEach((item, index) => {
    const port = createPort(item, index);

    port.addEventListener("click", () => {
      panel.querySelectorAll("button").forEach((other) => {
        other.setAttribute("aria-pressed", String(other === port));
      });
      showDetails(screen, item);
    });

    const slot = document.createElement("div");
    slot.className = "slot";
    slot.append(port);
    slot.insertAdjacentHTML("beforeend", CABLE_SVG);
    panel.append(slot);
  });
}

hideMissingBadgeImages();
setUpCopyEmail();
buildSwitch();
