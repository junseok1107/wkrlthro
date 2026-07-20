document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const profileCard = document.getElementById('profile-card');
    const editBtn = document.getElementById('edit-btn');
    const btnText = document.getElementById('btn-text');
    const themeToggle = document.getElementById('theme-toggle');
    const avatarImg = document.getElementById('avatar-img');
    const avatarUpload = document.getElementById('avatar-upload');
    const typingTextEl = document.getElementById('typing-text');
    const starsContainer = document.getElementById('stars-container');
    const glow1 = document.getElementById('glow-1');
    const glow2 = document.getElementById('glow-2');

    // Editable elements
    const fields = {
        name: document.getElementById('profile-name'),
        grade: document.getElementById('profile-grade'),
        mbti: document.getElementById('profile-mbti'),
        hobby: document.getElementById('profile-hobby'),
        motto: document.getElementById('profile-motto'),
        likes: document.getElementById('profile-likes'),
        dislikes: document.getElementById('profile-dislikes')
    };

    let isEditMode = false;

    /* ==========================================================================
       0. Safe Storage Fallback (크롬/에지 로컬 file:/// 보안 에러 방지)
       ========================================================================== */
    const storage = (() => {
        try {
            const testKey = '__storage_test__';
            window.localStorage.setItem(testKey, testKey);
            window.localStorage.removeItem(testKey);
            return window.localStorage;
        } catch (e) {
            console.warn("로컬 스토리지에 액세스할 수 없어 임시 메모리 저장소를 사용합니다. (로컬 파일 실행 보안 정책 때문일 수 있습니다.)");
            const memoryStorage = {};
            return {
                getItem: (key) => memoryStorage[key] !== undefined ? memoryStorage[key] : null,
                setItem: (key, value) => { memoryStorage[key] = String(value); },
                removeItem: (key) => { delete memoryStorage[key]; }
            };
        }
    })();

    /* ==========================================================================
       1. Data Persistence (Using Safe Storage Helper)
       ========================================================================== */
    const loadProfileData = () => {
        Object.keys(fields).forEach(key => {
            const savedValue = storage.getItem(`profile_${key}`);
            if (savedValue !== null) {
                fields[key].textContent = savedValue;
            }
        });

        const savedAvatar = storage.getItem('profile_avatar');
        if (savedAvatar) {
            avatarImg.src = savedAvatar;
        }

        const savedTheme = storage.getItem('theme') || 'dark';
        document.body.setAttribute('data-theme', savedTheme);
        updateThemeIcon(savedTheme);
    };

    const saveProfileData = () => {
        Object.keys(fields).forEach(key => {
            storage.setItem(`profile_${key}`, fields[key].textContent.trim());
        });
    };

    /* ==========================================================================
       2. Edit Mode Toggle Logic
       ========================================================================== */
    const toggleEditMode = () => {
        isEditMode = !isEditMode;

        if (isEditMode) {
            profileCard.classList.add('edit-active');
            editBtn.classList.add('btn-save-active');
            btnText.textContent = '설정 저장하기';
            editBtn.querySelector('i').className = 'fa-solid fa-floppy-disk';

            Object.values(fields).forEach(field => {
                field.setAttribute('contenteditable', 'true');
            });

            fields.name.focus();
        } else {
            profileCard.classList.remove('edit-active');
            editBtn.classList.remove('btn-save-active');
            btnText.textContent = '프로필 수정하기';
            editBtn.querySelector('i').className = 'fa-solid fa-pen-to-square';

            Object.values(fields).forEach(field => {
                field.setAttribute('contenteditable', 'false');
            });

            saveProfileData();
            showToast('성공적으로 저장되었습니다!');
        }
    };

    editBtn.addEventListener('click', toggleEditMode);

    /* ==========================================================================
       3. Avatar Image Upload
       ========================================================================== */
    avatarUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                alert('이미지 크기는 2MB 이하여야 합니다.');
                return;
            }

            const reader = new FileReader();
            reader.onload = (event) => {
                const base64Data = event.target.result;
                avatarImg.src = base64Data;
                storage.setItem('profile_avatar', base64Data);
                showToast('프로필 이미지가 업데이트되었습니다!');
            };
            reader.readAsDataURL(file);
        }
    });

    /* ==========================================================================
       4. Theme Toggle
       ========================================================================== */
    const updateThemeIcon = (theme) => {
        const icon = themeToggle.querySelector('i');
        if (theme === 'light') {
            icon.className = 'fa-solid fa-sun';
        } else {
            icon.className = 'fa-solid fa-moon';
        }
    };

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.body.getAttribute('data-theme') || 'dark';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.body.setAttribute('data-theme', newTheme);
        storage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    });

    /* ==========================================================================
       5. Typing Effect for Main Title
       ========================================================================== */
    const phrases = [
        "Welcome to my creative workspace",
        "Hello! Nice to meet you",
        "오늘 하루도 즐겁고 힘차게!",
        "꾸준함은 모든 것을 이깁니다"
    ];
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    const type = () => {
        const currentPhrase = phrases[phraseIndex];
        
        if (isDeleting) {
            typingTextEl.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 50;
        } else {
            typingTextEl.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 120;
        }

        if (!isDeleting && charIndex === currentPhrase.length) {
            isDeleting = true;
            typingSpeed = 2200;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            typingSpeed = 500;
        }

        setTimeout(type, typingSpeed);
    };

    type();

    /* ==========================================================================
       6. Particle Starry Background Generation
       ========================================================================== */
    const createBackgroundStars = () => {
        const starCount = 45;
        for (let i = 0; i < starCount; i++) {
            const star = document.createElement('div');
            star.className = 'star';
            
            const size = Math.random() * 2.5 + 1;
            const left = Math.random() * 100;
            const top = Math.random() * 100;
            const duration = Math.random() * 4 + 3;
            const maxOpacity = Math.random() * 0.7 + 0.3;
            
            Object.assign(star.style, {
                width: `${size}px`,
                height: `${size}px`,
                left: `${left}%`,
                top: `${top}%`,
                '--duration': `${duration}s`,
                '--max-opacity': maxOpacity
            });
            
            starsContainer.appendChild(star);
        }
    };
    
    createBackgroundStars();

    /* ==========================================================================
       7. Interactive Mouse effects
       ========================================================================== */
    let lastSparkleTime = 0;

    const createSparkle = (x, y) => {
        const now = Date.now();
        if (now - lastSparkleTime < 35) return;
        lastSparkleTime = now;

        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';

        const size = Math.random() * 8 + 6;
        const duration = Math.random() * 0.6 + 0.5;
        
        const colors = ['#8b5cf6', '#3b82f6', '#10b981', '#ec4899', '#f59e0b'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];

        Object.assign(sparkle.style, {
            left: `${x}px`,
            top: `${y}px`,
            width: `${size}px`,
            height: `${size}px`,
            '--sparkle-color': randomColor,
            '--duration': `${duration}s`
        });

        document.body.appendChild(sparkle);

        setTimeout(() => sparkle.remove(), duration * 1000);
    };

    const handleGlobalMouseMove = (e) => {
        createSparkle(e.pageX, e.pageY);

        if (window.innerWidth >= 768) {
            const xPercent = (e.clientX / window.innerWidth - 0.5) * 80;
            const yPercent = (e.clientY / window.innerHeight - 0.5) * 80;
            
            glow1.style.transform = `translate(${xPercent}px, ${yPercent}px)`;
            glow2.style.transform = `translate(${-xPercent}px, ${-yPercent}px)`;
        }
    };

    const handleCardMouseMove = (e) => {
        if (window.innerWidth < 768) {
            profileCard.style.transform = 'none';
            return;
        }

        const cardRect = profileCard.getBoundingClientRect();
        const cardWidth = cardRect.width;
        const cardHeight = cardRect.height;

        const mouseX = e.clientX - cardRect.left - cardWidth / 2;
        const mouseY = e.clientY - cardRect.top - cardHeight / 2;

        const rotateX = -(mouseY / (cardHeight / 2)) * 6;
        const rotateY = (mouseX / (cardWidth / 2)) * 6;

        profileCard.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    };

    const handleCardMouseLeave = () => {
        profileCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);
    profileCard.addEventListener('mousemove', handleCardMouseMove);
    profileCard.addEventListener('mouseleave', handleCardMouseLeave);

    /* ==========================================================================
       8. Toast Notification Utility
       ========================================================================== */
    const showToast = (message) => {
        const oldToast = document.querySelector('.toast-notification');
        if (oldToast) oldToast.remove();

        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${message}</span>`;
        
        Object.assign(toast.style, {
            position: 'fixed',
            bottom: '30px',
            left: '50%',
            transform: 'translateX(-50%) translateY(20px)',
            backgroundColor: '#10b981',
            color: 'white',
            padding: '0.8rem 1.8rem',
            borderRadius: '50px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 10px 25px rgba(16, 185, 129, 0.4)',
            zIndex: '9999',
            opacity: '0',
            transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
            fontSize: '0.95rem',
            fontWeight: '600'
        });

        document.body.appendChild(toast);

        requestAnimationFrame(() => {
            toast.style.transform = 'translateX(-50%) translateY(0)';
            toast.style.opacity = '1';
        });

        setTimeout(() => {
            toast.style.transform = 'translateX(-50%) translateY(20px)';
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 400);
        }, 2500);
    };

    // Initialize Page
    loadProfileData();
});
