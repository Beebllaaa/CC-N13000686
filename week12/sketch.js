let classifier;
let video;
let label = "Origin";

let imageModelURL = "https://teachablemachine.withgoogle.com/models/ONbt5Kbo5/";

let shapeWidth = 200;
let shapeHeight = 200;

async function setup() {
  createCanvas(800, 600);

  // Camera
  video = createCapture(VIDEO, { flipped: true });
  video.size(800, 600);
  video.hide();

  // Load model
  classifier = await ml5.imageClassifier(imageModelURL);
  classifier.classifyStart(video, gotResult);
}

function draw() {
  background(0);

  // Camera background
  image(video, 0, 0);

  // Change shape according to gestures
  if (label === "origin") {
    shapeWidth = 200;
    shapeHeight = 200;
  }

  if (label === "squeeze") {
    shapeWidth = 100;
    shapeHeight = 100;
  }

  if (label === "spread") {
    shapeWidth = 350;
    shapeHeight = 350;
  }

  if (label === "pressPalm") {
    shapeWidth = 80;
    shapeHeight = 300;
  }

  // Draw material
  noStroke();
  fill(214, 197, 237);
  ellipse(width / 2, height / 2, shapeWidth, shapeHeight);

  // Display gesture name
  fill(255);
  textSize(32);
  text(label, 20, 40);
}

function gotResult(results) {
  label = results[0].label;
}