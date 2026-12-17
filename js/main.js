const burger = document.querySelector(".burger");
const menu = document.getElementById("menu");

function setMenuOpen(open) {
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  burger.textContent = open ? "×" : "☰";
  menu.classList.toggle("open", open);
}

if (burger && menu) {
  burger.addEventListener("click", () => {
    setMenuOpen(burger.getAttribute("aria-expanded") !== "true");
  });

  for (const link of menu.querySelectorAll("a")) {
    const currentPath = location.pathname.replace(/\.html$|\/$/g, "");
    if (!link.hash && link.pathname === currentPath) {
      link.setAttribute("aria-current", "page");
    }
    link.addEventListener("click", () => setMenuOpen(false));
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
      burger.focus();
    }
  });
}

// На GitHub Pages PHP недоступен.
const isStand = location.hostname.endsWith(".github.io");

for (const form of document.querySelectorAll(".form-card")) {
  const status = form.querySelector(".form-result");
  const submit = form.querySelector('button[type="submit"]');

  if (isStand) {
    submit.disabled = true;
    status.textContent = "Тестовый стенд: отправка формы отключена.";
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isStand || submit.disabled) {
      return;
    }

    status.className = "form-result toast";
    status.textContent = "Отправляем…";
    submit.disabled = true;

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      const data = await response.json().catch(() => ({}));

      if (response.ok && data.ok) {
        form.reset();
        status.textContent = "Заявка отправлена. Мы свяжемся с вами.";
      } else {
        status.classList.add("form-result--error");
        status.textContent = (
          data.errors || [data.error || "Не удалось отправить заявку."]
        ).join(" ");
      }
    } catch {
      status.classList.add("form-result--error");
      status.textContent = "Сеть недоступна. Попробуйте ещё раз.";
    } finally {
      submit.disabled = false;
    }
  });
}

const certificateLinks = [...document.querySelectorAll("[data-certificate]")];
if (certificateLinks.length > 0) {
  const dialog = document.createElement("dialog");
  dialog.className = "certificate-dialog";
  dialog.setAttribute("aria-labelledby", "certificate-title");
  dialog.innerHTML = [
    '<div class="certificate-toolbar">',
    '  <h2 id="certificate-title"></h2>',
    '  <button type="button" class="certificate-close" aria-label="Закрыть документ">×</button>',
    '</div>',
    '<div class="certificate-full"><img alt=""></div>',
    '<div class="certificate-controls">',
    '  <button type="button" class="certificate-prev" aria-label="Предыдущий документ">Предыдущий</button>',
    '  <span class="certificate-counter" aria-live="polite"></span>',
    '  <button type="button" class="certificate-next" aria-label="Следующий документ">Следующий</button>',
    '</div>',
  ].join("\n");
  document.body.append(dialog);

  const image = dialog.querySelector(".certificate-full img");
  const title = dialog.querySelector("#certificate-title");
  const counter = dialog.querySelector(".certificate-counter");
  let selected = 0;
  let opener;

  function showCertificate(index) {
    selected = (index + certificateLinks.length) % certificateLinks.length;
    const link = certificateLinks[selected];

    image.src = link.href;
    image.alt = link.querySelector("img").alt;
    title.textContent = link.querySelector("h3").textContent;
    counter.textContent = (selected + 1) + " из " + certificateLinks.length;
  }

  certificateLinks.forEach((link, index) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      opener = link;
      showCertificate(index);
      dialog.showModal();
      document.body.classList.add("certificate-open");
    });
  });

  dialog.querySelector(".certificate-close").addEventListener("click", () => dialog.close());
  dialog.querySelector(".certificate-prev").addEventListener("click", () => showCertificate(selected - 1));
  dialog.querySelector(".certificate-next").addEventListener("click", () => showCertificate(selected + 1));

  dialog.addEventListener("click", (event) => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (
      event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom
    )) {
      dialog.close();
    }
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      showCertificate(selected - 1);
    }
    if (event.key === "ArrowRight") {
      showCertificate(selected + 1);
    }
  });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("certificate-open");
    opener?.focus();
  });
}

const priceBody = document.getElementById("glass-price-body");
if (priceBody) {
  const search = document.getElementById("price-search");
  const brandFilter = document.getElementById("price-brand");
  const count = document.getElementById("price-count");
  const empty = document.getElementById("price-empty");
  const entries = [...priceBody.rows].filter((row) => row !== empty).map((row) => {
    const cells = [...row.cells].map((cell) => cell.textContent);
    return {
      row,
      brand: cells[0],
      text: cells.map((text, index) => index === 5 ? text.replace(/ ₽$/, "") : text)
        .join(" ").toLocaleLowerCase("ru"),
    };
  });

  function filterPrices() {
    const query = search.value.trim().toLocaleLowerCase("ru");
    let matches = 0;

    for (const { row, brand, text } of entries) {
      const visible = (!brandFilter.value || brand === brandFilter.value) && text.includes(query);
      row.hidden = !visible;
      matches += Number(visible);
    }

    empty.hidden = matches > 0;
    count.textContent = "Показано " + matches + " из " + entries.length;
  }

  search.addEventListener("input", filterPrices);
  brandFilter.addEventListener("change", filterPrices);
}
