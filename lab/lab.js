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
