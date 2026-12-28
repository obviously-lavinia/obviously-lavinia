function createLabCanvas() {
  const board = document.getElementById("lab-board");

  const canvas = createCanvas(
    board.clientWidth,
    board.clientHeight
  );

  canvas.parent(board);

  new ResizeObserver(() => {
    resizeCanvas(board.clientWidth, board.clientHeight);
  }).observe(board);

  return canvas;
}

document.addEventListener("click", (event) => {
  document.querySelectorAll(".lab-info[open]").forEach((info) => {
    if (!info.contains(event.target)) {
      info.open = false;
    }
  });
});

function bindLabAction(action, callback) {
  const button = document.getElementById(`lab-${action}`);

  if (button) {
    button.addEventListener("click", callback);
  }
}

function bindLabRange(name, callback) {
  const input = document.getElementById(`lab-${name}`);
  const output = document.getElementById(`lab-${name}-value`);

  if (!input) return;

  const ticks = input.closest(".lab-setting")
                     ?.querySelector(".lab-range-ticks");

  const min = Number(input.min);
  const max = Number(input.max);
  const step = Number(input.step) || 1;

  if (ticks) {
    const values = input.dataset.ticks === "all"
      ? Array.from(
          { length: Math.floor((max - min) / step) + 1 },
          (_, i) => Number((min + i * step).toFixed(8))
        )
      : [min, max];

    ticks.replaceChildren();

    for (const value of values) {
      const label = document.createElement("span");
      label.textContent = value;
      ticks.appendChild(label);
    }
  }

  function update() {
    const value = Number(input.value);

    if (output) output.value = value;

    callback(value);
  }

  input.addEventListener("input", update);
  update();
}

function bindLabToggle(name, callback) {
  const input = document.getElementById(`lab-${name}`);

  if (!input) return;

  function update() {
    callback(input.checked);
  }

  input.addEventListener("change", update);
  update();
}

function bindLabDualRange(name, callback) {
  const range = document.getElementById(`lab-${name}`);
  if (!range) return;

  const low = range.querySelector('[data-thumb="min"]');
  const high = range.querySelector('[data-thumb="max"]');
  const track = range.querySelector(".lab-dual-range-track");
  const output = document.getElementById(`lab-${name}-value`);

  const min = Number(low.min);
  const max = Number(low.max);
  const step = Number(low.step) || 1;
  const unit = range.dataset.unit || "";

  function update() {
    const a = Number(low.value);
    const b = Number(high.value);

    range.style.setProperty(
      "--range-start", `${100 * (a - min) / (max - min)}%`
    );

    range.style.setProperty(
      "--range-end", `${100 * (b - min) / (max - min)}%`
    );

    if (output) {
      output.value = `${a}–${b} ${unit}`.trim();
    }

    callback(a, b);
  }

  function setValue(thumb, value) {
    thumb.value = thumb === low
      ? Math.min(value, Number(high.value))
      : Math.max(value, Number(low.value));

    update();
  }

  low.addEventListener("input", () => {
    setValue(low, Number(low.value));
  });

  high.addEventListener("input", () => {
    setValue(high, Number(high.value));
  });

  let pointerId = null;
  let activeThumb = null;

  function valueAt(event) {
    const rect = track.getBoundingClientRect();

    const ratio = Math.max(0, Math.min(
      1, (event.clientX - rect.left) / rect.width
    ));

    return Math.min(max,
      min + Math.round(ratio * (max - min) / step) * step
    );
  }

  function move(event) {
    const value = valueAt(event);

    if (!activeThumb) {
      const a = Number(low.value);
      const b = Number(high.value);

      if (a === b && value === a) return;

      if (a === b) {
        activeThumb = value < a ? low : high;
      } else {
        activeThumb = Math.abs(value - a) < Math.abs(value - b)
          ? low
          : high;
      }

      activeThumb.focus({ preventScroll: true });
    }

    setValue(activeThumb, value);
  }

  range.addEventListener("pointerdown", event => {
    if (event.button !== 0 || pointerId !== null) return;

    event.preventDefault();

    pointerId = event.pointerId;
    range.setPointerCapture(pointerId);

    move(event);
  });

  range.addEventListener("pointermove", event => {
    if (event.pointerId === pointerId) move(event);
  });

  function stop(event) {
    if (event.pointerId !== pointerId) return;

    activeThumb = null;
    pointerId = null;
  }

  range.addEventListener("pointerup", stop);
  range.addEventListener("pointercancel", stop);
  range.addEventListener("lostpointercapture", stop);

  update();
}

function bindLabColorSelector(name, colors, callback) {
  const selector = document.getElementById(`lab-${name}`);
  if (!selector) return;

  selector.replaceChildren();

  const buttons = colors.map((color, index) => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "lab-color-option";
    button.title = color.name;
    button.setAttribute("aria-label", color.name);

    button.style.setProperty(
      "--swatch-color",
      `rgb(${color.rgba.slice(0, 3).join(", ")})`
    );

    button.addEventListener("click", () => select(index));

    selector.appendChild(button);

    return button;
  });

  function select(index) {
    buttons.forEach((button, i) => {
      button.setAttribute("aria-pressed", i === index);
    });

    callback(colors[index].rgba);
  }

  select(0);
}