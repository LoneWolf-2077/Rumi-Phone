document.addEventListener('DOMContentLoaded', () => {
    const homeScreen = document.getElementById('home-screen');
    const musicApp = document.getElementById('music-app');
    const youtubeApp = document.getElementById('youtube-app');
    const youtubeFrame = document.getElementById('youtube-frame');
    const wikiApp = document.getElementById('wiki-app');
    const wikiFrame = document.getElementById('wiki-frame');
    const googleApp = document.getElementById('google-app');
    const googleFrame = document.getElementById('google-frame');
    const contactsApp = document.getElementById('contacts-app');
    const musicAppIcon = document.querySelector('[data-app="music"]');
    const backBtns = document.querySelectorAll('.back-btn');
    const trackListContainer = document.getElementById('track-list');

    // Player elements
    const playPauseBtn = document.querySelector('.play-pause');
    const prevBtn = document.querySelector('.prev');
    const nextBtn = document.querySelector('.next');
    const trackTitle = document.querySelector('.track-title');
    const trackArtist = document.querySelector('.track-artist');
    const progressBar = document.getElementById('progress-bar');
    const currTimeEl = document.querySelector('.curr-time');
    const totalTimeEl = document.querySelector('.total-time');
    const volumeSlider = document.getElementById('volume-slider');
    const volumeContainer = document.querySelector('.volume-container');
    const volumeIcon = document.querySelector('.volume-icon');

    let audio = new Audio();
    audio.volume = 0.8; // Set default volume
    let isPlaying = false;
    let tracks = [];
    let currentTrackIndex = -1;

    const wikiUrl = 'https://kpop-demon-hunters.fandom.com/wiki/KPop_Demon_Hunters_Wiki';
    const googleUrl = 'https://www.google.com/webhp?igu=1'; // Using igu=1 to help with some embedding scenarios

    // YouTube Video List - Add your favorite videos from the playlist here!
    const youtubeVideos = [
        { title: "Full Playlist", id: "PLPohdohAFbFxF7gn7HO6PeaHa6C27As_R", isPlaylist: true },
        { title: "Featured Track: Video 1", id: "dQw4w9WgXcQ", isPlaylist: false }, // Placeholder ID
        { title: "Featured Track: Video 2", id: "example_id", isPlaylist: false }
    ];

    let isVolumeSliderVisible = false;
    let isVolumeSliderLocked = false;
    function formatTime(seconds) {
        if (isNaN(seconds)) return "0:00";
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // --- App Switching Logic ---
    musicAppIcon.addEventListener('click', () => {
        homeScreen.classList.remove('active');
        musicApp.classList.add('active');
    });

    const rebuiltAppIcon = document.querySelector('[data-app="rebuilt"]');
    rebuiltAppIcon.addEventListener('click', () => {
        window.location.href = '../rebuilt/index.html';
    });

    const wikiAppIcon = document.querySelector('[data-app="wiki"]');
    wikiAppIcon.addEventListener('click', () => {
        homeScreen.classList.remove('active');
        wikiApp.classList.add('active');
        wikiFrame.src = wikiUrl;
    });

    const discordAppIcon = document.querySelector('[data-app="discord"]');
    discordAppIcon.addEventListener('click', () => {
        window.location.href = 'https://discord.gg/FYcFscVF';
    });

    const youtubeAppIcon = document.querySelector('[data-app="youtube"]');
    youtubeAppIcon.addEventListener('click', () => {
        homeScreen.classList.remove('active');
        youtubeApp.classList.add('active');
        loadVideo(youtubeVideos[0].id, true);
    });

    const googleAppIcon = document.querySelector('[data-app="google"]');
    googleAppIcon.addEventListener('click', () => {
        homeScreen.classList.remove('active');
        googleApp.classList.add('active');
        googleFrame.src = googleUrl;
    });

    const contactsAppIcon = document.querySelector('[data-app="contacts"]');
    contactsAppIcon.addEventListener('click', () => {
        homeScreen.classList.remove('active');
        contactsApp.classList.add('active');
    });

    const wikiExpandBtn = document.getElementById('wiki-expand-btn');
    wikiExpandBtn.addEventListener('click', () => {
        window.open(wikiUrl, '_blank');
    });

    const googleExpandBtn = document.getElementById('google-expand-btn');
    googleExpandBtn.addEventListener('click', () => {
        window.open('https://www.google.com', '_blank');
    });

    backBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            musicApp.classList.remove('active');
            youtubeApp.classList.remove('active');
            wikiApp.classList.remove('active');
            googleApp.classList.remove('active');
            contactsApp.classList.remove('active');
            homeScreen.classList.add('active');
            youtubeFrame.src = ''; // Stop video on exit
            wikiFrame.src = '';
            googleFrame.src = '';
        });
    });

    function loadVideo(id, isPlaylist) {
        const baseUrl = "https://www.youtube.com/embed/";
        if (isPlaylist) {
            youtubeFrame.src = `${baseUrl}videoseries?list=${id}`;
        } else {
            youtubeFrame.src = `${baseUrl}${id}?autoplay=1`;
        }
        renderVideoList();
    }

    function renderVideoList() {
        const listEl = document.getElementById('youtube-video-list');
        if (!listEl) return;
        listEl.innerHTML = youtubeVideos.map((video, index) => `
            <li data-index="${index}">${video.title}</li>
        `).join('');
        listEl.querySelectorAll('li').forEach(li => {
            li.addEventListener('click', () => {
                const video = youtubeVideos[li.dataset.index];
                loadVideo(video.id, video.isPlaylist);
            });
        });
    }

    // --- Music Player Logic ---
    async function loadPlaylist() {
        try {
            // Added a timestamp (?t=...) to ensure the browser always fetches the latest version
            const response = await fetch(`./public/audio/tracks.json?t=${Date.now()}`);
            if (!response.ok) throw new Error('Could not load tracks');
            tracks = await response.json();
            renderPlaylist();
        } catch (err) {
            console.error(err);
            trackListContainer.innerHTML = '<li>No tracks found. Add MP3s to public/audio and ensure tracks.json is updated.</li>';
        }
    }

    function renderPlaylist() {
        trackListContainer.innerHTML = tracks.map((track, index) => `
            <li data-index="${index}" class="${currentTrackIndex === index ? 'playing' : ''}">
                <span>${track.title}</span>
                <span>${track.duration || ''}</span>
            </li>
        `).join('');

        trackListContainer.querySelectorAll('li').forEach(li => {
            li.addEventListener('click', () => {
                const index = parseInt(li.dataset.index);
                playTrack(index);
            });
        });
    }

    function playTrack(index) {
        if (index < 0 || index >= tracks.length) return;

        const track = tracks[index];

        // If clicking the same track
        if (currentTrackIndex === index) {
            togglePlay();
            return;
        }

        currentTrackIndex = index;
        audio.src = `./public/audio/${track.file}`;
        audio.play();
        isPlaying = true;

        updateUI();
    }

    function togglePlay() {
        if (!audio.src) {
            if (tracks.length > 0) playTrack(0);
            return;
        }

        if (isPlaying) {
            audio.pause();
            isPlaying = false;
        } else {
            audio.play();
            isPlaying = true;
        }
        updateUI();
    }

    function updateUI() {
        if (currentTrackIndex >= 0) {
            const track = tracks[currentTrackIndex];
            trackTitle.textContent = track.title;
            trackArtist.textContent = track.composer || 'KPop Demon Hunters';
        }

        playPauseBtn.textContent = isPlaying ? '⏸' : '▶';
        renderPlaylist();
    }

    // --- Event Listeners ---
    playPauseBtn.addEventListener('click', togglePlay);

    prevBtn.addEventListener('click', () => {
        let index = currentTrackIndex - 1;
        if (index < 0) index = tracks.length - 1;
        playTrack(index);
    });

    nextBtn.addEventListener('click', () => {
        let index = currentTrackIndex + 1;
        if (index >= tracks.length) index = 0;
        playTrack(index);
    });

    audio.addEventListener('ended', () => {
        let index = currentTrackIndex + 1;
        if (index < tracks.length) {
            playTrack(index);
        } else {
            isPlaying = false;
            updateUI();
        }
    });

    audio.addEventListener('timeupdate', () => {
        if (audio.duration) {
            const progress = (audio.currentTime / audio.duration) * 100;
            progressBar.value = progress;
            currTimeEl.textContent = formatTime(audio.currentTime);
        }
    });

    audio.addEventListener('loadedmetadata', () => {
        totalTimeEl.textContent = formatTime(audio.duration);
    });

    progressBar.addEventListener('input', () => {
        if (audio.duration) {
            const time = (progressBar.value / 100) * audio.duration;
            audio.currentTime = time;
        }
    });

    volumeSlider.addEventListener('input', () => {
        audio.volume = volumeSlider.value / 100;
    });

    // Function to update the volume slider's display based on state
    function updateVolumeSliderDisplay() {
        if (isVolumeSliderVisible || isVolumeSliderLocked) {
            volumeContainer.classList.add('show-volume-slider');
        } else {
            volumeContainer.classList.remove('show-volume-slider');
        }
    }

    // Initial state: hide slider
    updateVolumeSliderDisplay();

    // Event listeners for showing/hiding the slider on hover
    volumeContainer.addEventListener('mouseenter', () => {
        if (!isVolumeSliderLocked) {
            isVolumeSliderVisible = true;
            updateVolumeSliderDisplay();
        }
    });

    volumeContainer.addEventListener('mouseleave', () => {
        if (!isVolumeSliderLocked) {
            isVolumeSliderVisible = false;
            updateVolumeSliderDisplay();
        }
    });

    volumeIcon.addEventListener('click', (event) => {
        event.stopPropagation(); // Prevent click from bubbling up to document and immediately hiding the slider
        isVolumeSliderLocked = !isVolumeSliderLocked;
        isVolumeSliderVisible = isVolumeSliderLocked; // Ensure it's visible if locked
        updateVolumeSliderDisplay();
    });

    // If the slider is locked, clicking anywhere else should unlock and hide it
    document.addEventListener('click', (event) => {
        if (isVolumeSliderLocked && !volumeContainer.contains(event.target)) {
            isVolumeSliderLocked = false;
            isVolumeSliderVisible = false; // Hide it when unlocked
            updateVolumeSliderDisplay();
        }
    });

    // Update time every second
    const updateTime = () => {
        const timeEl = document.getElementById('status-time');
        const now = new Date();
        const hours = now.getHours().toString().padStart(2, '0');
        const minutes = now.getMinutes().toString().padStart(2, '0');
        if (timeEl) timeEl.textContent = `${hours}:${minutes}`;
    };

    updateTime();
    setInterval(updateTime, 1000);

    // Load the playlist immediately so it is ready when the user opens the app
    loadPlaylist();
});
