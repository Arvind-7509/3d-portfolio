// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
  initCursor();
  initTypewriter();
  initThreeBackground();
  initProfile3DParallax();
  initGsapAnimations();
  initContactForm();
});

/* =========================================================================
   1. CUSTOM CURSOR
   ========================================================================= */
function initCursor() {
  const dot = document.getElementById('custom-cursor-dot');
  const outline = document.getElementById('custom-cursor-outline');

  if (!dot || !outline) return;

  let mouseX = 0, mouseY = 0;
  let dotX = 0, dotY = 0;
  let outlineX = 0, outlineY = 0;

  // Track mouse coordinates
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Cursor interpolation loop (lerp for trailing effect)
  function updateCursor() {
    // Dot moves quickly
    dotX += (mouseX - dotX) * 0.3;
    dotY += (mouseY - dotY) * 0.3;

    // Outline moves slower with trail
    outlineX += (mouseX - outlineX) * 0.15;
    outlineY += (mouseY - outlineY) * 0.15;

    dot.style.left = `${dotX}px`;
    dot.style.top = `${dotY}px`;

    outline.style.left = `${outlineX}px`;
    outline.style.top = `${outlineY}px`;

    requestAnimationFrame(updateCursor);
  }
  updateCursor();

  // Hover states on interactive items
  const hoverables = document.querySelectorAll('a, button, input, textarea, .cursor-trigger, .flip-card');
  hoverables.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('cursor-hover');
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-hover');
    });
  });
}

/* =========================================================================
   2. TYPEWRITER EFFECT
   ========================================================================= */
function initTypewriter() {
  const target = document.getElementById('typewriter-text');
  if (!target) return;

  const roles = [
    "AI Tools Expert & Developer",
    "B.Tech ECE Student at UIT RGPV",
    "Intelligent Agent Builder",
    "Workflow Automation Engineer"
  ];
  
  let currentWordIdx = 0;
  let currentLetterIdx = 0;
  let isDeleting = false;
  let typeSpeed = 100;

  function type() {
    const currentWord = roles[currentWordIdx];
    
    if (isDeleting) {
      // Deleting letter
      target.textContent = currentWord.substring(0, currentLetterIdx - 1);
      currentLetterIdx--;
      typeSpeed = 40; // Erase faster
    } else {
      // Typing letter
      target.textContent = currentWord.substring(0, currentLetterIdx + 1);
      currentLetterIdx++;
      typeSpeed = 80; // Default typing speed
    }

    // Checking word boundaries
    if (!isDeleting && currentLetterIdx === currentWord.length) {
      isDeleting = true;
      typeSpeed = 1500; // Pause at end of word
    } else if (isDeleting && currentLetterIdx === 0) {
      isDeleting = false;
      currentWordIdx = (currentWordIdx + 1) % roles.length;
      typeSpeed = 300; // Pause before next word
    }

    setTimeout(type, typeSpeed);
  }

  // Start the typewriter loop
  setTimeout(type, 1000);
}

/* =========================================================================
   3. THREE.JS PARTICLE BACKGROUND
   ========================================================================= */
