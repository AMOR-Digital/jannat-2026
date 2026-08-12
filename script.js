const $ = (id) => document.getElementById(id);

const music = $('music');
music.volume = 0.58;

function fill() {
  $('lockName').textContent = INVITATION.student.playerName;
  $('sysName').textContent = INVITATION.student.playerName;
  $('heroName').textContent = INVITATION.student.fullName;
  $('sign').textContent = INVITATION.student.firstName;
  $('msg').textContent = INVITATION.message;

  document.querySelector('.counter').dataset.target = INVITATION.student.score;

  $('date').textContent = INVITATION.event.date;
  $('time').textContent = INVITATION.event.time;
  $('city').textContent = INVITATION.event.city;
  $('venue').textContent = INVITATION.event.venue;
  $('major').textContent = INVITATION.student.major;
  $('map1').href = INVITATION.event.mapsUrl;
  $('map2').href = INVITATION.event.mapsUrl;
}

fill();

function updateMusicButton(isPlaying) {
  $('musicBtn').classList.remove('hide');
  $('musicBtn').classList.toggle('paused', !isPlaying);
  $('musicText').textContent = isPlaying ? 'MUSIC ON' : 'MUSIC OFF';
}

async function playMusic() {
  try {
    music.currentTime = 0;
    await music.play();
    updateMusicButton(true);
  } catch (error) {
    updateMusicButton(false);
    $('musicText').textContent = 'PLAY MUSIC';
  }
}

async function toggleMusic() {
  if (music.paused) {
    try {
      await music.play();
      updateMusicButton(true);
    } catch (error) {
      updateMusicButton(false);
      $('musicText').textContent = 'PLAY MUSIC';
    }
    return;
  }

  music.pause();
  updateMusicButton(false);
}

function switchScreen(from, to) {
  $(from).classList.remove('active');
  $(to).classList.add('active');
}

function unlock() {
  if ($('code').value !== INVITATION.accessCode) {
    $('error').style.display = 'block';
    $('code').animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(8px)' },
        { transform: 'translateX(-8px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 350 }
    );
    return;
  }

  $('error').style.display = 'none';

  // تشغيل الموسيقى هنا مهم لأنه ناتج مباشرة عن ضغطة المستخدم،
  // وبالتالي يعمل بشكل أفضل مع قيود autoplay في المتصفحات.
  playMusic();
  switchScreen('lock', 'system');
  boot();
}

$('code').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') unlock();
});

function boot() {
  let value = 0;

  const timer = setInterval(() => {
    value += Math.floor(Math.random() * 9) + 2;

    if (value >= 100) {
      value = 100;
      clearInterval(timer);
      setTimeout(() => $('startBtn').classList.remove('hide'), 250);
    }

    $('bar').style.width = `${value}%`;
    $('pct').textContent = `${String(value).padStart(2, '0')}%`;
  }, 110);
}

function startJourney() {
  switchScreen('system', 'journey');

  document.querySelectorAll('.levels article').forEach((item, index) => {
    setTimeout(() => item.classList.add('show'), 250 + index * 280);
  });
}

function reveal() {
  switchScreen('journey', 'reveal');
  confetti();

  setTimeout(() => {
    switchScreen('reveal', 'main');
    counter();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 3000);
}

function counter() {
  const element = document.querySelector('.counter');
  const target = Number.parseFloat(element.dataset.target);
  let value = 0;
  const increment = target / 105;

  const timer = setInterval(() => {
    value += increment;

    if (value >= target) {
      value = target;
      clearInterval(timer);
    }

    element.textContent = value.toFixed(1);
  }, 16);
}

async function shareInvite() {
  const shareData = {
    title: 'Tawjihi — Final Level 🎓',
    text: INVITATION.shareText,
    url: location.href,
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
    } catch (error) {
      // المستخدم أغلق نافذة المشاركة.
    }
    return;
  }

  try {
    await navigator.clipboard.writeText(location.href);
    alert('تم نسخ رابط الدعوة 🤍');
  } catch (error) {
    // لا حاجة لإظهار خطأ للمستخدم هنا.
  }
}

document.addEventListener('mousemove', (event) => {
  $('glow').style.left = `${event.clientX}px`;
  $('glow').style.top = `${event.clientY}px`;
});

const canvas = $('confetti');
const ctx = canvas.getContext('2d');
const colors = ['#7c5cff', '#c8ff3d', '#6cf6ff', '#ff4fa3', '#fff'];

let particles = [];
let animationFrame;

function resizeCanvas() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}

resizeCanvas();
addEventListener('resize', resizeCanvas);

function confetti() {
  particles = Array.from({ length: 165 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * -canvas.height,
    w: Math.random() * 7 + 3,
    h: Math.random() * 14 + 5,
    speed: Math.random() * 4 + 2,
    drift: Math.random() * 1.5 - 0.75,
    rotation: Math.random() * Math.PI,
    rotationSpeed: Math.random() * 0.12 - 0.06,
    alpha: Math.random() * 0.45 + 0.55,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));

  animateConfetti();

  setTimeout(() => {
    particles = [];
    cancelAnimationFrame(animationFrame);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, 5200);
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach((particle) => {
    particle.y += particle.speed;
    particle.x += particle.drift;
    particle.rotation += particle.rotationSpeed;

    ctx.save();
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.rotation);
    ctx.globalAlpha = particle.alpha;
    ctx.fillStyle = particle.color;
    ctx.fillRect(-particle.w / 2, -particle.h / 2, particle.w, particle.h);
    ctx.restore();
  });

  animationFrame = requestAnimationFrame(animateConfetti);
}
