// Main Application Controller
class PortfolioApp {
    constructor() {
        this.currentSection = 'home';
        this.isSoundOn = true;
        this.theme = 'dark';
        this.waitForCMSData();
    }

    waitForCMSData() {
        const checkData = setInterval(() => {
            if (window.cmsLoader && window.cmsLoader.data.site) {
                clearInterval(checkData);
                this.initAfterCMS();
            }
        }, 100);
    }

    initAfterCMS() {
        this.setupEventListeners();
        this.setupScrollAnimations();
        this.setupTypewriter();
    }

    setupEventListeners() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = link.getAttribute('data-scroll');
                this.navigateToSection(target);
            });
        });

        document.getElementById('soundToggle').addEventListener('click', () => {
            this.toggleSound();
        });

        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        document.querySelector('.quantum-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });

        window.addEventListener('scroll', () => {
            this.handleScroll();
        });
    }

    navigateToSection(sectionId) {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[data-scroll="${sectionId}"]`).classList.add('active');

        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(sectionId).classList.add('active');

        this.currentSection = sectionId;

        if (this.isSoundOn) {
            this.playSound('click');
        }
    }

    toggleSound() {
        this.isSoundOn = !this.isSoundOn;
        const icon = document.querySelector('#soundToggle i');
        icon.className = this.isSoundOn ? 'fas fa-volume-up' : 'fas fa-volume-mute';
        
        if (this.isSoundOn) {
            this.playSound('activate');
        }
    }

    toggleTheme() {
        this.theme = this.theme === 'dark' ? 'light' : 'dark';
        document.body.setAttribute('data-theme', this.theme);
        
        if (this.isSoundOn) {
            this.playSound('switch');
        }
    }

    playSound(type) {
        console.log(`Playing ${type} sound`);
    }

    setupScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right, .scale-in').forEach(el => {
            observer.observe(el);
        });
    }

    animateStats() {
        const stats = document.querySelectorAll('.stat-number');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const stat = entry.target;
                    const target = parseInt(stat.getAttribute('data-count'));
                    this.animateValue(stat, 0, target, 2000);
                    observer.unobserve(stat);
                }
            });
        });

        stats.forEach(stat => observer.observe(stat));
    }

    animateValue(element, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const value = Math.floor(progress * (end - start) + start);
            element.textContent = value;
            
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    animateSkills() {
        const skills = document.querySelectorAll('.skill-item');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const skill = entry.target;
                    const level = skill.getAttribute('data-level');
                    const progressBar = skill.querySelector('.skill-progress');
                    
                    setTimeout(() => {
                        progressBar.style.width = level + '%';
                    }, 200);
                    
                    observer.unobserve(skill);
                }
            });
        });

        skills.forEach(skill => observer.observe(skill));
    }

    setupTypewriter() {
        const elements = document.querySelectorAll('.typewriter');
        elements.forEach((element, index) => {
            setTimeout(() => {
                element.style.animation = `typing 3.5s steps(40, end) ${index * 0.5}s, blink-caret 0.75s step-end infinite`;
            }, index * 1000);
        });
    }

    handleScroll() {
        const sections = document.querySelectorAll('.section');
        const navLinks = document.querySelectorAll('.nav-link');
        
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-scroll') === current) {
                link.classList.add('active');
            }
        });
    }

    handleFormSubmit() {
        const form = document.querySelector('.quantum-form');
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> TRANSMITTING...';
        submitBtn.disabled = true;
        
        setTimeout(() => {
            submitBtn.innerHTML = '<i class="fas fa-check"></i> MESSAGE SENT';
            submitBtn.style.background = 'var(--neon-green)';
            submitBtn.style.borderColor = 'var(--neon-green)';
            
            setTimeout(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                submitBtn.style.background = '';
                submitBtn.style.borderColor = '';
                form.reset();
            }, 3000);
        }, 2000);
        
        if (this.isSoundOn) {
            this.playSound('success');
        }
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.portfolioApp = new PortfolioApp();
});

// Utility function for scrolling to sections
function scrollToSection(sectionId) {
    window.portfolioApp.navigateToSection(sectionId);
    document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' });
}