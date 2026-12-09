let radius = 150;
let detail = 80;
let t = 0;

let squeeze = 0;
let spread = 0;

let video;
let handPose;
let hands = [];

let squeezeSound;
let squeezeReleaseSound;

let spreadSound;
let spreadReleaseSound;

let wasSqueezing = false;
let wasSpreading = false;

let audioReady = false;

async function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  noStroke();
  noiseDetail(2, 0.3);

  // Camera
  video = createCapture(VIDEO, { flipped: true });
  video.size(640, 480);
  video.position(windowWidth - 220, 20);
  video.style("width", "200px");
  video.style("height", "150px");
  video.style("z-index", "10");

  // Sound
squeezeSound = createAudio("assets/nienie1.1.mp3");
squeezeReleaseSound = createAudio("assets/nienie1.2.mp3");

spreadSound = createAudio("assets/nienie2.1.mp3");
spreadReleaseSound = createAudio("assets/nienie2.2.mp3");

squeezeSound.hide();
squeezeReleaseSound.hide();
spreadSound.hide();
spreadReleaseSound.hide();
  

  // HandPose
  handPose = await ml5.handPose();
  handPose.detectStart(video, gotHands);
}

function gotHands(results) {
  hands = results;
}

function draw() {
  background(0);

  ambientLight(50);
  directionalLight(255, 255, 255, -1, 1, -1);
  ambientMaterial(255);

  let targetSqueeze = 0;
  let targetSpread = 0;
  let isSpreading = false;

  // Squeeze: one or two fists
  for (let hand of hands) {
    if (isFist(hand)) {
      targetSqueeze = 1;
    }
  }

  // Spread: both hands pinching
  if (hands.length === 2) {

    if (isPinching(hands[0]) && isPinching(hands[1])) {

      let p1 = hands[0].keypoints[8];
      let p2 = hands[1].keypoints[8];

      let distance = abs(p1.x - p2.x);

      targetSpread = map(
        distance,
        video.width * 0.15,
        video.width * 0.8,
        0, 1
      );

      targetSpread = constrain(targetSpread, 0, 1);

      targetSqueeze = 0;

      isSpreading = true;
    }
  }

  // Smooth transition
  squeeze = lerp(squeeze, targetSqueeze, 0.08);
  spread = lerp(spread, targetSpread, 0.08);

// Sound control
if (audioReady) {

  // Squeeze start
  if (targetSqueeze === 1 && !wasSqueezing) {
    playSound(squeezeSound);
  }

  // Squeeze release
  if (targetSqueeze === 0 && wasSqueezing) {
    playSound(squeezeReleaseSound);
  }

  // Spread start
  if (isSpreading && !wasSpreading) {
    playSound(spreadSound);
  }

  // Spread release
  if (!isSpreading && wasSpreading) {
    playSound(spreadReleaseSound);
  }
}

wasSqueezing = targetSqueeze === 1;
wasSpreading = isSpreading;

  // Draw ball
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

  let n = noise(x + 5, y + 5, z + 5 + t);

  let r = radius + map(n, 0, 1, -40, 40);

  // Squeeze
  r = r * (1 - squeeze * 0.25);

  let dent = cos(phi * 5);
  dent = map(dent, -1, 1, 0, 1);

  r = r - dent * squeeze * 40 * sin(theta);

  // Spread
  let sx = 1 + spread * 1.2;
  let sy = 1 - spread * 0.4;
  let sz = 1 - spread * 0.3;

  normal(x, y, z);

  vertex(
    x * r * sx,
    y * r * sy,
    z * r * sz
  );
}

// Detect fist
function isFist(hand) {

  let wrist = hand.keypoints[0];
  let palm = hand.keypoints[9];

  let palmSize = dist(
    wrist.x, wrist.y,
    palm.x, palm.y
  );

  let total = 0;

  for (let i = 8; i <= 20; i += 4) {

    let tip = hand.keypoints[i];

    total += dist(
      tip.x, tip.y,
      wrist.x, wrist.y
    );
  }

  let openness = total / 4 / max(palmSize, 1);

  return openness < 1.1;
}

// Detect pinch
function isPinching(hand) {

  let thumb = hand.keypoints[4];
  let index = hand.keypoints[8];

  let wrist = hand.keypoints[0];
  let palm = hand.keypoints[9];

  let palmSize = dist(
    wrist.x, wrist.y,
    palm.x, palm.y
  );

  let pinchDistance = dist(
    thumb.x, thumb.y,
    index.x, index.y
  );

  return pinchDistance < palmSize * 0.3;
}

// Activate audio
function playSound(sound) {
  sound.elt.currentTime = 0;
  sound.elt.play().catch(console.log);
}

// Activate audio
function mousePressed() {

  if (!audioReady) {

    let sounds = [
      squeezeSound,
      squeezeReleaseSound,
      spreadSound,
      spreadReleaseSound
    ];

    for (let sound of sounds) {
      sound.elt.play().then(() => {
        sound.elt.pause();
        sound.elt.currentTime = 0;
      }).catch(console.log);
    }

    audioReady = true;
  }
}