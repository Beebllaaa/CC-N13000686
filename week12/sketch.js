let classifier;
let video;
let label = "origin";

let imageModelURL = "https://teachablemachine.withgoogle.com/models/ONbt5Kbo5/";

let shapeWidth = 200;
let shapeHeight = 200;

let targetWidth = 200;
let targetHeight = 200;

async function setup() {
  createCanvas(800, 600);

  video = createCapture(VIDEO, { flipped: true });
  video.size(800, 600);
  video.hide();

  classifier = await ml5.imageClassifier(imageModelURL);
  classifier.classifyStart(video, gotResult);
}

function draw() {
  background(0);
  image(video, 0, 0);

  // Original shape
  if (label === "origin") {
    targetWidth = 200;
    targetHeight = 200;
  }

  // Compress
  if (label === "squeeze") {
    targetWidth = 100;
    targetHeight = 100;
  }

  // Expand
  if (label === "spread") {
    targetWidth = 350;
    targetHeight = 350;
  }

  // Press
  if (label === "pressPalm") {
    targetWidth = 80;
    targetHeight = 300;
  }

  // Smooth transition
  shapeWidth = lerp(shapeWidth, targetWidth, 0.05);
  shapeHeight = lerp(shapeHeight, targetHeight, 0.05);

  // Draw shape
  noStroke();
  fill(214, 197, 237);
  ellipse(width / 2, height / 2, shapeWidth, shapeHeight);

  // Display gesture
  fill(255);
  textSize(32);
  text(label, 20, 40);
}

function gotResult(results) {
  label = results[0].label;
}