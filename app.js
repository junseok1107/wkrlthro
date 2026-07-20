document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const profileCard = document.getElementById('profile-card');
    const editBtn = document.getElementById('edit-btn');
    const btnText = document.getElementById('btn-text');
    const themeToggle = document.getElementById('theme-toggle');
    const avatarImg = document.getElementById('avatar-img');
    const avatarUpload = document.getElementById('avatar-upload');
    const typingTextEl = document.getElementById('typing-text');

    // Editable elements (MBTI and Motto fields added!)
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
       1. LocalStorage Data Persistence
       ========================================================================== */
    const loadProfileData = () => {
        // Load text values
        Object.keys(fields).forEach(key => {
            const savedValue = localStorage.getItem(`profile_${key}`);
            if (savedValue !== null) {
                fields[key].textContent = savedValue;
            }
        });

        // Load avatar image
        const savedAvatar = localStorage.getItem('profile_avatar');
        if (savedAvatar) {
            avatarImg.src = savedAvatar;
        }

        // Load theme
        const savedTheme = localStorage.getItem('theme') || 'dark';
        document.body.setAttribute('data-theme', savedTheme);
        updateThemeIcon(savedTheme);
    };

    const saveProfileData = () => {
        Object.keys(fields).forEach(key => {
            localStorage.setItem(`profile_${key}`, fields[key].textContent.trim());
        });
    };

    /* ==========================================================================
       2. Edit Mode Toggle Logic
       ========================================================================== */
    const toggleEditMode = () => {
        isEditMode = !isEditMode;

        if (isEditMode) {
            // Enter edit mode
            profileCard.classList.add('edit-active');
            editBtn.classList.add('btn-save-active');
            btnText.textContent = '설정 저장하기';
            editBtn.querySelector('i').className = 'fa-solid fa-floppy-disk';

            // Enable editing
            Object.values(fields).forEach(field => {
                field.setAttribute('contenteditable', 'true');
            });

            // Focus on name
            fields.name.focus();
        } else {
            // Exit edit mode & save
            profileCard.classList.remove('edit-active');
            editBtn.classList.remove('btn-save-active');
            btnText.textContent = '프로필 수정하기';
            editBtn.querySelector('i').className = 'fa-solid fa-pen-to-square';

            // Disable editing
            Object.values(fields).forEach(field => {
                field.setAttribute('contenteditable', 'false');
            });

            saveProfileData();
            showToast('성공적으로 저장되었습니다!');
        }
    };

    editBtn.addEventListener('click', toggleEditMode);

    /* ==========================================================================
       3. Avatar Image Upload (Base64)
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
                localStorage.setItem('profile_avatar', base64Data);
                showToast('프로필 이미지가 업데이트되었습니다!');
            };
            reader.readAsDataURL(file);
        }
    });

    /* ==========================================================================
       4. Theme Toggle (Dark / Light)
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
        localStorage.setItem('theme', newTheme);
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
            // Deleting text
            typingTextEl.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 50; // Faster deletion
        } else {
            // Typing text
            typingTextEl.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 120; // Natural typing speed
        }

        if (!isDeleting && charIndex === currentPhrase.length) {
            // Full phrase is typed, pause before deleting
            isDeleting = true;
            typingSpeed = 2200; // Pause at the end
        } else if (isDeleting && charIndex === 0) {
            // Phrase is deleted, move to the next phrase
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            typingSpeed = 500; // Pause before typing next phrase
        }

        setTimeout(type, typingSpeed);
    };

    // Start Typing Effect
    type();

    /* ==========================================================================
       6. Interactive 3D Card Tilt Effect
       ========================================================================== */
    const handleMouseMove = (e) => {
        if (window.innerWidth < 768) {
            profileCard.style.transform = 'none';
            return;
        }

        const cardRect = profileCard.getBoundingClientRect();
        const cardWidth = cardRect.width;
        const cardHeight = cardRect.height;

        const mouseX = e.clientX - cardRect.left - cardWidth / 2;
        const mouseY = e.clientY - cardRect.top - cardHeight / 2;

        // Max 6 degrees tilt for smoother experience with floating cards
        const rotateX = -(mouseY / (cardHeight / 2)) * 6;
        const rotateY = (mouseX / (cardWidth / 2)) * 6;

        profileCard.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    };

    const handleMouseLeave = () => {
        profileCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    };

    profileCard.addEventListener('mousemove', handleMouseMove);
    profileCard.addEventListener('mouseleave', handleMouseLeave);

    /* ==========================================================================
       7. Toast Notification Utility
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
