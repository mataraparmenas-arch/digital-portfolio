// CMS Data Loader
class CMSDataLoader {
    constructor() {
        this.data = {};
        this.init();
    }

    async init() {
        await this.loadSiteData();
        await this.loadPageData();
        await this.loadProjects();
        await this.loadSkills();
        this.renderDynamicContent();
    }

    async loadJSON(url) {
        try {
            const response = await fetch(url);
            return await response.json();
        } catch (error) {
            console.warn(`Failed to load ${url}:`, error);
            return null;
        }
    }

    async loadSiteData() {
        this.data.site = await this.loadJSON('/_data/site.json');
    }

    async loadPageData() {
        this.data.pages = {
            home: await this.loadJSON('/_data/home.json')
        };
    }

    async loadProjects() {
        try {
            const projectsResponse = await fetch('/_data/projects/');
            if (projectsResponse.ok) {
                // This will work after you add projects via CMS
                const projects = await this.loadJSON('/_data/projects/index.json');
                if (projects) {
                    this.data.projects = projects;
                }
            }
        } catch (error) {
            console.warn('No projects found yet - add them via CMS');
            this.data.projects = [];
        }
    }

    async loadSkills() {
        try {
            const skillsResponse = await fetch('/_data/skills/');
            if (skillsResponse.ok) {
                const skills = await this.loadJSON('/_data/skills/index.json');
                if (skills) {
                    this.data.skills = skills;
                }
            }
        } catch (error) {
            console.warn('No skills found yet - add them via CMS');
            this.data.skills = [];
        }
    }

    renderDynamicContent() {
        this.renderHeroSection();
        this.renderStats();
        this.renderPersonalInfo();
        this.renderProjects();
        this.renderSkills();
    }

    renderHeroSection() {
        const homeData = this.data.pages?.home;
        if (!homeData) return;

        const heroTitle = document.querySelector('[data-cms="hero.title"]');
        if (heroTitle && homeData.hero?.title) {
            heroTitle.textContent = homeData.hero.title;
        }

        const heroSubtitle = document.querySelector('[data-cms="hero.subtitle"]');
        if (heroSubtitle && homeData.hero?.subtitle) {
            heroSubtitle.textContent = homeData.hero.subtitle;
        }

        const heroBadge = document.querySelector('[data-cms="hero.badge"]');
        if (heroBadge && homeData.hero?.badge) {
            heroBadge.textContent = homeData.hero.badge;
        }
    }

    renderStats() {
        const statsContainer = document.getElementById('dynamic-stats');
        const statsData = this.data.pages?.home?.stats;
        
        if (!statsContainer || !statsData) return;

        statsContainer.innerHTML = statsData.map(stat => `
            <div class="stat">
                <div class="stat-number" data-count="${stat.number}">0</div>
                <div class="stat-label">${stat.label}</div>
            </div>
        `).join('');

        if (window.portfolioApp) {
            window.portfolioApp.animateStats();
        }
    }

    renderPersonalInfo() {
        const personalData = this.data.site?.personal;
        if (!personalData) return;

        document.querySelectorAll('[data-cms="personal.name"]').forEach(el => {
            el.textContent = personalData.name;
        });

        document.querySelectorAll('[data-cms="personal.title"]').forEach(el => {
            el.textContent = personalData.title;
        });

        const emailLink = document.querySelector('[data-cms="personal.email"]');
        if (emailLink) {
            emailLink.textContent = personalData.email;
            emailLink.href = `mailto:${personalData.email}`;
        }

        const bioElement = document.querySelector('[data-cms="personal.bio"]');
        if (bioElement && personalData.bio) {
            bioElement.innerHTML = personalData.bio;
        }
    }

