function setup() {
  createLabCanvas();
}

function draw() {
  background("#ffffff");

  for (let x = 20; x < width; x += 30) {
    for (let y = 20; y < height; y += 30) {
      if (dist(x, y, mouseX, mouseY) < 100) {
        stroke("#ff3333");
        line(x, y, mouseX, mouseY);
      } else {
        noStroke();
        fill("#ff3333");
        circle(x, y, 4);
      }
    }
  }
}

