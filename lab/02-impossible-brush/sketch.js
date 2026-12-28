let minBrushSize = 5;
let maxBrushSize = 25;
let symmetry = 4;
let showGuidelines = false;

const brushColors = [
  { name: "Purple", rgba: [155, 71, 123, 100] },
  { name: "Red", rgba: [255, 50, 50, 100] },
  { name: "Orange", rgba: [255, 160, 61, 100] }
];

let brushColor = brushColors[0].rgba;

function setup() {
  createLabCanvas();
  background("#ffffff");
  noStroke();

  bindLabAction("clear", () => background("#ffffff"));
  bindLabAction("save", () => saveCanvas("impossible-brush", "png"));

  bindLabRange("symmetry", value => {
    symmetry = value;
    background("#ffffff");
    updateGuidelines();
  });

  bindLabToggle("show-guidelines", value => {
    showGuidelines = value;
    updateGuidelines();
  });

  bindLabDualRange("brush-size", (min, max) => {
    minBrushSize = min;
    maxBrushSize = max;
  });

  bindLabColorSelector("brush-color", brushColors, value => {
    brushColor = value;
  });

  new ResizeObserver(updateGuidelines)
    .observe(document.getElementById("lab-board"));
}

function draw() {
  if (document.querySelector(".lab-info[open]")) return;

  let x = touches.length ? touches[0].x : mouseX;
  let y = touches.length ? touches[0].y : mouseY;

  if ((mouseIsPressed && mouseButton === LEFT) || touches.length > 0) {
    if (x < 0 || x > width || y < 0 || y > height) return;

    let d = lerp(
      minBrushSize,
      maxBrushSize,
      (sin(frameCount * 0.1) + 1) / 2
    );

    fill(...brushColor);

    drawSymmetricCircles(x, y, d);
  }
}

function drawSymmetricCircles(x, y, d) {
  const cx = width / 2;
  const cy = height / 2;

  const r = dist(x, y, cx, cy);
  const sector = TWO_PI / symmetry;

  const angle = (atan2(y - cy, x - cx)
                 + HALF_PI + TWO_PI) % TWO_PI;

  const index = floor(angle / sector);

  let a = angle % sector;

  if (index % 2 !== 0) {
    a = sector - a;
  }

  for (let i = 0; i < symmetry; i++) {
    const offset = i % 2 === 0 ? a : sector - a;
    const theta = i * sector + offset - HALF_PI;

    circle(cx + r * cos(theta),
           cy + r * sin(theta), d);
  }
}

function updateGuidelines() {
  const svg = document.getElementById("brush-guidelines");
  const board = document.getElementById("lab-board");

  svg.toggleAttribute("hidden", !showGuidelines);

  if (!showGuidelines) return;

  const w = board.clientWidth;
  const h = board.clientHeight;

  const cx = w / 2;
  const cy = h / 2;
  const r = Math.hypot(cx, cy);

  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.replaceChildren();

  for (let i = 0; i < symmetry; i++) {
    const angle = i * TWO_PI / symmetry - HALF_PI;

    const line = document.createElementNS(
      "http://www.w3.org/2000/svg", "line"
    );

    line.setAttribute("x1", cx);
    line.setAttribute("y1", cy);
    line.setAttribute("x2", cx + r * cos(angle));
    line.setAttribute("y2", cy + r * sin(angle));

    svg.appendChild(line);
  }
}