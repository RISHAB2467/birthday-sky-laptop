const stars = [
  { id: 1, x: 0.28, y: 0.09 },
  { id: 2, x: 0.46, y: 0.14 },
  { id: 3, x: 0.70, y: 0.18 },
  { id: 4, x: 0.80, y: 0.23 },
  { id: 5, x: 0.67, y: 0.21 },
  { id: 6, x: 0.62, y: 0.12 },
  { id: 7, x: 0.51, y: 0.08 },
  { id: 8, x: 0.38, y: 0.18 },
  { id: 9, x: 0.32, y: 0.15 },
  { id: 10, x: 0.27, y: 0.22 },
  { id: 11, x: 0.76, y: 0.12 },
  { id: 12, x: 0.85, y: 0.19 },
  { id: 13, x: 0.59, y: 0.25 },
  { id: 14, x: 0.43, y: 0.25 },
  { id: 15, x: 0.53, y: 0.21 }
];

const starRevealContents = [
  { message: "Special Message from your family", video: "videos/video01.mp4" },
  { message: "Message from Shina Ma'am", video: "videos/video2.mp4" },
  { message: "Message from Nandita Ma'am!", video: "videos/video15.mp4" },
  { message: "Message from Kasba Centre!", video: "videos/video1.mp4" },
  { message: "Message from Chinar Park Centre!", video: "videos/video3.mp4" },
  { message: "Message from South City Centre", video: "videos/video12.mp4" },
  { message: "Message from Aritra!", video: "videos/video4.mp4" },
  { message: "Message from Riza!", video: "videos/video5.mp4" },
  { message: "Message from Zaydan & Asmara!", video: "videos/video9.mp4" },
  { message: "Message from Tejomayee!", video: "videos/video6.mp4" },
  { message: "Message from Veer!", video: "videos/video7.mp4" },
  { message: "Message from Tamanna,Tehnrein & Ali!", video: "videos/video14.mp4" },
  { message: "Message from Prisha & Shivansh!", video: "videos/video11.mp4" },
  { message: "Message from Rishita!", video: "videos/video13.mp4" },
  { message: "You are the brightest star." }
];

// T-shape target coordinates for rearrangement (normalized)
const tShapeCoords = [
  // Horizontal top bar of T (7 stars)
  { x: 0.33, y: 0.15 },
  { x: 0.39, y: 0.15 },
  { x: 0.45, y: 0.15 },
  { x: 0.51, y: 0.15 },
  { x: 0.57, y: 0.15 },
  { x: 0.63, y: 0.15 },
  { x: 0.69, y: 0.15 },
  // Vertical stem of T (8 stars)
  { x: 0.51, y: 0.21 },
  { x: 0.51, y: 0.27 },
  { x: 0.51, y: 0.33 },
  { x: 0.51, y: 0.39 },
  { x: 0.51, y: 0.45 },
  { x: 0.51, y: 0.51 },
  { x: 0.51, y: 0.57 },
  { x: 0.51, y: 0.63 },
];

let starOrder = [];
let revealedStars = new Set();
let starsEnabled = false;
let revealCount = 0;

// Create star element
function createStar(star) {
  const el = document.createElement('img');
  el.src = "images/star.png";
  el.className = "star";
  el.alt = "Star";
  el.tabIndex = 0;
  positionStar(el, star);
  el.dataset.id = star.id;
  el.addEventListener('click', () => {
    if (!starsEnabled) return;
    playStarSound();
    openModal(star);
  });
  el.addEventListener('keydown', (e) => {
    if (e.key === "Enter" && starsEnabled) {
      playStarSound();
      openModal(star);
    }
  });
  return el;
}

// Responsive positioning
function positionStar(el, star) {
  let w = window.innerWidth;
  let h = window.innerHeight;
  el.style.left = (star.x * w - 24) + "px";
  el.style.top = (star.y * h - 24) + "px";
}

// For T shape rearrangement
function positionStarT(el, idx) {
  let w = window.innerWidth;
  let h = window.innerHeight;
  const pos = tShapeCoords[idx];
  if (pos) {
    el.style.transition = "left 1s, top 1s";
    el.style.left = (pos.x * w - 24) + "px";
    el.style.top = (pos.y * h - 24) + "px";
  }
}

// --- BG music pause/resume logic ---
function pauseBgMusic() {
  const bgMusic = document.getElementById('bg-music');
  if (bgMusic && !bgMusic.paused) {
    bgMusic.pause();
  }
}
function resumeBgMusic() {
  const bgMusic = document.getElementById('bg-music');
  if (bgMusic && bgMusic.paused) {
    bgMusic.play();
  }
}

// Modal open logic
function openModal(star) {
  let wasAlreadyRevealed = revealedStars.has(star.id);
  let contentIdx = wasAlreadyRevealed ? starOrder.indexOf(star.id) : revealCount;
  if (contentIdx < 0) contentIdx = 0;
  const revealData = starRevealContents[contentIdx];

  const video = document.getElementById('star-video');

  // Pause bg music if showing a video
  if (revealData.video) {
    video.style.display = "block";
    video.src = revealData.video;
    video.load();
    video.volume = 1.0;
    pauseBgMusic();
  } else {
    video.style.display = "none";
    video.src = "";
    // If there's no video, just pause bg music when modal is open
    pauseBgMusic();
  }

  const msg = document.getElementById('star-message');
  msg.textContent = revealData.message;
  msg.style.fontWeight = "bold";

  document.getElementById('modal').classList.remove('hidden');

  if (!wasAlreadyRevealed) {
    revealedStars.add(star.id);
    starOrder.push(star.id);
    revealCount++;
    drawConstellation();
    checkFinale();
  }
}

