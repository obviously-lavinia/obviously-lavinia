function setup() {
  createLabCanvas();
  background("#ffffff");
  noStroke();

  bindLabAction("clear", () => background("#ffffff"));
  bindLabAction("save", () => saveCanvas("impossible-brush", "png"));
}

function draw() {
  let x = touches.length ? touches[0].x : mouseX;
  let y = touches.length ? touches[0].y : mouseY;

  if ((mouseIsPressed && mouseButton === LEFT) || touches.length > 0) {
    if (x < 0 || x > width || y < 0 || y > height) return;

    let d = 15 + 10 * sin(frameCount * 0.1);

    fill(255, 50, 50, 100);

    circle(x, y, d);
    circle(width - x, y, d);
    circle(x, height - y, d);
    circle(width - x, height - y, d);
  }
}
