/* 
=========================================
  DJ BUSSY PEE — CORE INTERACTIVE JAVASCRIPT
  SPA ROUTING, MUSIC PLAYER, VISUALS & FORM
=========================================
*/

document.addEventListener('DOMContentLoaded', () => {

  // --- 1. SPA Section Switching Routing ---
  const sections = document.querySelectorAll('.main-content > section');
  const navLinks = document.querySelectorAll('.nav-link');
  const navMenu = document.getElementById('navMenu');
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const floatingBookBtn = document.getElementById('floatingBookBtn');

  function navigateToSection(targetId) {
    // 1. Clean the ID prefix (#) if exists
    const id = targetId.startsWith('#') ? targetId.slice(1) : targetId;
    const targetSection = document.getElementById(id);
    
    if (!targetSection) return;

    // 2. Deactivate current active section
    sections.forEach(sec => {
      sec.classList.remove('active');
    });

    // 3. Activate target section
    targetSection.classList.add('active');

    // 4. Update active links in header navigation
    navLinks.forEach(link => {
      if (link.getAttribute('href') === `#${id}`) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // 5. Scroll to top of window smoothly
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

    // 6. Close mobile menu if open
    hamburgerBtn.classList.remove('open');
    navMenu.classList.remove('open');

    // 7. Update browser history hash without jumpy page behavior
    if (history.pushState) {
      history.pushState(null, null, `#${id}`);
    } else {
      location.hash = `#${id}`;
    }

    // 8. Dynamic floating action button visibility
    toggleFloatingButtonVisibility(id);
  }

  // Handle click events on links
  document.body.addEventListener('click', (e) => {
    // Find closest anchor tag
    const link = e.target.closest('a');
    if (!link) return;

    const href = link.getAttribute('href');
    // Check if it's an internal link
    if (href && href.startsWith('#')) {
      e.preventDefault();
      navigateToSection(href);
    }
  });

  // Direct address loading check
  if (location.hash) {
    navigateToSection(location.hash);
  }

  // Toggle floating Book Now button visibility based on view
  function toggleFloatingButtonVisibility(activeSectionId) {
    if (activeSectionId === 'booking') {
      floatingBookBtn.classList.add('hidden');
    } else {
      floatingBookBtn.classList.remove('hidden');
    }
  }


  // --- 2. Mobile Menu / Hamburger Toggle ---
  hamburgerBtn.addEventListener('click', () => {
    hamburgerBtn.classList.toggle('open');
    navMenu.classList.toggle('open');
  });


  // --- 3. Shrink Nav Header on Scroll ---
  const header = document.querySelector('.main-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });


  // --- 4. Event Countdown Timer ---
  // Seed event date to 21 days from current local time
  const countdownTargetDate = new Date();
  countdownTargetDate.setDate(countdownTargetDate.getDate() + 21);
  countdownTargetDate.setHours(21, 0, 0, 0); // 9:00 PM local

  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = countdownTargetDate.getTime() - now;

    if (distance < 0) {
      document.getElementById('countdownTimer').innerHTML = "<span class='countdown-event-name'>LIVE NOW! 🔥</span>";
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minutesEl.textContent = String(minutes).padStart(2, '0');
    secondsEl.textContent = String(seconds).padStart(2, '0');
  }

  // Initial and repeat interval run
  updateCountdown();
  setInterval(updateCountdown, 1000);


  // --- 5. Interactive Audio Player & Soundwave ---
  const audio = document.getElementById('audioElement');
  const playBtn = document.getElementById('playBtn');
  const playIcon = document.getElementById('playIcon');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  
  const progressSlider = document.getElementById('progressSlider');
  const sliderFill = document.getElementById('sliderFill');
  const volumeSlider = document.getElementById('volumeSlider');
  const volumeFill = document.getElementById('volumeFill');
  
  const timeElapsedEl = document.getElementById('timeElapsed');
  const timeTotalEl = document.getElementById('timeTotal');
  
  const trackTitle = document.getElementById('trackTitle');
  const playlistItems = document.querySelectorAll('.playlist-item');
  const disk = document.getElementById('turntableDisk');
  const waveBars = document.querySelectorAll('.wave-bar');

  let currentTrackIndex = 0;
  let visualizerInterval = null;

  // Track playlist data
  const tracks = [
    { name: "Afrobeats Heat Vol. 1 (Live Set)", duration: "06:12" },
    { name: "Lagos Nightlife & Amapiano Vibe", duration: "07:05" },
    { name: "Traditional Naija Wedding Jams", duration: "05:02" }
  ];

  // Load track source
  function loadTrack(index) {
    const item = playlistItems[index];
    const src = item.getAttribute('data-src');
    
    audio.src = src;
    trackTitle.textContent = tracks[index].name;
    currentTrackIndex = index;

    // Update active UI elements in playlist
    playlistItems.forEach((p, idx) => {
      const iconContainer = p.querySelector('.play-state-indicator');
      if (idx === index) {
        p.classList.add('active');
        iconContainer.innerHTML = '<i data-lucide="volume-2"></i>';
      } else {
        p.classList.remove('active');
        iconContainer.innerHTML = '<i data-lucide="play"></i>';
      }
    });
    
    // Rerender Lucide Icons on updated playlist items
    lucide.createIcons();
  }

  // Play / Pause Toggler
  function togglePlay() {
    if (audio.paused) {
      audio.play().then(() => {
        playIcon.setAttribute('data-lucide', 'pause');
        lucide.createIcons();
        disk.classList.add('playing');
        startVisualizer();
      }).catch(err => {
        console.log("Audio play blocked by browser. User interaction needed:", err);
      });
    } else {
      audio.pause();
      playIcon.setAttribute('data-lucide', 'play');
      lucide.createIcons();
      disk.classList.remove('playing');
      stopVisualizer();
    }
  }

  // Format time strings (m:ss)
  function formatTime(seconds) {
    if (isNaN(seconds)) return "00:00";
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  // Start soundwave bar animation
  function startVisualizer() {
    if (visualizerInterval) clearInterval(visualizerInterval);
    visualizerInterval = setInterval(() => {
      waveBars.forEach(bar => {
        const heightVal = Math.floor(Math.random() * 32) + 8; // Random bar heights between 8px and 40px
        bar.style.height = `${heightVal}px`;
      });
    }, 120);
  }

  // Reset soundwave to resting state
  function stopVisualizer() {
    if (visualizerInterval) {
      clearInterval(visualizerInterval);
      visualizerInterval = null;
    }
    waveBars.forEach(bar => {
      bar.style.height = '6px';
    });
  }

  // Trigger Play Click
  playBtn.addEventListener('click', togglePlay);
  disk.addEventListener('click', togglePlay);

  // Play next track
  function nextTrack() {
    let nextIndex = currentTrackIndex + 1;
    if (nextIndex >= playlistItems.length) nextIndex = 0;
    loadTrack(nextIndex);
    audio.play().then(() => {
      playIcon.setAttribute('data-lucide', 'pause');
      lucide.createIcons();
      disk.classList.add('playing');
      startVisualizer();
    });
  }

  // Play previous track
  function prevTrack() {
    let prevIndex = currentTrackIndex - 1;
    if (prevIndex < 0) prevIndex = playlistItems.length - 1;
    loadTrack(prevIndex);
    audio.play().then(() => {
      playIcon.setAttribute('data-lucide', 'pause');
      lucide.createIcons();
      disk.classList.add('playing');
      startVisualizer();
    });
  }

  nextBtn.addEventListener('click', nextTrack);
  prevBtn.addEventListener('click', prevTrack);

  // Playlist item click
  playlistItems.forEach(item => {
    item.addEventListener('click', () => {
      const index = parseInt(item.getAttribute('data-index'));
      loadTrack(index);
      audio.play().then(() => {
        playIcon.setAttribute('data-lucide', 'pause');
        lucide.createIcons();
        disk.classList.add('playing');
        startVisualizer();
      });
    });
  });

  // Track progress updating
  audio.addEventListener('timeupdate', () => {
    if (audio.duration) {
      const percentage = (audio.currentTime / audio.duration) * 100;
      progressSlider.value = percentage;
      sliderFill.style.width = `${percentage}%`;
      timeElapsedEl.textContent = formatTime(audio.currentTime);
    }
  });

  // Update track total duration metadata when loaded
  audio.addEventListener('loadedmetadata', () => {
    timeTotalEl.textContent = formatTime(audio.duration);
  });

  // Handle slider seek click/drag
  progressSlider.addEventListener('input', () => {
    const seekTime = (progressSlider.value / 100) * audio.duration;
    sliderFill.style.width = `${progressSlider.value}%`;
    timeElapsedEl.textContent = formatTime(seekTime);
  });

  progressSlider.addEventListener('change', () => {
    const seekTime = (progressSlider.value / 100) * audio.duration;
    audio.currentTime = seekTime;
  });

  // Handle volume slider changing
  volumeSlider.addEventListener('input', () => {
    const volVal = volumeSlider.value / 100;
    audio.volume = volVal;
    volumeFill.style.width = `${volumeSlider.value}%`;
    
    // Update volume icons
    const volIcon = document.getElementById('volumeIcon');
    if (volVal === 0) {
      volIcon.setAttribute('data-lucide', 'volume-x');
    } else if (volVal < 0.5) {
      volIcon.setAttribute('data-lucide', 'volume-1');
    } else {
      volIcon.setAttribute('data-lucide', 'volume-2');
    }
    lucide.createIcons();
  });

  // Autoplay next track on end
  audio.addEventListener('ended', nextTrack);


  // --- 6. Gallery Filtering & Lightbox Viewer ---
  const filterButtons = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let currentGalleryIndex = 0;
  let activeGalleryItems = Array.from(galleryItems);

  // Gallery grid category filter
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // 1. Remove active states
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      // 2. Hide/Show images in grid
      activeGalleryItems = [];
      galleryItems.forEach(item => {
        const cat = item.getAttribute('data-category');
        if (filter === 'all' || cat === filter) {
          item.style.display = 'block';
          activeGalleryItems.push(item);
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // Open Lightbox
  function openLightbox(index) {
    const item = activeGalleryItems[index];
    const img = item.querySelector('img');
    const captionText = item.querySelector('h4').textContent;

    lightboxImg.src = img.src;
    lightboxCaption.textContent = captionText;
    lightboxModal.style.display = 'flex';
    lightboxModal.setAttribute('aria-hidden', 'false');
    currentGalleryIndex = index;
  }

  // Handle click on grid items to launch lightbox
  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const activeIdx = activeGalleryItems.indexOf(item);
      if (activeIdx !== -1) {
        openLightbox(activeIdx);
      }
    });
  });

  // Lightbox navigational controls
  function closeLightbox() {
    lightboxModal.style.display = 'none';
    lightboxModal.setAttribute('aria-hidden', 'true');
    lightboxImg.src = '';
  }

  function showNextImage() {
    let nextIdx = currentGalleryIndex + 1;
    if (nextIdx >= activeGalleryItems.length) nextIdx = 0;
    openLightbox(nextIdx);
  }

  function showPrevImage() {
    let prevIdx = currentGalleryIndex - 1;
    if (prevIdx < 0) prevIdx = activeGalleryItems.length - 1;
    openLightbox(prevIdx);
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxNext.addEventListener('click', showNextImage);
  lightboxPrev.addEventListener('click', showPrevImage);

  // Background backdrop click closes
  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) {
      closeLightbox();
    }
  });

  // Escape & arrow key bindings for lightbox
  document.addEventListener('keydown', (e) => {
    if (lightboxModal.style.display === 'flex') {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') showNextImage();
      if (e.key === 'ArrowLeft') showPrevImage();
    }
  });


  // --- 7. Booking Form Validation & Animated Success State ---
  const bookingForm = document.getElementById('bookingForm');
  const successModalBackdrop = document.getElementById('successModalBackdrop');
  const closeSuccessBtn = document.getElementById('closeSuccessBtn');

  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  }

  function validateForm() {
    let isValid = true;

    // Fields definitions
    const fullName = document.getElementById('fullName');
    const email = document.getElementById('email');
    const phone = document.getElementById('phone');
    const eventType = document.getElementById('eventType');
    const eventDate = document.getElementById('eventDate');
    const eventLocation = document.getElementById('eventLocation');

    // 1. Full Name Validation
    if (fullName.value.trim() === '') {
      fullName.closest('.form-group').classList.add('has-error');
      isValid = false;
    } else {
      fullName.closest('.form-group').classList.remove('has-error');
    }

    // 2. Email Validation
    if (email.value.trim() === '' || !validateEmail(email.value)) {
      email.closest('.form-group').classList.add('has-error');
      isValid = false;
    } else {
      email.closest('.form-group').classList.remove('has-error');
    }

    // 3. Phone Validation
    if (phone.value.trim() === '') {
      phone.closest('.form-group').classList.add('has-error');
      isValid = false;
    } else {
      phone.closest('.form-group').classList.remove('has-error');
    }

    // 4. Event Type Validation
    if (eventType.value === '') {
      eventType.closest('.form-group').classList.add('has-error');
      isValid = false;
    } else {
      eventType.closest('.form-group').classList.remove('has-error');
    }

    // 5. Event Date Validation
    if (eventDate.value === '') {
      eventDate.closest('.form-group').classList.add('has-error');
      isValid = false;
    } else {
      // Ensure date is in the future
      const selectedDate = new Date(eventDate.value);
      const today = new Date();
      today.setHours(0,0,0,0);
      
      if (selectedDate < today) {
        document.getElementById('eventDateError').textContent = "Select a future date";
        eventDate.closest('.form-group').classList.add('has-error');
        isValid = false;
      } else {
        eventDate.closest('.form-group').classList.remove('has-error');
      }
    }

    // 6. Location Validation
    if (eventLocation.value.trim() === '') {
      eventLocation.closest('.form-group').classList.add('has-error');
      isValid = false;
    } else {
      eventLocation.closest('.form-group').classList.remove('has-error');
    }

    return isValid;
  }

  // Handle submit action
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (validateForm()) {
      // 1. Trigger animated popup modal
      successModalBackdrop.classList.add('open');
      successModalBackdrop.setAttribute('aria-hidden', 'false');

      // 2. Clear input fields
      bookingForm.reset();
      
      // 3. Clear existing validation class styles
      const formGroups = bookingForm.querySelectorAll('.form-group');
      formGroups.forEach(group => group.classList.remove('has-error'));
    }
  });

  // Close Success Modal action
  closeSuccessBtn.addEventListener('click', () => {
    successModalBackdrop.classList.remove('open');
    successModalBackdrop.setAttribute('aria-hidden', 'true');
    navigateToSection('home');
  });

  successModalBackdrop.addEventListener('click', (e) => {
    if (e.target === successModalBackdrop) {
      successModalBackdrop.classList.remove('open');
      successModalBackdrop.setAttribute('aria-hidden', 'true');
    }
  });


  // --- 8. Initialize SVG Lucide Icons ---
  lucide.createIcons();

});