// Modal close logic
document.getElementById('close').onclick = () => {
  document.getElementById('modal').classList.add('hidden');
  const vid = document.getElementById('star-video');
  vid.pause();
  vid.currentTime = 0;
  resumeBgMusic();
};

// Pause bg music as soon as star video is played (if shown)
document.getElementById('star-video').addEventListener('play', pauseBgMusic);

// Resume bg music if star video ends and modal is closed
document.getElementById('star-video').addEventListener('ended', () => {
  if (document.getElementById('modal').classList.contains('hidden')) {
    resumeBgMusic();
  }
});
document.getElementById('star-video').addEventListener('pause', () => {
  // If modal is closed, resume bg music
  if (document.getElementById('modal').classList.contains('hidden')) {
    resumeBgMusic();
  }
});

function drawStars() {
  const container = document.getElementById('stars');
  container.innerHTML = '';
  stars.forEach(star => {
    const el = createStar(star);
    container.appendChild(el);
  });
}

function repositionStars() {
  document.querySelectorAll('.star').forEach((el, i) => {
    if (document.body.classList.contains('t-reveal')) {
      positionStarT(el, i);
    } else {
      positionStar(el, stars[i]);
    }
  });
}

function drawConstellation() {
  const svg = document.getElementById('constellation');
  svg.innerHTML = '';
  let w = window.innerWidth, h = window.innerHeight;
  for (let i = 1; i < starOrder.length; i++) {
    const from = stars.find(s => s.id === starOrder[i - 1]);
    const to = stars.find(s => s.id === starOrder[i]);
    if (from && to) {
      const line = document.createElementNS("http://www.w3.org/2000/svg","line");
      line.setAttribute('x1', from.x * w);
      line.setAttribute('y1', from.y * h);
      line.setAttribute('x2', to.x * w);
      line.setAttribute('y2', to.y * h);
      line.setAttribute('stroke', '#fff8');
      line.setAttribute('stroke-width', '4');
      line.setAttribute('filter', 'url(#glow)');
      line.setAttribute('stroke-linecap', 'round');
      svg.appendChild(line);
    }
  }
  // Add a soft glow filter to SVG (only once)
  svg.innerHTML += `
    <defs>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
  `;
}

function checkFinale() {
  if (revealedStars.size === stars.length) {
    arrangeStarsInT();
    setTimeout(triggerFinale, 2000);
  }
}

function arrangeStarsInT() {
  document.body.classList.add('t-reveal');
  document.querySelectorAll('.star').forEach((el, idx) => {
    positionStarT(el, idx);
  });
}

function tryToFinish() {
  if (revealedStars.size < stars.length) {
    alert("Please open all the stars first!");
  } else {
    checkFinale();
  }
}

function triggerFinale() {
  document.getElementById('stars').style.opacity = 0.13;
  document.getElementById('constellation').style.opacity = 0.13;
  document.getElementById('modal').classList.add('hidden');

  const finale = document.getElementById('finale');
  finale.classList.remove('hidden');
  document.getElementById('finale-golden-message').style.opacity = 0;
  setTimeout(() => {
    document.getElementById('finale-golden-message').style.opacity = 1;
    document.getElementById('replay').classList.add('visible');
    document.getElementById('replay').classList.remove('hidden');
  }, 600);

  document.getElementById('replay').onclick = resetExperience;
}

function resetExperience() {
  document.getElementById('finale').classList.add('hidden');
  document.getElementById('replay').classList.remove('visible');
  document.getElementById('replay').classList.add('hidden');
  document.getElementById('stars').style.opacity = 1;
  document.getElementById('constellation').style.opacity = 1;
  revealedStars = new Set();
  starOrder = [];
  revealCount = 0;
  document.body.classList.remove('t-reveal');
  drawStars();
  drawConstellation();
}

// --- Landing Dialogue Logic ---
const dialogue = document.getElementById('landing-dialogue');
const dialogueOk = document.getElementById('dialogue-ok');
dialogueOk.onclick = () => {
  dialogue.style.display = "none";
  starsEnabled = true;
  playBgMusic();
  showStudentBubble();
}

// Sound/music functions
function playStarSound() {
  const audio = document.getElementById('star-sound');
  if (audio) {
    audio.currentTime = 0;
    audio.play();
  }
}
function playBgMusic() {
  const bgMusic = document.getElementById('bg-music');
  if (bgMusic && bgMusic.paused) {
    bgMusic.volume = 0.17;
    bgMusic.play();
  }
}

// Show/hide the student's speech bubble with fade out
function showStudentBubble() {
  const bubble = document.getElementById('student-bubble');
  bubble.classList.remove('hide');
  setTimeout(() => {
    bubble.classList.add('hide');
  }, 3000);
}

// Responsive
window.addEventListener('resize', () => {
  repositionStars();
  drawConstellation();
});

// Initial draw
drawStars();
drawConstellation();