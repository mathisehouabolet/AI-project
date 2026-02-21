/**
 * VibeCode Music — Lecteur audio inspiré Spotify
 * Gestion : play/pause, progression, playlist, localStorage
 */

(function () {
  'use strict';

  // ========== PLAYLIST (tableau JS) ==========
  // Vous pouvez remplacer les URLs par vos propres fichiers audio (mp3, ogg, etc.)
  const PLAYLIST = [
    {
      id: 1,
      title: 'SoundHelix Song 1',
      artist: 'SoundHelix',
      cover: 'https://picsum.photos/200/200?random=1',
      src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
    },
    {
      id: 2,
      title: 'SoundHelix Song 2',
      artist: 'SoundHelix',
      cover: 'https://picsum.photos/200/200?random=2',
      src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
    },
    {
      id: 3,
      title: 'SoundHelix Song 3',
      artist: 'SoundHelix',
      cover: 'https://picsum.photos/200/200?random=3',
      src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
    },
    {
      id: 4,
      title: 'SoundHelix Song 4',
      artist: 'SoundHelix',
      cover: 'https://picsum.photos/200/200?random=4',
      src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3'
    },
    {
      id: 5,
      title: 'SoundHelix Song 5',
      artist: 'SoundHelix',
      cover: 'https://picsum.photos/200/200?random=5',
      src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3'
    },
    {
      id: 6,
      title: 'SoundHelix Song 6',
      artist: 'SoundHelix',
      cover: 'https://picsum.photos/200/200?random=6',
      src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3'
    }
  ];

  // Clé localStorage pour la dernière piste jouée
  const STORAGE_KEY = 'vibecode_last_track';

  // ========== ÉLÉMENTS DOM ==========
  const audio = document.getElementById('audio');
  const btnPlay = document.getElementById('btnPlay');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  const progressBar = document.getElementById('progressBar');
  const progressFilled = document.getElementById('progressFilled');
  const timeCurrent = document.getElementById('timeCurrent');
  const timeTotal = document.getElementById('timeTotal');
  const playerCover = document.getElementById('playerCover');
  const playerTitle = document.getElementById('playerTitle');
  const playerArtist = document.getElementById('playerArtist');
  const playerTrackInfo = document.querySelector('.player__track-info');
  const albumsGrid = document.getElementById('albumsGrid');

  // ========== ÉTAT ==========
  let currentIndex = 0;
  let isPlaying = false;

  // ========== UTILITAIRES ==========
  /**
   * Formate les secondes en "m:ss"
   */
  function formatTime(seconds) {
    if (!isFinite(seconds) || isNaN(seconds) || seconds < 0) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  /**
   * Sauvegarde l'index de la piste en cours dans localStorage
   */
  function saveLastTrack() {
    try {
      localStorage.setItem(STORAGE_KEY, String(currentIndex));
    } catch (e) {
      console.warn('localStorage non disponible:', e);
    }
  }

  /**
   * Récupère la dernière piste sauvegardée (bonus)
   */
  function loadLastTrack() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        const index = parseInt(saved, 10);
        if (index >= 0 && index < PLAYLIST.length) {
          currentIndex = index;
        }
      }
    } catch (e) {
      console.warn('localStorage non disponible:', e);
    }
  }

  // ========== MISE À JOUR DE L'INTERFACE ==========
  /**
   * Met à jour les infos affichées dans le lecteur (titre, artiste, pochette)
   */
  function updatePlayerInfo(track, animate) {
    if (!track) return;
    playerTitle.textContent = track.title;
    playerArtist.textContent = track.artist;
    playerCover.src = track.cover;
    playerCover.alt = track.title;

    if (animate) {
      playerTrackInfo.classList.remove('animate');
      void playerTrackInfo.offsetWidth;
      playerTrackInfo.classList.add('animate');
    }
  }

  /**
   * Met à jour la barre de progression et les temps
   */
  function updateProgress() {
    const current = audio.currentTime;
    const duration = audio.duration;
    if (!isFinite(duration) || duration <= 0) return;
    const percent = (current / duration) * 100;
    progressFilled.style.width = percent + '%';
    timeCurrent.textContent = formatTime(current);
    timeTotal.textContent = formatTime(duration);
  }

  /**
   * Met à jour le bouton play/pause (icône et classe)
   */
  function updatePlayButton() {
    if (isPlaying) {
      btnPlay.textContent = '⏸';
      btnPlay.classList.add('playing');
      btnPlay.setAttribute('aria-label', 'Pause');
    } else {
      btnPlay.textContent = '▶';
      btnPlay.classList.remove('playing');
      btnPlay.setAttribute('aria-label', 'Lecture');
    }
  }

  /**
   * Met à jour la carte album en cours (classe .playing)
   */
  function updatePlayingCard() {
    const cards = albumsGrid.querySelectorAll('.album-card');
    cards.forEach((card, i) => {
      card.classList.toggle('playing', i === currentIndex);
    });
  }

  // ========== CHARGEMENT ET LECTURE ==========
  /**
   * Charge et joue la piste à l'index donné
   */
  function loadTrack(index) {
    if (index < 0 || index >= PLAYLIST.length) return;
    currentIndex = index;
    const track = PLAYLIST[currentIndex];

    audio.src = track.src;
    audio.load();
    updatePlayerInfo(track, true);
    updatePlayingCard();
    saveLastTrack();

    // Animation sur la carte correspondante
    const cards = albumsGrid.querySelectorAll('.album-card');
    const card = cards[currentIndex];
    if (card) {
      card.classList.remove('animate');
      void card.offsetWidth;
      card.classList.add('animate');
    }

    audio.play().then(function () {
      isPlaying = true;
      updatePlayButton();
    }).catch(function (err) {
      console.warn('Lecture impossible:', err);
      isPlaying = false;
      updatePlayButton();
    });
  }

  /**
   * Joue ou met en pause
   */
  function togglePlay() {
    if (!audio.src) {
      loadTrack(currentIndex);
      return;
    }
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    isPlaying = !isPlaying;
    updatePlayButton();
  }

  /**
   * Piste précédente
   */
  function prevTrack() {
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      updateProgress();
      return;
    }
    const nextIndex = currentIndex - 1;
    if (nextIndex >= 0) {
      loadTrack(nextIndex);
    } else {
      audio.currentTime = 0;
      updateProgress();
    }
  }

  /**
   * Piste suivante
   */
  function nextTrack() {
    const nextIndex = currentIndex + 1;
    if (nextIndex < PLAYLIST.length) {
      loadTrack(nextIndex);
    } else {
      audio.pause();
      audio.currentTime = 0;
      isPlaying = false;
      updatePlayButton();
      updateProgress();
    }
  }

  /**
   * Déplace la lecture au pourcentage cliqué sur la barre de progression
   */
  function seekToPercent(percent) {
    const duration = audio.duration;
    if (!isFinite(duration)) return;
    audio.currentTime = (percent / 100) * duration;
    updateProgress();
  }

  // ========== GÉNÉRATION DU DOM DES ALBUMS ==========
  /**
   * Construit les cartes d'albums à partir de la playlist
   */
  function renderAlbums() {
    albumsGrid.innerHTML = '';
    PLAYLIST.forEach(function (track, index) {
      const card = document.createElement('div');
      card.className = 'album-card' + (index === currentIndex ? ' playing' : '');
      card.setAttribute('data-index', index);
      card.innerHTML =
        '<div class="album-card__cover-wrap">' +
          '<img class="album-card__cover" src="' + escapeHtml(track.cover) + '" alt="' + escapeHtml(track.title) + '">' +
        '</div>' +
        '<div class="album-card__title">' + escapeHtml(track.title) + '</div>' +
        '<div class="album-card__artist">' + escapeHtml(track.artist) + '</div>';
      card.addEventListener('click', function () {
        if (parseInt(card.getAttribute('data-index'), 10) === currentIndex) {
          togglePlay();
        } else {
          loadTrack(index);
        }
      });
      albumsGrid.appendChild(card);
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // ========== ÉVÉNEMENTS ==========
  btnPlay.addEventListener('click', togglePlay);
  btnPrev.addEventListener('click', prevTrack);
  btnNext.addEventListener('click', nextTrack);

  audio.addEventListener('timeupdate', updateProgress);
  audio.addEventListener('loadedmetadata', function () {
    timeTotal.textContent = formatTime(audio.duration);
    updateProgress();
  });
  audio.addEventListener('ended', nextTrack);
  audio.addEventListener('play', function () {
    isPlaying = true;
    updatePlayButton();
  });
  audio.addEventListener('pause', function () {
    isPlaying = false;
    updatePlayButton();
  });

  // Clic sur la barre de progression pour seek
  progressBar.addEventListener('click', function (e) {
    const rect = progressBar.getBoundingClientRect();
    const percent = ((e.clientX - rect.left) / rect.width) * 100;
    seekToPercent(Math.max(0, Math.min(100, percent)));
  });

  // Accessibilité : clavier sur la barre de progression
  progressBar.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') {
      seekToPercent(parseFloat(progressFilled.style.width || '0') - 5);
      e.preventDefault();
    } else if (e.key === 'ArrowRight') {
      seekToPercent(parseFloat(progressFilled.style.width || '0') + 5);
      e.preventDefault();
    }
  });

  // Navigation par pages (sidebar)
  document.querySelectorAll('.nav-link').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      document.querySelectorAll('.nav-link').forEach(function (l) { l.classList.remove('active'); });
      link.classList.add('active');
      // Ici on pourrait afficher différentes sections (Accueil / Rechercher / Bibliothèque)
    });
  });

  // ========== INITIALISATION ==========
  loadLastTrack();
  renderAlbums();
  updatePlayerInfo(PLAYLIST[currentIndex], false);
  updatePlayingCard();
  updatePlayButton();
  timeCurrent.textContent = '0:00';
  timeTotal.textContent = '0:00';
})();