    renderProjects() {
        const projectsContainer = document.getElementById('dynamic-projects');
        if (!projectsContainer) return;

        let projects = this.data.projects || [];
        
        // If no projects from CMS, show sample projects
        if (projects.length === 0) {
            projects = [
                {
                    title: "Neural Symphony",
                    description: "AI-powered music composition system using generative adversarial networks.",
                    category: "AI",
                    technologies: ["Python", "TensorFlow", "WebAudio API"],
                    featured: true
                },
                {
                    title: "Quantum Wallet",
                    description: "Quantum-resistant cryptocurrency wallet with zero-knowledge proofs.",
                    category: "Web3", 
                    technologies: ["Solidity", "ZK-SNARKS", "React"],
                    featured: true
                },
                {
                    title: "Digital Universe",
                    description: "Immersive VR experience exploring data visualization in 3D space.",
                    category: "VR",
                    technologies: ["Three.js", "WebXR", "GLSL"],
                    featured: true
                }
            ];
        }

        const featuredProjects = projects
            .filter(project => project.featured)
            .slice(0, 6);

        projectsContainer.innerHTML = featuredProjects.map(project => `
            <div class="project-card" data-category="${project.category?.toLowerCase()}">
                <div class="project-image">
                    ${project.image ? 
                        `<img src="${project.image}" alt="${project.title}" style="width: 100%; height: 100%; object-fit: cover;">` : 
                        `<div style="display: flex; align-items: center; justify-content: center; height: 100%; color: white; font-family: var(--font-primary); background: linear-gradient(135deg, var(--neon-blue), var(--neon-purple));">${project.title}</div>`
                    }
                    <div class="project-overlay">
                        <div class="project-links">
                            ${project.url ? `
                                <a href="${project.url}" target="_blank" class="project-link">
                                    <i class="fas fa-external-link-alt"></i>
                                </a>
                            ` : ''}
                            ${project.github ? `
                                <a href="${project.github}" target="_blank" class="project-link">
                                    <i class="fab fa-github"></i>
                                </a>
                            ` : ''}
                        </div>
                    </div>
                    <div class="project-badge">${project.category}</div>
                </div>
                <div class="project-content">
                    <h3 class="project-title">${project.title}</h3>
                    <p class="project-description">${project.description}</p>
                    <div class="project-tech">
                        ${project.technologies?.map(tech => `
                            <span class="tech-tag">${tech}</span>
                        `).join('') || ''}
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderSkills() {
        const skillsContainer = document.getElementById('dynamic-skills');
        if (!skillsContainer) return;

        let skills = this.data.skills || [];
        
        // If no skills from CMS, show sample skills
        if (skills.length === 0) {
            skills = [
                { name: "React & Next.js", category: "Frontend", level: 95 },
                { name: "Three.js & WebGL", category: "Frontend", level: 90 },
                { name: "TypeScript", category: "Frontend", level: 85 },
                { name: "Node.js & Python", category: "Backend", level: 88 },
                { name: "Blockchain/Smart Contracts", category: "Backend", level: 82 },
                { name: "AI/ML Integration", category: "Backend", level: 90 },
                { name: "Quantum Computing", category: "Other", level: 75 },
                { name: "Computer Vision", category: "Other", level: 80 },
                { name: "Neural Networks", category: "Other", level: 85 }
            ];
        }

        const skillsByCategory = skills.reduce((acc, skill) => {
            const category = skill.category || 'Other';
            if (!acc[category]) acc[category] = [];
            acc[category].push(skill);
            return acc;
        }, {});

        skillsContainer.innerHTML = Object.entries(skillsByCategory).map(([category, categorySkills]) => `
            <div class="skill-category">
                <h3 class="category-title">
                    <i class="fas fa-${this.getCategoryIcon(category)}"></i>
                    ${category}
                </h3>
                <div class="skills-list">
                    ${categorySkills.map(skill => `
                        <div class="skill-item" data-level="${skill.level}">
                            <div class="skill-info">
                                <span class="skill-name">${skill.name}</span>
                                <span class="skill-percent">${skill.level}%</span>
                            </div>
                            <div class="skill-bar">
                                <div class="skill-progress"></div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');

        if (window.portfolioApp) {
            window.portfolioApp.animateSkills();
        }
    }

    getCategoryIcon(category) {
        const icons = {
            'Frontend': 'code',
            'Backend': 'server',
            'Tools': 'tools',
            'Design': 'palette',
            'Other': 'star'
        };
        return icons[category] || 'star';
    }
}

// Initialize CMS Data Loader
document.addEventListener('DOMContentLoaded', () => {
    window.cmsLoader = new CMSDataLoader();
});