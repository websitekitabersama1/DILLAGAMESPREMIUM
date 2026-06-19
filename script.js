document.addEventListener('DOMContentLoaded', () => {
  const anniversaryDate = "2025-01-01";
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  setupLoading();
  setupEffects();
  setupNavigation();
  setupCountdown();
  setupGameOne();
  setupPercentGame();
  setupScrambleGame();
  setupFindLetterGame();
  setupCatchHeartGame();
  setupLetter();
  setupMusicPlayer();

  function setupLoading() {
    window.addEventListener('load', () => {
      const loading = $('#loadingScreen');
      if (loading) {
        setTimeout(() => loading.classList.add('hidden'), 900);
      }
    });
  }

  function setupEffects() {
    document.addEventListener('click', event => {
      const target = event.target.closest('.btn, .choice-btn, .quiz-option, .control-btn, .playlist-item');
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
      target.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });

    const revealItems = $$('.reveal');
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      revealItems.forEach(item => observer.observe(item));
    } else {
      revealItems.forEach(item => item.classList.add('in'));
    }
  }

  function setupNavigation() {
    const hamburger = $('#hamburger');
    const navLinks = $('#navLinks');
    if (!hamburger || !navLinks) return;

    hamburger.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      hamburger.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', String(open));
    });

    $$('#navLinks a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function setupCountdown() {
    const days = $('#days');
    const hours = $('#hours');
    const minutes = $('#minutes');
    const seconds = $('#seconds');
    if (!days || !hours || !minutes || !seconds) return;

    const update = () => {
      const target = new Date(`${anniversaryDate}T00:00:00`);
      let diff = target.getTime() - Date.now();
      diff = Math.abs(diff);

      const dayValue = Math.floor(diff / 86400000);
      const hourValue = Math.floor((diff % 86400000) / 3600000);
      const minuteValue = Math.floor((diff % 3600000) / 60000);
      const secondValue = Math.floor((diff % 60000) / 1000);

      days.textContent = String(dayValue).padStart(2, '0');
      hours.textContent = String(hourValue).padStart(2, '0');
      minutes.textContent = String(minuteValue).padStart(2, '0');
      seconds.textContent = String(secondValue).padStart(2, '0');
    };

    update();
    setInterval(update, 1000);
  }

  function setupGameOne() {
    $$('[data-choice]').forEach(button => {
      button.addEventListener('click', () => {
        const result = $('#cocokResult');
        if (!result) return;
        result.textContent = button.dataset.choice === 'kamu'
          ? 'Benar! Kamu memang yang paling manis ❤️'
          : 'Hehe... tapi menurutku tetap kamu ❤️';
        result.classList.remove('show');
        void result.offsetWidth;
        result.classList.add('show');
      });
    });
  }

  function setupPercentGame() {
    const yourName = $('#yourName');
    const partnerName = $('#partnerName');
    const value = $('#percentValue');
    const fill = $('#percentFill');
    const message = $('#percentMessage');
    const calculate = $('#calculatePercent');
    const reset = $('#resetPercent');
    if (!yourName || !partnerName || !value || !fill || !message || !calculate) return;

    const messages = [
      { min: 0, max: 19, text: 'Skor ini cuma bercanda, tapi sayang tetap jalan terus ❤️' },
      { min: 20, max: 39, text: 'Ada chemistry, tinggal ditambah perhatian dan komunikasi 💗' },
      { min: 40, max: 59, text: 'Cukup kuat! Kalian cocok dan saling melengkapi 💕' },
      { min: 60, max: 79, text: 'Keren! Persenan kalian manis dan hangat banget 💞' },
      { min: 80, max: 94, text: 'Wah tinggi banget! Kalian pasangan yang spesial 💖' },
      { min: 95, max: 100, text: '100% lock! Kalian pasangan paling bucin dan serasi 💘' }
    ];

    const cleanName = name => name.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

    const calculateScore = () => {
      const nameA = cleanName(yourName.value);
      const nameB = cleanName(partnerName.value);

      if (!nameA || !nameB) {
        value.textContent = '--';
        fill.style.width = '0%';
        message.textContent = 'Isi nama kamu dan nama pasangan dulu ya ❤️';
        return;
      }

      const combined = `${nameA}&${nameB}`;
      let hash = 0;
      for (let i = 0; i < combined.length; i += 1) {
        hash = (hash * 31 + combined.charCodeAt(i)) % 9973;
      }

      const lengthBonus = Math.min(12, Math.abs(nameA.length - nameB.length));
      const score = Math.max(1, Math.min(100, (hash % 86) + lengthBonus + 14));
      const item = messages.find(row => score >= row.min && score <= row.max) || messages[messages.length - 1];

      value.textContent = String(score);
      fill.style.width = `${score}%`;
      message.textContent = `${nameA} + ${nameB} = ${score}%. ${item.text}`;
      message.classList.remove('show');
      void message.offsetWidth;
      message.classList.add('show');
    };

    const resetPercent = () => {
      yourName.value = '';
      partnerName.value = '';
      value.textContent = '--';
      fill.style.width = '0%';
      message.textContent = 'Isi kedua nama dulu ya ❤️';
      yourName.focus();
    };

    calculate.addEventListener('click', calculateScore);
    if (reset) reset.addEventListener('click', resetPercent);
    yourName.addEventListener('keydown', event => { if (event.key === 'Enter') partnerName.focus(); });
    partnerName.addEventListener('keydown', event => { if (event.key === 'Enter') calculateScore(); });
  }

  function setupScrambleGame() {
    const scrambleWords = [
      { word: 'SAYANG', clue: 'Kata manis yang paling sering buat dia tersenyum' },
      { word: 'CINTA', clue: 'Perasaan utama yang bikin hari-hari terasa lebih hangat' },
      { word: 'PELUK', clue: 'Hadiah virtual paling nyaman pas lagi kangen' },
      { word: 'SENYUM', clue: 'Ekspresi favorit yang bikin suasana langsung cerah' },
      { word: 'RINDU', clue: 'Perasaan kecil yang datang pas lagi nggak ketemu' },
      { word: 'BAHAGIA', clue: 'Suasana hati yang muncul kalau lagi bareng dia' }
    ];

    const indexEl = $('#scrambleIndex');
    const clueEl = $('#scrambleClue');
    const lettersEl = $('#scrambleLetters');
    const answerEl = $('#scrambleAnswer');
    const feedback = $('#scrambleFeedback');
    const check = $('#checkScramble');
    const next = $('#nextScramble');
    const shuffle = $('#shuffleScramble');
    if (!indexEl || !clueEl || !lettersEl || !answerEl || !feedback || !check || !next || !shuffle) return;

    let current = 0;
    let letters = [];
    let answer = [];

    const shuffleLetters = word => {
      const shuffled = word.split('').sort(() => Math.random() - 0.5);
      if (shuffled.join('') === word && shuffled.length > 1) {
        const temp = shuffled[0];
        shuffled[0] = shuffled[1];
        shuffled[1] = temp;
      }
      return shuffled;
    };

    const renderLetterButtons = () => {
      lettersEl.innerHTML = '';
      letters.forEach((letter, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'scramble-tile';
        button.textContent = letter;
        button.addEventListener('click', () => {
          answer.push(letters.splice(index, 1)[0]);
          renderLetterButtons();
          renderAnswerButtons();
        });
        lettersEl.appendChild(button);
      });
    };

    const renderAnswerButtons = () => {
      answerEl.innerHTML = '';
      answer.forEach((letter, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'answer-tile';
        button.textContent = letter;
        button.addEventListener('click', () => {
          letters.push(answer.splice(index, 1)[0]);
          renderLetterButtons();
          renderAnswerButtons();
        });
        answerEl.appendChild(button);
      });
    };

    const render = () => {
      const item = scrambleWords[current];
      letters = shuffleLetters(item.word);
      answer = [];
      indexEl.textContent = String(current + 1);
      clueEl.textContent = item.clue;
      feedback.textContent = '';
      next.hidden = true;
      renderLetterButtons();
      renderAnswerButtons();
    };

    check.addEventListener('click', () => {
      if (answer.join('') === scrambleWords[current].word) {
        feedback.textContent = 'Berhasil! Susunan kata kamu manis banget ❤️';
        feedback.classList.remove('show');
        void feedback.offsetWidth;
        feedback.classList.add('show');
        next.hidden = current === scrambleWords.length - 1;
        if (current === scrambleWords.length - 1) {
          createConfetti();
          lettersEl.innerHTML = '<div class="scramble-final">Semua kata sayang berhasil dirakit ❤️</div>';
          answerEl.innerHTML = '';
          check.disabled = true;
          shuffle.disabled = true;
        }
        return;
      }

      feedback.textContent = 'Belum pas. Coba pindahkan hurufnya sampai jadi kata yang benar ❤️';
      feedback.classList.remove('show');
      void feedback.offsetWidth;
      feedback.classList.add('show');
    });

    next.addEventListener('click', () => {
      if (current < scrambleWords.length - 1) {
        current += 1;
        render();
      }
    });

    shuffle.addEventListener('click', () => {
      letters = shuffleLetters(scrambleWords[current].word);
      answer = [];
      feedback.textContent = '';
      renderLetterButtons();
      renderAnswerButtons();
    });

    render();
  }

  function setupFindLetterGame() {
    const grid = $('#letterCards');
    const result = $('#findLetterResult');
    const reset = $('#resetFindLetter');
    if (!grid) return;

    let secret = 0;

    const init = () => {
      secret = Math.floor(Math.random() * 12);
      grid.innerHTML = '';
      if (result) result.textContent = '';

      for (let i = 0; i < 12; i += 1) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'letter-card';
        card.innerHTML = '<span class="card-back">💌</span><span class="card-front">💖 Surat Cinta Rahasia</span>';
        card.addEventListener('click', () => {
          if (card.classList.contains('revealed')) return;
          card.classList.add('revealed');

          if (i === secret) {
            if (result) result.textContent = 'Selamat! Kamu menemukan surat cintaku ❤️';
            $$('.letter-card', grid).forEach(item => item.disabled = true);
            createConfetti();
            return;
          }

          card.querySelector('.card-front').textContent = '💌 Bukan ini';
        });
        grid.appendChild(card);
      }
    };

    if (reset) reset.addEventListener('click', init);
    init();
  }

  function setupCatchHeartGame() {
    const start = $('#startCatch');
    const field = $('#catchField');
    const basket = $('#catchBasket');
    const scoreEl = $('#catchScore');
    const timeEl = $('#catchTime');
    const result = $('#catchResult');
    if (!start || !field || !basket || !scoreEl || !timeEl) return;

    const state = {
      running: false,
      score: 0,
      timeLeft: 30,
      threshold: 15,
      hearts: [],
      raf: 0,
      last: 0,
      spawn: 0
    };

    const moveBasket = clientX => {
      if (!state.running) return;
      const rect = field.getBoundingClientRect();
      const width = basket.offsetWidth;
      const x = clientX - rect.left;
      const clamped = Math.max(width / 2, Math.min(rect.width - width / 2, x));
      basket.style.left = `${clamped}px`;
    };

    const spawnHeart = () => {
      const heart = document.createElement('div');
      heart.className = 'falling-heart';
      heart.textContent = '❤️';
      const size = 26 + Math.random() * 18;
      heart.style.fontSize = `${size}px`;
      const x = Math.random() * Math.max(1, field.clientWidth - size);
      heart.style.left = `${x}px`;
      heart.style.top = '-48px';
      field.appendChild(heart);

      state.hearts.push({
        el: heart,
        x,
        y: -48,
        vx: (Math.random() - 0.5) * 90,
        vy: 125 + Math.random() * 145,
        rot: Math.random() * 360,
        size
      });
    };

    const endGame = won => {
      state.running = false;
      cancelAnimationFrame(state.raf);
      timeEl.textContent = '0';
      result.textContent = won
        ? 'Kamu berhasil menang! Hadiahnya pelukan virtual 🤗❤️'
        : `Waktu habis! Skor kamu ${state.score}. Ayo coba lagi, cintaku masih banyak ❤️`;
      if (won) createConfetti();
    };

    const update = now => {
      if (!state.running) return;

      const dt = Math.min((now - state.last) / 1000, 0.05);
      state.last = now;
      state.timeLeft -= dt;

      if (state.timeLeft <= 0) {
        endGame(false);
        return;
      }

      if (now - state.spawn > 650) {
        spawnHeart();
        state.spawn = now;
      }

      const basketRect = basket.getBoundingClientRect();

      for (let i = state.hearts.length - 1; i >= 0; i -= 1) {
        const item = state.hearts[i];
        item.y += item.vy * dt;
        item.x += item.vx * dt;
        item.rot += 3 * dt;
        item.el.style.transform = `translate(${item.x}px, ${item.y}px) rotate(${item.rot}deg)`;

        if (item.y > field.clientHeight) {
          item.el.remove();
          state.hearts.splice(i, 1);
          continue;
        }

        const heartRect = item.el.getBoundingClientRect();
        if (rectsOverlap(heartRect, basketRect)) {
          state.score += 1;
          scoreEl.textContent = String(state.score);
          item.el.remove();
          state.hearts.splice(i, 1);

          if (state.score >= state.threshold) {
            endGame(true);
            return;
          }
        }
      }

      timeEl.textContent = String(Math.ceil(state.timeLeft));
      state.raf = requestAnimationFrame(update);
    };

    start.addEventListener('click', () => {
      cancelAnimationFrame(state.raf);
      $$('.falling-heart', field).forEach(heart => heart.remove());
      state.running = true;
      state.score = 0;
      state.timeLeft = 30;
      state.hearts = [];
      state.last = performance.now();
      state.spawn = 0;
      scoreEl.textContent = '0';
      timeEl.textContent = '30';
      result.textContent = '';
      basket.style.left = '50%';
      state.raf = requestAnimationFrame(update);
    });

    field.addEventListener('pointermove', event => moveBasket(event.clientX));
    field.addEventListener('touchmove', event => {
      if (event.touches[0]) moveBasket(event.touches[0].clientX);
    }, { passive: true });
  }

  function rectsOverlap(a, b) {
    return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
  }

  function setupLetter() {
    const envelope = $('#envelope');
    const textEl = $('#letterText');
    const letterText = `Halo Sayangku ❤️

Terima kasih sudah hadir dalam hidupku.

Terima kasih sudah menjadi alasan aku tersenyum setiap hari.

Bersamamu aku belajar arti kenyamanan, kebahagiaan, dan ketulusan.

Aku mungkin tidak sempurna, tetapi aku akan selalu berusaha memberikan yang terbaik untukmu.

Semoga kita bisa terus bersama, melewati semua cerita dan mimpi yang akan datang.

Aku mencintaimu hari ini, besok, dan seterusnya.

❤️ Dari seseorang yang selalu menyayangimu ❤️`;

    if (!envelope || !textEl) return;

    let opened = false;
    let typing = false;

    const openLetter = () => {
      if (opened) return;
      opened = true;
      envelope.classList.add('open');
      envelope.setAttribute('aria-expanded', 'true');

      setTimeout(() => {
        if (typing) return;
        typing = true;
        typeWriter(letterText, textEl, 24);
      }, 520);
    };

    envelope.addEventListener('click', openLetter);
    envelope.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openLetter();
      }
    });
  }

  function typeWriter(text, element, speed) {
    let index = 0;
    const tick = () => {
      element.textContent = text.slice(0, index);
      index += 1;
      if (index <= text.length) setTimeout(tick, speed);
    };
    tick();
  }

  function setupMusicPlayer() {
    const playlist = [
      {
        title: 'Lebih Dari Indah',
        artist: 'Nikita Willy',
        audio: 'file:///D:/FADILLAH%20GAMES/Lebih%20Dari%20Indah%20(1).mp3'
      },
      {
        title: 'Titik Nadir',
        artist: 'KAHITNA',
        audio: 'file:///D:/FADILLAH%20GAMES/KAHITNA%20-%20Titik%20Nadir%20(Official%20Lyric%20Video)%20(1).mp3'
      },
      {
        title: 'Biar Gendut Tetap Kucinta',
        artist: 'Happy Asmara',
        audio: 'file:///D:/FADILLAH%20GAMES/Happy%20Asmara%20-%20Biar%20Gendut%20Tetap%20Kucinta%20_%20Dangdut%20[OFFICIAL]%20(1).mp3'
      },
      {
        title: 'Mangu',
        artist: 'Charita Utami',
        audio: 'file:///D:/FADILLAH%20GAMES/Fourtwnty%20-%20Mangu%20ft.%20Charita%20Utami%20(%20Official%20Audio%20)%20-%20Fourtwnty%20Music%20(1).mp3'
      },
      {
        title: 'Bulan Bintang, Garis Menyilang',
        artist: 'Wijaya 80 feat Sal Priadi',
        audio: 'file:///D:/FADILLAH%20GAMES/Bulan%20Bintang,%20Garis%20Menyilang%20-%20Wijaya%2080%20feat%20Sal%20Priadi%20Lirik%20Lagu%20-%20Indolirik.mp3'
      },
      {
        title: 'Sampai Menutup Mata',
        artist: 'Acha Septriasa',
        audio: 'file:///D:/FADILLAH%20GAMES/Acha%20Septriasa%20-%20Sampai%20Menutup%20Mata%20(Lirik%20Video)%20(1).mp3'
      }
    ];

    const audio = $('#audioPlayer');
    const cover = $('#musicCover');
    const title = $('#trackTitle');
    const artist = $('#trackArtist');
    const playBtn = $('#playBtn');
    const prevBtn = $('#prevBtn');
    const nextBtn = $('#nextBtn');
    const shuffleBtn = $('#shuffleBtn');
    const repeatBtn = $('#repeatBtn');
    const progress = $('#progressRange');
    const currentTime = $('#currentTime');
    const duration = $('#duration');
    const volume = $('#volumeRange');
    const equalizer = $('#equalizer');
    const playlistEl = $('#playlist');
    const hint = $('#musicHint');

    if (!audio || !cover || !title || !artist || !playBtn || !prevBtn || !nextBtn || !progress || !currentTime || !duration || !playlistEl) return;

    let current = 0;
    let playing = false;
    let shuffle = false;
    let repeat = false;

    const icons = ['💖', '💘', '💕', '💌', '🎵', '✨'];
    const gradients = [
      ['#ff69b4', '#8a2be2'],
      ['#ff8fab', '#4c1d95'],
      ['#f472b6', '#7c3aed'],
      ['#fb7185', '#581c87'],
      ['#c084fc', '#db2777'],
      ['#f9a8d4', '#6d28d9']
    ];

    const renderPlaylist = () => {
      playlistEl.innerHTML = '';
      playlist.forEach((song, index) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'playlist-item';
        item.innerHTML = `
          <span class="playlist-cover">${index + 1}</span>
          <span class="playlist-info"><strong>${song.title}</strong><small>${song.artist}</small></span>
          <span class="playlist-duration">♫</span>
        `;
        item.addEventListener('click', () => loadSong(index, true));
        playlistEl.appendChild(item);
      });
      updateActivePlaylist();
    };

    const updateActivePlaylist = () => {
      $$('.playlist-item', playlistEl).forEach((item, index) => {
        item.classList.toggle('active', index === current);
      });
    };

    const updateCover = index => {
      const [c1, c2] = gradients[index % gradients.length];
      cover.style.setProperty('--c1', c1);
      cover.style.setProperty('--c2', c2);
      const icon = $('span', cover);
      if (icon) icon.textContent = icons[index % icons.length];
    };

    const loadSong = (index, autoplay = false) => {
      current = (index + playlist.length) % playlist.length;
      const song = playlist[current];
      audio.src = song.audio;
      audio.load();
      title.textContent = song.title;
      artist.textContent = song.artist;
      progress.value = '0';
      currentTime.textContent = '0:00';
      duration.textContent = '0:00';
      updateCover(current);
      updateActivePlaylist();
      if (hint) hint.textContent = 'Lagu siap diputar.';
      if (autoplay) playMusic();
    };

    const playMusic = () => {
      if (!audio.src) loadSong(current, false);
      audio.play()
        .then(() => {
          playing = true;
          updatePlayButton();
          if (hint) hint.textContent = 'Sedang memutar playlist cinta...';
        })
        .catch(() => {
          playing = false;
          updatePlayButton();
          if (hint) hint.textContent = 'Audio lokal belum bisa diputar. Periksa link audio di playlist.';
        });
    };

    const pauseMusic = () => {
      audio.pause();
      playing = false;
      updatePlayButton();
      if (hint) hint.textContent = 'Musik dijeda sebentar ❤️';
    };

    const updatePlayButton = () => {
      playBtn.textContent = playing ? '⏸️' : '▶️';
      equalizer.classList.toggle('paused', !playing);
    };

    const nextSong = () => {
      if (shuffle && playlist.length > 1) {
        let next = current;
        while (next === current) next = Math.floor(Math.random() * playlist.length);
        loadSong(next, true);
        return;
      }
      loadSong(current + 1, true);
    };

    const prevSong = () => loadSong(current - 1, true);

    const formatTime = seconds => {
      if (!Number.isFinite(seconds)) return '0:00';
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins}:${String(secs).padStart(2, '0')}`;
    };

    const updateProgress = () => {
      if (!Number.isFinite(audio.duration)) return;
      progress.value = String((audio.currentTime / audio.duration) * 1000);
      currentTime.textContent = formatTime(audio.currentTime);
      duration.textContent = formatTime(audio.duration);
    };

    renderPlaylist();
    loadSong(0, false);
    updatePlayButton();

    playBtn.addEventListener('click', () => playing ? pauseMusic() : playMusic());
    nextBtn.addEventListener('click', nextSong);
    prevBtn.addEventListener('click', prevSong);

    shuffleBtn.addEventListener('click', () => {
      shuffle = !shuffle;
      shuffleBtn.classList.toggle('active', shuffle);
      shuffleBtn.setAttribute('aria-pressed', String(shuffle));
      if (hint) hint.textContent = shuffle ? 'Shuffle aktif ❤️' : 'Shuffle mati ❤️';
    });

    repeatBtn.addEventListener('click', () => {
      repeat = !repeat;
      repeatBtn.classList.toggle('active', repeat);
      repeatBtn.setAttribute('aria-pressed', String(repeat));
      if (hint) hint.textContent = repeat ? 'Repeat aktif ❤️' : 'Repeat mati ❤️';
    });

    progress.addEventListener('input', () => {
      if (!Number.isFinite(audio.duration)) return;
      audio.currentTime = (Number(progress.value) / 1000) * audio.duration;
    });

    volume.addEventListener('input', () => {
      audio.volume = Number(volume.value);
    });

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('loadedmetadata', updateProgress);
    audio.addEventListener('ended', () => {
      if (repeat) {
        audio.currentTime = 0;
        playMusic();
      } else {
        nextSong();
      }
    });

    audio.addEventListener('error', () => {
      if (hint) hint.textContent = 'File audio tidak ditemukan. Ganti link audio di playlist.';
      updatePlayButton();
    });
  }

  function createConfetti() {
    const colors = ['#ff69b4', '#ffd6ea', '#8a2be2', '#ffffff', '#ffcc00'];
    for (let i = 0; i < 90; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti';
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = `${Math.random() * 0.45}s`;
      piece.style.animationDuration = `${2.2 + Math.random() * 1.8}s`;
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 4500);
    }
  }
});
