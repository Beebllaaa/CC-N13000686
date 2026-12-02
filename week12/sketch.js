let classifier;

let imageModelURL = "https://teachablemachine.withgoogle.com/models/aWGvCgbbw/";

let video;
let label = "Model loading...";

async function setup() {
  // Load the model
  classifier = await ml5.imageClassifier(imageModelURL);

  createCanvas(800, 600);

  // Create the webcam video
  video = createCapture(VIDEO, { flipped: true });
  video.size(800, 600);
  video.hide();

  // Start classification
  classifier.classifyStart(video, gotResult);

  textSize(32);
}

function draw() {
  // Camera background
  image(video, 0, 0);

  // Display the classification result
  noStroke();
  fill(0);
  rect(0, 0, width, 60);

  fill("magenta");
  text(label, 20, 40);
}

function gotResult(results) {
  label = results[0].label;
}