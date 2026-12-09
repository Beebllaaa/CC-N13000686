const soapColors = ['#F5A6B9', '#F8D88A', '#A9CDEB', '#B7DCC1', '#C6B5E9', '#F6E4CB'];
let pieces = [], video, handPose, hands = [], wasFist = false, squeezeAmount = 0;
let ballRadius = 150;
const soapSoundFiles = [
  'assets/soapball1.mp3', 'assets/soap ball2.mp3', 'assets/soap ball3.mp3',
  'assets/soap ball4.mp3', 'assets/soap ball5.mp3', 'assets/soap ball6.mp3',
  'assets/soap ball7.mp3', 'assets/soap ball8.mp3'
];
let soapSoundIndex = 0;
let soapAudio;

function unlockSoapAudio() {
  if (!soapAudio) return;
  soapAudio.muted = true;
  soapAudio.play().then(() => {
    soapAudio.pause();
    soapAudio.currentTime = 0;
    soapAudio.muted = false;
  }).catch(() => { soapAudio.muted = false; });
}
function playSoapSound() {
  soapAudio.pause();
  soapAudio.src = soapSoundFiles[soapSoundIndex];
  soapAudio.currentTime = 0;
  soapAudio.muted = false;
  soapAudio.play().catch(error => console.warn('Soap audio could not play:', error));
  soapSoundIndex++;
}

async function setup() {
  createCanvas(windowWidth, windowHeight);
  createBall();
  soapAudio = new Audio(soapSoundFiles[0]);
  soapAudio.preload = 'auto';
  document.addEventListener('pointerdown', unlockSoapAudio, { once: true });
  try {
    video = createCapture(VIDEO, { flipped: true });
    video.size(640, 480);
    video.position(windowWidth - 220, 20);
    video.style('width', '200px'); video.style('height', '150px'); video.style('z-index', '10');
    video.elt.addEventListener('error', () => { document.getElementById('soap-status').textContent = 'Camera unavailable'; });
    handPose = await ml5.handPose();
    handPose.detectStart(video, results => { hands = results; });
  } catch (error) {
    console.error(error);
    document.getElementById('soap-status').textContent = 'Hand tracking unavailable';
  }
}
function createBall() {
  pieces = [];
  ballRadius = min(150, width * .3, height * .27);
  for (let i = 0; i < 380; i++) {
    const angle = random(TWO_PI), r = sqrt(random()) * ballRadius;
    pieces.push({ x: cos(angle) * r, y: sin(angle) * r, distance: r,
      rotation: random(TWO_PI), size: random(8, 20), color: soapColors[i % soapColors.length],
      falling: false, landed: false, delay: 0, vx: 0, vy: 0, spin: random(-.08, .08) });
  }
}
function resetBall() { createBall(); squeezeAmount = 0; soapSoundIndex = 0; if (soapAudio) { soapAudio.pause(); soapAudio.currentTime = 0; } }
function breakLayer() {
  const remaining = pieces.filter(p => !p.falling);
  if (!remaining.length) return;
  const outer = Math.max(...remaining.map(p => p.distance));
  const layer = ballRadius / 8;
  playSoapSound();
  for (const p of remaining) if (soapSoundIndex === 8 || p.distance >= outer - layer) {
    p.falling = true;
    p.x *= 1 - squeezeAmount * .16; p.y *= 1 - squeezeAmount * .16;
    p.vx = p.x * .018 + random(-.9, .9); p.vy = random(-2, 0);
    p.delay = floor(random(15));
    p.floor = height / 2 - 10 - random(min(35, pieces.filter(q => q.falling).length * .07));
  }
  squeezeAmount = 1;
}
function draw() {
  background(0);
  const fist = hands.some(isFist);
  if (fist && !wasFist) breakLayer();
  wasFist = fist;
  squeezeAmount = lerp(squeezeAmount, fist ? 1 : 0, .08);
  translate(width / 2, height / 2);
  for (const p of pieces) {
    if (p.falling && !p.landed) {
      if (p.delay > 0) p.delay--;
      else {
        p.vy += .35; p.x += p.vx; p.y += p.vy; p.rotation += p.spin;
        if (p.y >= p.floor) { p.y = p.floor; p.landed = true; }
      }
    }
    push();
    const scale = p.falling ? 1 : 1 - squeezeAmount * .16;
    translate(p.x * scale, p.y * scale); rotate(p.rotation);
    noFill(); stroke(p.color); strokeWeight(4); strokeCap(ROUND);
    beginShape();
    for (let i = 0; i <= 20; i++) {
      const a = map(i, 0, 20, 0, PI * 1.7);
      vertex(cos(a) * p.size * .5, sin(a) * p.size * .5 + i * .13);
    }
    endShape(); pop();
  }
}
function isFist(hand) {
  if (!hand.keypoints || hand.keypoints.length < 21) return false;
  const wrist = hand.keypoints[0], palm = hand.keypoints[9];
  const palmSize = dist(wrist.x, wrist.y, palm.x, palm.y);
  let total = 0;
  for (let i = 8; i <= 20; i += 4) total += dist(hand.keypoints[i].x, hand.keypoints[i].y, wrist.x, wrist.y);
  return total / 4 / max(palmSize, 1) < 1.1;
}
function keyPressed() { if (key === 'r' || key === 'R') resetBall(); }
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (video) video.position(windowWidth - 220, 20);
  for (const p of pieces) if (p.falling) p.floor = min(p.floor, height / 2 - 10);
}
