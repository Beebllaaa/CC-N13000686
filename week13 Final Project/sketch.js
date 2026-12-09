let radius = 150;
let detail = 80;
let t = 0;

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  noStroke();
  noiseDetail(2, 0.3);
}

function draw() {
  background(0);

  ambientLight(50);
  directionalLight(255, 255, 255, -1, 1, -1);

  ambientMaterial(255);

  for (let i = 0; i < detail; i++) {

    let theta1 = map(i, 0, detail, 0, PI);
    let theta2 = map(i + 1, 0, detail, 0, PI);

    beginShape(TRIANGLE_STRIP);

    for (let j = 0; j <= detail; j++) {

      let phi = map(j, 0, detail, 0, TWO_PI);

      drawPoint(theta1, phi);
      drawPoint(theta2, phi);
    }

    endShape();
  }

  t += 0.003;
}

function drawPoint(theta, phi) {

  let x = sin(theta) * cos(phi);
  let y = cos(theta);
  let z = sin(theta) * sin(phi);

  let n = noise(x * 1 + 5, y * 1 + 5, z * 1 + 5 + t);

  let r = radius + map(n, 0, 1, -40, 40);

  normal(x, y, z);
  vertex(x * r, y * r, z * r);
}