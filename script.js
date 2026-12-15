document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lucide Icons
  if (window.lucide) {
    lucide.createIcons();
  }

  // Set Dynamic Footer Year
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 2. Mobile Menu Toggle
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');

  function toggleMobileMenu(forceClose = false) {
    if (!mobileMenuBtn || !mobileMenu) return;
    const isExpanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
    const shouldOpen = forceClose ? false : !isExpanded;

    mobileMenuBtn.setAttribute('aria-expanded', String(shouldOpen));
    mobileMenu.classList.toggle('hidden', !shouldOpen);
    if (iconOpen) iconOpen.classList.toggle('hidden', shouldOpen);
    if (iconClose) iconClose.classList.toggle('hidden', !shouldOpen);
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => toggleMobileMenu());
  }

  // 3. Smooth Scroll with Sticky Header Offset & Auto-Close Mobile Menu
  const navbarHeight = 80;
  document.querySelectorAll('.nav-scroll').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || !targetId.startsWith('#')) return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      toggleMobileMenu(true);

      const elementPosition = targetEl.getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = elementPosition - navbarHeight + 4;

      window.scrollTo({
        top: targetId === '#home' ? 0 : offsetPosition,
        behavior: 'smooth'
      });
    });
  });

  // Active Navigation Highlight on Scroll (เฉพาะหน้าที่มี sections)
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link[data-section]');

  if (sections.length > 0 && navLinks.length > 0) {
    function updateActiveNav() {
      const scrollPos = window.scrollY + 140;
      sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute('id');

        if (scrollPos >= top && scrollPos < top + height) {
          navLinks.forEach(link => {
            const isMatch = link.getAttribute('data-section') === id;
            link.classList.toggle('text-navy-800', isMatch);
            link.classList.toggle('font-semibold', isMatch);
            link.classList.toggle('text-slate-600', !isMatch);
          });
        }
      });
    }
    window.addEventListener('scroll', updateActiveNav, { passive: true });
  }

  // 4. Portfolio Category Filter (หน้า index.html)
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioCards = document.querySelectorAll('.portfolio-card');

  if (filterBtns.length > 0 && portfolioCards.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const selectedFilter = btn.getAttribute('data-filter');

        filterBtns.forEach(b => {
          const active = b === btn;
          b.classList.toggle('bg-navy-800', active);
          b.classList.toggle('text-white', active);
          b.classList.toggle('shadow-sm', active);
          b.classList.toggle('bg-slate-100', !active);
          b.classList.toggle('text-slate-600', !active);
        });

        portfolioCards.forEach(card => {
          const cardCategory = card.getAttribute('data-category');
          const shouldShow = selectedFilter === 'all' || cardCategory === selectedFilter;

          card.classList.remove('fade-in');
          if (shouldShow) {
            card.classList.remove('hidden-card');
            void card.offsetWidth;
            card.classList.add('fade-in');
          } else {
            card.classList.add('hidden-card');
          }
        });
      });
    });
  }

  // 5. Animate Skill Bars When Scrolled Into View (หน้า index.html)
  const skillBars = document.querySelectorAll('.skill-bar-fill');
  const skillsContainer = document.getElementById('skills-container');

  if (skillBars.length > 0 && skillsContainer) {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            skillBars.forEach(bar => {
              bar.style.width = bar.getAttribute('data-width');
            });
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.2 });

      observer.observe(skillsContainer);
    } else {
      skillBars.forEach(bar => {
        bar.style.width = bar.getAttribute('data-width');
      });
    }
  }

  // 6. Optional Profile Photo Local Preview (หน้า index.html)
  const uploadInput = document.getElementById('upload-avatar');
  const profileImg = document.getElementById('profile-image');
  const profilePlaceholder = document.getElementById('profile-placeholder');

  if (uploadInput && profileImg && profilePlaceholder) {
    uploadInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        profileImg.src = ev.target.result;
        profileImg.classList.remove('hidden');
        profilePlaceholder.classList.add('hidden');
      };
      reader.readAsDataURL(file);
    });
  }

  // 7. Contact Form Validation & Alert (หน้า contact.html)
  const contactForm = document.getElementById('contact-form');
  const feedbackEl = document.getElementById('form-feedback');

  if (contactForm) {
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const subjectInput = document.getElementById('subject');
    const messageInput = document.getElementById('message');

    const fields = [nameInput, emailInput, subjectInput, messageInput].filter(Boolean);

    // ลบกรอบสีแดงเมื่อผู้ใช้เริ่มพิมพ์แก้ไข
    fields.forEach(field => {
      field.addEventListener('input', () => {
        field.classList.remove('input-error');
      });
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // รีเซ็ตสถานะ error เดิม
      fields.forEach(field => field.classList.remove('input-error'));

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const subject = subjectInput.value.trim();
      const message = messageInput.value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      const missingFields = [];
      if (!name) {
        nameInput.classList.add('input-error');
        missingFields.push('ชื่อ - นามสกุล');
      }
      if (!email) {
        emailInput.classList.add('input-error');
        missingFields.push('อีเมลติดต่อกลับ');
      }
      if (!subject) {
        subjectInput.classList.add('input-error');
        missingFields.push('หัวข้อที่ติดต่อ');
      }
      if (!message) {
        messageInput.classList.add('input-error');
        missingFields.push('ข้อความ');
      }

      // ตรวจสอบว่ากรอกข้อมูลครบถ้วนหรือไม่
      if (missingFields.length > 0) {
        const errorText = `กรุณากรอกข้อมูลให้ครบถ้วน: ${missingFields.join(', ')}`;
        if (feedbackEl) {
          feedbackEl.textContent = errorText;
          feedbackEl.className = 'rounded-xl p-4 text-sm font-medium bg-red-50 text-red-700 border border-red-200 block';
        }
        alert(errorText);
        // โฟกัสช่องแรกที่ยังไม่ได้กรอก
        const firstEmpty = fields.find(f => !f.value.trim());
        if (firstEmpty) firstEmpty.focus();
        return;
      }

      // ตรวจสอบรูปแบบอีเมล
      if (!emailPattern.test(email)) {
        emailInput.classList.add('input-error');
        const emailError = 'กรุณาระบุรูปแบบอีเมลให้ถูกต้อง เช่น example@company.com';
        if (feedbackEl) {
          feedbackEl.textContent = emailError;
          feedbackEl.className = 'rounded-xl p-4 text-sm font-medium bg-red-50 text-red-700 border border-red-200 block';
        }
        alert(emailError);
        emailInput.focus();
        return;
      }

      // เมื่อกรอกข้อมูลครบถ้วนและถูกต้อง -> แสดงผล Alert ว่าส่งข้อความเสร็จสิ้น
      alert('ส่งข้อความเสร็จสิ้น');

      if (feedbackEl) {
        const safeName = name.replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const safeEmail = email.replace(/</g, '&lt;').replace(/>/g, '&gt;');
        feedbackEl.innerHTML = `ส่งข้อความเสร็จสิ้น! ขอบคุณครับคุณ <strong>${safeName}</strong> ผมจะติดต่อกลับไปที่ <strong>${safeEmail}</strong> โดยเร็วที่สุดครับ`;
        feedbackEl.className = 'rounded-xl p-4 text-sm font-medium bg-navy-50 text-navy-800 border border-navy-100 block';
      }

      contactForm.reset();
    });
  }
});
