let classifier;
let video;
let label = "origin";

let imageModelURL = "https://teachablemachine.withgoogle.com/models/ONbt5Kbo5/";

let material;

let points = [];
let pointCount = 50;
let connectDistance = 0.5;

let shapeWidth = 200;
let shapeHeight = 200;
let shapeDepth = 200;

let targetWidth = 200;
let targetHeight = 200;
let targetDepth = 200;

let time = 0;

async function setup() {
  createCanvas(800, 600);

  material = createGraphics(800, 600, WEBGL);

  video = createCapture(VIDEO, { flipped: true });
  video.size(800, 600);
  video.hide();

  // Create points on the sphere
  for (let i = 0; i < pointCount; i++) {

    let y = map(i + 0.5, 0, pointCount, 1, -1);
    let r = sqrt(1 - y * y);
    let angle = i * 2.399963;

    let x = cos(angle) * r;
    let z = sin(angle) * r;

    points.push(createVector(x, y, z));
  }

  classifier = await ml5.imageClassifier(imageModelURL);
  classifier.classifyStart(video, gotResult);
}

function draw() {
  background(0);
  image(video, 0, 0);

  // Gesture control
  if (label === "origin") {
    targetWidth = 200;
    targetHeight = 200;
    targetDepth = 200;
  }

  if (label === "squeeze") {
    targetWidth = 100;
    targetHeight = 100;
    targetDepth = 100;
  }

  if (label === "spread") {
    targetWidth = 350;
    targetHeight = 350;
    targetDepth = 350;
  }

  if (label === "pressPalm") {
    targetWidth = 80;
    targetHeight = 300;
    targetDepth = 260;
  }

  // Smooth transition
  shapeWidth = lerp(shapeWidth, targetWidth, 0.05);
  shapeHeight = lerp(shapeHeight, targetHeight, 0.05);
  shapeDepth = lerp(shapeDepth, targetDepth, 0.05);

  material.clear();
  material.noLights();

  material.push();

  // Slow rotation
  material.rotateY(time * 0.5);
  material.rotateX(0.2);

  let movingPoints = [];

  // Move each point with noise
  for (let i = 0; i < points.length; i++) {

    let p = points[i];

    let offset = map(
      noise(p.x + 2, p.y + 2, p.z + 2 + time),
      0, 1, -10, 10
    );

    let x = p.x * (shapeWidth / 2 + offset);
    let y = p.y * (shapeHeight / 2 + offset);
    let z = p.z * (shapeDepth / 2 + offset);

    movingPoints.push(createVector(x, y, z));
  }

  // Connect nearby points
  material.stroke(100, 190, 230, 150);
  material.strokeWeight(1);

  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {

      let distance = p5.Vector.dist(points[i], points[j]);

      if (distance < connectDistance) {

        let a = movingPoints[i];
        let b = movingPoints[j];

        material.line(
          a.x, a.y, a.z,
          b.x, b.y, b.z
        );
      }
    }
  }

  // Draw nodes
  for (let i = 0; i < movingPoints.length; i++) {

    let p = movingPoints[i];

    material.push();
    material.translate(p.x, p.y, p.z);

    material.noStroke();
    material.fill(100, 190, 230);

    let size = map(noise(i * 0.5), 0, 1, 2, 7);

    material.sphere(size, 8, 6);

    material.pop();
  }

  material.pop();

  // Display WEBGL layer
  image(material, 0, 0);

  time += 0.01;

  // Gesture label
  noStroke();
  fill(255);
  textSize(32);
  text(label, 20, 40);
}

function gotResult(results) {
  label = results[0].label;
}