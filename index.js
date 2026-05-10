// තිරයේ ප්‍රමාණයට අනුව තොරණ (Torana) විශාල හෝ කුඩා කරන function එක
function resizeTorana() {
    const container = document.getElementById('torana-container');
    
    // තොරණ නිර්මාණය කර ඇති මූලික ප්‍රමාණය (base dimensions)
    const baseWidth = 2600; 
    const baseHeight = 1400;

    // දැනට භාවිතා කරන තිරයේ (screen) ප්‍රමාණය ලබා ගැනීම
    const winWidth = window.innerWidth;
    const winHeight = window.innerHeight;

    // තිරයේ පළල සහ උස අනුව කුඩා/විශාල විය යුතු අනුපාතය (ratio) සෙවීම
    const scaleX = winWidth / baseWidth;
    const scaleY = winHeight / baseHeight;

    // කුඩාම අනුපාතය තෝරා ගැනීමෙන් තොරණ සම්පූර්ණයෙන්ම තිරයේ දර්ශනය වීම තහවුරු කරයි
    let scale = Math.min(scaleX, scaleY);
    
    // 0.95 යොදා ඇත්තේ වටේට කුඩා ඉඩක් (margin) තැබීමටයි
    scale = scale * 0.95;

    // CSS transform මගින් තොරණ scale කිරීම
    container.style.transform = `scale(${scale})`;
}

// පිටුව Load වූ විගසම තොරණ තිරයට සරිලන සේ සකසන්න සහ Intro Animation එක ප්ලේ කිරීම
window.addEventListener('load', () => {
    resizeTorana();
    
    // GSAP Intro Animation Timeline (සම්පූර්ණ තොරණ load වෙනකොට ප්ලේ වෙන ඇනිමේෂන් එක)
    // power2.out is smoother and less CPU intensive than power3.out or elastic
    const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

    tl.to("#torana-wrapper", { duration: 1.2, autoAlpha: 1, scale: 1 })
      .to(".pillar", { duration: 0.8, y: 0, autoAlpha: 1, stagger: 0.08 }, "-=0.8")
      .to("#buddha-asana", { duration: 0.8, y: 0, autoAlpha: 1, ease: "back.out(1.2)" }, "-=0.6")
      .to("img[src*='Loard-Budda.png']", { duration: 1.2, scale: 1, autoAlpha: 1, ease: "power3.out" }, "-=0.6")
      .to(".buddha-aura", { duration: 1.2, autoAlpha: 1, scale: 1 }, "-=1.0")
      .to(".led-wrapper", { duration: 0.8, scale: 1, autoAlpha: 1, stagger: 0.05, ease: "back.out(1.2)" }, "-=0.6")
      .to(".circle-number", { duration: 0.6, scale: 1, autoAlpha: 1, stagger: 0.05, ease: "back.out(1.2)" }, "-=0.6")
      .to("#torana-board", { duration: 1, y: 0, autoAlpha: 1, ease: "bounce.out" }, "-=0.4")
      .to(["#theme-toggle-btn", "#music-toggle-btn"], { duration: 0.8, autoAlpha: 1, y: 0, stagger: 0.2 }, "-=0.4");
});

// තිරයේ ප්‍රමාණය වෙනස් කරන (resize) සෑම අවස්ථාවකදීම මෙය ක්‍රියාත්මක වේ
window.addEventListener('resize', resizeTorana);

// පිටුව load වන විටම පළමු වරට function එක ක්‍රියාත්මක කිරීම
resizeTorana();