function initThreeBackground() {
  const container = document.getElementById('three-container');
  if (!container) return;

  // Create canvas element inside container
  const canvas = document.createElement('canvas');
  canvas.id = 'three-canvas';
  container.appendChild(canvas);

  // Setup scene, camera, renderer
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 5;

  const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Generate round particle texture programmatically
  function createCircleTexture() {
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 32;
    pCanvas.height = 32;
    const ctx = pCanvas.getContext('2d');
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.2, 'rgba(186, 230, 253, 0.8)'); // Soft sky blue core
    grad.addColorStop(0.5, 'rgba(139, 92, 246, 0.3)');  // Purple halo
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(16, 16, 16, 0, Math.PI * 2);
    ctx.fill();
    return new THREE.CanvasTexture(pCanvas);
  }

  // Create particle geometry
  const particleCount = window.innerWidth < 768 ? 400 : 800;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);

  // Define soft, elegant colors for particles (Light themes: blues, pinks, purples)
  const baseColors = [
    new THREE.Color('#3b82f6'), // Electric Blue
    new THREE.Color('#8b5cf6'), // Violet
    new THREE.Color('#ec4899'), // Hot Pink
    new THREE.Color('#10b981')  // Mint
  ];

  for (let i = 0; i < particleCount * 3; i += 3) {
    // Distribute particles in 3D box
    positions[i] = (Math.random() - 0.5) * 12;     // X
    positions[i + 1] = (Math.random() - 0.5) * 8;  // Y
    positions[i + 2] = (Math.random() - 0.5) * 10; // Z

    // Random color from our palette
    const randColor = baseColors[Math.floor(Math.random() * baseColors.length)];
    colors[i] = randColor.r;
    colors[i + 1] = randColor.g;
    colors[i + 2] = randColor.b;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  // Particles material
  const material = new THREE.PointsMaterial({
    size: 0.12,
    map: createCircleTexture(),
    transparent: true,
    vertexColors: true,
    opacity: 0.55,
    blending: THREE.NormalBlending,
    depthWrite: false
  });

  // Create particle system
  const particles = new THREE.Points(geometry, material);
  scene.add(particles);

  // Mouse interactivity variables
  let targetX = 0, targetY = 0;
  let mouseX = 0, mouseY = 0;

  window.addEventListener('mousemove', (e) => {
    // Normalise mouse positions to -1 to +1
    mouseX = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
    mouseY = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
  });

  // Handle Window Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });

  // Animation Loop
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const elapsedTime = clock.getElapsedTime();

    // Rotate particles system slowly
    particles.rotation.y = elapsedTime * 0.02;
    particles.rotation.x = elapsedTime * 0.01;

    // Interpolate mouse movements (lerp) for smooth camera drift
    targetX += (mouseX - targetX) * 0.05;
    targetY += (mouseY - targetY) * 0.05;

    camera.position.x = targetX * 1.5;
    camera.position.y = -targetY * 1.5;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }
  animate();
}

/* =========================================================================
   4. 3D PROFILE PHOTO PARALLAX & TILT + PERSPECTIVE SCROLL
   ========================================================================= */
function initProfile3DParallax() {
  const wrapper = document.querySelector('.hero-profile-container');
  const card = document.getElementById('profile-card');
  const img = document.getElementById('profile-img');

  if (!wrapper || !card || !img) return;

  // 1. Mouse Tilt Effect
  wrapper.addEventListener('mousemove', (e) => {
    const rect = wrapper.getBoundingClientRect();
    
    // Relative coordinates inside the container (-0.5 to 0.5)
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    // Tilt angle limits
    const maxTilt = 18; 
    const tiltX = -y * maxTilt;
    const tiltY = x * maxTilt;

    // Apply tilt to card, shift image slightly opposite for 3D depth
    card.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
    img.style.transform = `translateZ(30px) scale(1.1) translate(${-tiltY * 0.8}px, ${tiltX * 0.8}px)`;
  });

  // Return to normal on mouse leave
  wrapper.addEventListener('mouseleave', () => {
    card.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
    card.style.transition = 'transform 0.5s ease';
    img.style.transform = 'translateZ(0px) scale(1.05)';
    img.style.transition = 'transform 0.5s ease';
  });

  wrapper.addEventListener('mouseenter', () => {
    // Clear transitions to keep responsive tracking immediate
    card.style.transition = 'none';
    img.style.transition = 'none';
  });

  // 2. Scroll Parallax Effect
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    
    // As the user scrolls down, push the image back/forward in the Z plane and scale it
    const translateZVal = Math.max(-50, scrollY * -0.15); // cap pushing depth
    const scaleVal = Math.min(1.2, 1.05 + scrollY * 0.0003);

    // Apply slightly when not hovered
    if (!wrapper.matches(':hover')) {
      img.style.transform = `translateZ(${translateZVal}px) scale(${scaleVal})`;
    }
  });
}

/* =========================================================================
   5. GSAP SCROLLTRIGGER ANIMATIONS
   ========================================================================= */
