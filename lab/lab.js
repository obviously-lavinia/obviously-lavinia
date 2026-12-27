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