// --- Modern Audio Player Logic & Intro Animation Setup ---
document.addEventListener('DOMContentLoaded', () => {
    // Initial setup for GSAP Intro Animation (Hide elements before animating)
    // Used autoAlpha and shorter animation distances to reduce rendering lag
    gsap.set("#torana-wrapper", { autoAlpha: 0, scale: 1.02 });
    gsap.set(".pillar", { y: 150, autoAlpha: 0 });
    gsap.set("#buddha-asana", { y: 100, autoAlpha: 0 });
    gsap.set("img[src*='Loard-Budda.png']", { scale: 0.8, autoAlpha: 0 });
    gsap.set(".buddha-aura", { autoAlpha: 0, scale: 0.8 });
    gsap.set("#torana-board", { y: 50, autoAlpha: 0 });
    gsap.set("#theme-toggle-btn, #music-toggle-btn", { autoAlpha: 0, y: 15 });
    gsap.set(".circle-number", { scale: 0.5, autoAlpha: 0 });

    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const body = document.body;
    const audio = document.getElementById('bg-audio');
    const playPauseBtn = document.getElementById('play-pause-btn');
    const playIcon = document.getElementById('play-icon');
    const pauseIcon = document.getElementById('pause-icon');
    const muteBtn = document.getElementById('mute-btn');
    const volIcon = document.getElementById('vol-icon');
    const muteIcon = document.getElementById('mute-icon');
    const progressBar = document.getElementById('progress-bar');
    const currentTimeEl = document.getElementById('current-time');
    const durationEl = document.getElementById('duration');

    function updateThemeButton() {
        const isLightMode = body.classList.contains('light-mode');
        themeToggleBtn.setAttribute('aria-label', isLightMode ? 'Switch to dark mode' : 'Switch to light mode');
        themeToggleBtn.setAttribute('title', isLightMode ? 'Switch to dark mode' : 'Switch to light mode');
    }

    const savedTheme = localStorage.getItem('torana-theme');
    if (savedTheme === 'light') {
        body.classList.add('light-mode');
    }
    updateThemeButton();

    themeToggleBtn.addEventListener('click', () => {
        body.classList.toggle('light-mode');
        localStorage.setItem('torana-theme', body.classList.contains('light-mode') ? 'light' : 'dark');
        updateThemeButton();
    });

    // කාලය (තත්පර) මිනිත්තු:තත්පර (MM:SS) ආකාරයට සකසන function එක
    function formatTime(seconds) {
        if (isNaN(seconds)) return "0:00";
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }

    // Player එක Hide/Show කිරීම
    const playerContainer = document.getElementById('player-container');
    const musicToggleBtn = document.getElementById('music-toggle-btn');
    const musicCd = document.getElementById('music-cd');
    
    musicToggleBtn.addEventListener('click', () => {
        playerContainer.classList.toggle('player-hidden');
    });

    // Play / Pause කිරීම
    playPauseBtn.addEventListener('click', () => {
        if (audio.paused) {
            audio.play();
        } else {
            audio.pause();
        }
    });

    // Mute / Unmute කිරීම
    muteBtn.addEventListener('click', () => {
        audio.muted = !audio.muted;
        if (audio.muted) {
            volIcon.style.display = 'none';
            muteIcon.style.display = 'block';
        } else {
            volIcon.style.display = 'block';
            muteIcon.style.display = 'none';
        }
    });

    // Audio එකේ කාලය (duration) load වූ විට
    audio.addEventListener('loadedmetadata', () => {
        durationEl.textContent = formatTime(audio.duration);
        progressBar.max = audio.duration;
    });

    // සින්දුව play වන විට progress bar එක සහ කාලය update කිරීම
    audio.addEventListener('timeupdate', () => {
        progressBar.value = audio.currentTime;
        currentTimeEl.textContent = formatTime(audio.currentTime);
        
        // Progress bar background update (ස්ලයිඩර් එකේ පාට පිරෙන විදිහ)
        const percentage = (audio.currentTime / audio.duration) * 100;
        progressBar.style.background = `linear-gradient(to right, rgba(255, 215, 0, 0.7) ${percentage}%, rgba(255, 255, 255, 0.2) ${percentage}%)`;
    });

    // Progress bar එක වෙනස් කළ විට (Seek කිරීම)
    progressBar.addEventListener('input', () => {
        audio.currentTime = progressBar.value;
    });

    // Play/Pause අයිකන් මාරු කිරීම සහ CD එක කරකැවීම
    audio.addEventListener('play', () => {
        playIcon.style.display = 'none';
        pauseIcon.style.display = 'block';
        musicCd.classList.add('spinning');
    });
    
    audio.addEventListener('pause', () => {
        playIcon.style.display = 'block';
        pauseIcon.style.display = 'none';
        musicCd.classList.remove('spinning');
    });

    // --- GSAP Torana LED Ring Light Patterns (තොරණේ LED ලයිට් රටාවන්) ---
    
    // බුදුරජාණන් වහන්සේගේ රූපය හැර අනිත් රාමු 10 තෝරා ගැනීම
    const storyFrames = document.querySelectorAll('#torana-container .layer img[style*="width: 320px"]');
    
    const ledGroups = []; // ලයිට් රටාව සඳහා rings එකතු කිරීමට

    // සෑම රාමුවක් වටාම කැරකෙන LED ring එකක් සෑදීම
    storyFrames.forEach(img => {
        img.style.borderRadius = "50%";
        
        const wrapper = document.createElement('div');
        wrapper.className = 'led-wrapper';
        
        wrapper.style.position = img.style.position;
        wrapper.style.top = img.style.top;
        wrapper.style.left = img.style.left;
        wrapper.style.width = img.style.width;
        wrapper.style.height = img.style.width; 
        
        img.style.position = 'absolute';
        img.style.top = '0';
        img.style.left = '0';
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.zIndex = '2'; 
        
        const ring = document.createElement('div');
        ring.className = 'led-ring';
        
        const outerRing = document.createElement('div');
        outerRing.className = 'led-ring-outer';
        
        img.parentNode.insertBefore(wrapper, img);
        wrapper.appendChild(outerRing);
        wrapper.appendChild(ring);
        wrapper.appendChild(img); 
        
        // Hide wrapper for intro animation (removed rotation to reduce lag)
        gsap.set(wrapper, { scale: 0.5, autoAlpha: 0 });
        
        // Group them together to animate at the same time
        ledGroups.push([ring, outerRing]);
    });

    // GSAP Timeline එකක් සෑදීම
    const lightPatternTl = gsap.timeline({ repeat: -1 });

    // 1. රවුමට යන ලයිට් රටාව (Running Wave - Warm Gold)
    lightPatternTl.to(ledGroups, {
        duration: 0.6,
        borderColor: "rgba(255, 215, 0, 1)",
        boxShadow: "0 0 25px rgba(255, 215, 0, 0.9), inset 0 0 15px rgba(255, 215, 0, 0.9)",
        stagger: {
            each: 0.15,
            yoyo: true, // ආපහු යනවා
            repeat: 1
        },
        ease: "sine.inOut"
    })
    
    // 2. එකවර නිවී පත්තුවීම (All Blink - Soft Amber)
    .to(ledGroups, {
        duration: 0.4,
        borderColor: "rgba(255, 179, 71, 1)",
        boxShadow: "0 0 35px rgba(255, 179, 71, 0.9), inset 0 0 15px rgba(255, 179, 71, 0.9)",
        stagger: 0, // එකවර
        repeat: 3,
        yoyo: true,
        ease: "power1.inOut"
    }, "+=0.2") // තත්පර 0.2 ක විරාමයක්

    // 3. අහඹු ලෙස පත්තුවීම (Random Twinkle - Lotus Pink)
    .to(ledGroups, {
        duration: 0.5,
        borderColor: "rgba(248, 200, 220, 1)",
        boxShadow: "0 0 25px rgba(248, 200, 220, 0.9), inset 0 0 15px rgba(248, 200, 220, 0.9)",
        stagger: {
            each: 0.1,
            from: "random", // Random පිළිවෙලකට
            yoyo: true,
            repeat: 2
        },
        ease: "sine.inOut"
    }, "+=0.2")
    
    // 4. මැද ඉඳන් දෙපැත්තට යන රටාව (Center out - Warm Gold)
    .to(ledGroups, {
        duration: 0.7,
        borderColor: "rgba(255, 215, 0, 1)",
        boxShadow: "0 0 35px rgba(255, 215, 0, 0.9), inset 0 0 15px rgba(255, 215, 0, 0.9)",
        stagger: {
            each: 0.2,
            from: "center", // මැද සිට දෙපැත්තට
            yoyo: true,
            repeat: 1
        },
        ease: "power2.inOut"
    }, "+=0.2");
});