function initGsapAnimations() {
  // Check if GSAP and ScrollTrigger are loaded
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    console.warn("GSAP or ScrollTrigger not loaded.");
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Hero Load Entrance animations
  gsap.from('.hero-badge', { opacity: 0, y: -20, duration: 0.8, delay: 0.2, ease: 'power3.out' });
  gsap.from('.hero-title', { opacity: 0, y: 30, duration: 0.8, delay: 0.4, ease: 'power3.out' });
  gsap.from('.hero-tagline', { opacity: 0, y: 20, duration: 0.8, delay: 0.6, ease: 'power3.out' });
  gsap.from('.hero-ctas', { opacity: 0, y: 20, duration: 0.8, delay: 0.8, ease: 'power3.out' });
  gsap.from('.hero-profile-container', { opacity: 0, scale: 0.8, rotation: 5, duration: 1.2, delay: 0.5, ease: 'back.out(1.7)' });

  // Floating navbar fade in
  gsap.from('.glass-navbar', { opacity: 0, y: -50, duration: 0.8, ease: 'power2.out' });

  // Section Headers Animation helper
  const sections = ['#about', '#skills', '#ai-tools', '#projects', '#contact'];
  
  sections.forEach((secId) => {
    const section = document.querySelector(secId);
    if (!section) return;

    // Header animate in
    const header = section.querySelector('.section-header');
    if (header) {
      gsap.from(header, {
        scrollTrigger: {
          trigger: section,
          start: 'top 80%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: 'power3.out'
      });
    }
  });

  // About Section animations
  gsap.from('#about .about-content', {
    scrollTrigger: {
      trigger: '#about',
      start: 'top 75%'
    },
    opacity: 0,
    x: -30,
    duration: 0.8,
    ease: 'power3.out'
  });

  gsap.from('#about .about-stats-card', {
    scrollTrigger: {
      trigger: '#about',
      start: 'top 70%'
    },
    opacity: 0,
    x: 30,
    duration: 0.8,
    stagger: 0.15,
    ease: 'power3.out'
  });

  // Skills Flip Cards Entrance Stagger
  gsap.from('#skills .flip-card', {
    scrollTrigger: {
      trigger: '#skills',
      start: 'top 75%'
    },
    opacity: 0,
    y: 35,
    duration: 0.8,
    stagger: 0.08,
    ease: 'power2.out'
  });

  // AI Tools Logo Grid Stagger Entrance
  gsap.from('#ai-tools .tool-card', {
    scrollTrigger: {
      trigger: '#ai-tools',
      start: 'top 75%'
    },
    opacity: 0,
    scale: 0.85,
    y: 30,
    duration: 0.8,
    stagger: 0.07,
    ease: 'back.out(1.4)'
  });

  // Project Cards 3D Slide up
  gsap.from('#projects .project-card', {
    scrollTrigger: {
      trigger: '#projects',
      start: 'top 75%'
    },
    opacity: 0,
    y: 50,
    duration: 0.9,
    stagger: 0.15,
    ease: 'power3.out'
  });

  // Contact form slide up
  gsap.from('#contact .contact-card', {
    scrollTrigger: {
      trigger: '#contact',
      start: 'top 80%'
    },
    opacity: 0,
    y: 40,
    duration: 0.8,
    ease: 'power3.out'
  });
}

/* =========================================================================
   6. CONTACT FORM SUCCESS HANDLER
   ========================================================================= */
function initContactForm() {
  const form = document.getElementById('portfolio-contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Visual feedback for successful submit
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-check mr-2"></i> Message Sent!';
    submitBtn.classList.add('bg-green-500');
    submitBtn.classList.remove('bg-gradient-to-r', 'from-blue-600', 'to-violet-600');

    // Simulate database / backend call
    setTimeout(() => {
      form.reset();
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
      submitBtn.classList.remove('bg-green-500');
      submitBtn.classList.add('bg-gradient-to-r', 'from-blue-600', 'to-violet-600');
      
      alert("Thanks, Arvind will get in touch with you shortly!");
    }, 1500);
  });
}
