// ⚠️ API URL (Currently using a placeholder/fake URL)
const API_URL = "https://script.google.com/macros/s/AKfycbzHWwWuJaNSfAOULyggVmEfZbKZZ4xql-kW776qm2QSwFaXOEMpW96xt3he0bvgh8WQ2A/exec";
const CACHE_KEY = "miu_project_show_data_v1";

document.addEventListener("DOMContentLoaded", () => {
    startCountdown();
    fetchData();
});

// --- 1. COUNTDOWN TIMER (For index.html) ---
function startCountdown() {
    const countdownEl = document.getElementById("flipdown");
    if (!countdownEl) return; // Only run on Home page

    // December 8, 2026 at 10:00 AM
    var countDownDate = new Date(2026, 11, 8, 10, 0, 0).getTime();
    
    // Initialize FlipDown (if the library is loaded)
    if (typeof FlipDown !== 'undefined') {
        new FlipDown(countDownDate / 1000, 'flipdown', {
            theme: 'dark',
            headings: ['Days', 'Hours', 'Minutes', 'Seconds']
        }).start();
    }
}

// --- 2. FETCH DATA (With Caching) ---
async function fetchData() {
    // 1. CHECK CACHE FIRST (Instant Load)
    const cachedData = localStorage.getItem(CACHE_KEY);
    if (cachedData) {
        try {
            renderData(JSON.parse(cachedData));
        } catch(e) {
            localStorage.removeItem(CACHE_KEY);
        }
    }

    // 2. FETCH FRESH DATA
    try {
        const url = API_URL + "?action=getWebsiteData&_=" + new Date().getTime();
        const response = await fetch(url);
        
        if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
        
        const text = await response.text();
        
        // Extract JSON (in case Google wraps it)
        const start = text.indexOf("{");
        const end = text.lastIndexOf("}");
        if (start === -1 || end === -1) throw new Error("Invalid data format");
        
        const jsonText = text.substring(start, end + 1);
        const data = JSON.parse(jsonText);

        // Save to cache
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
        
        // Render
        renderData(data);

    } catch (error) {
        console.error("Fetch Error:", error);
        if (!cachedData) {
            showError(error.message);
        }
    }
}

// --- 3. RENDER DATA ---
function renderData(data) {
    if (!data || !data.success) return;

    // Update Dashboard Stats (if on index.html)
    if (document.getElementById("total-teams")) {
        animateValue("total-teams", 0, data.stats.totalTeams, 1000);
        animateValue("total-projects", 0, data.stats.totalProjects, 1000);
        animateValue("total-participants", 0, data.stats.totalParticipants, 1000);
    }

    // Render Teams (if on teams.html)
    const teamsContainer = document.getElementById('teams-container');
    if (teamsContainer) {
        teamsContainer.innerHTML = ''; 
        if (!data.courses || data.courses.length === 0) {
            teamsContainer.innerHTML = '<p style="text-align:center; width:100%;">No teams found.</p>';
            return;
        }

        data.courses.forEach(course => {
            let teamsHTML = '';
            course.teams.forEach(team => {
                let memberRows = '';
                team.members.forEach(member => {
                    if (!member.name || member.name.toLowerCase() === "null" || member.name === "...") return;
                    const badge = member.isLeader ? '<span class="role-badge role-leader">Leader</span>' : '<span class="role-badge role-member">Member</span>';
                    memberRows += `<tr><td><div style="font-weight:700;">${member.name}</div><div style="font-size:0.8rem; color:#666;">ID: ${member.id}</div></td><td style="text-align:right;">${badge}</td></tr>`;
                });
                if (memberRows === '') return;
                teamsHTML += `
                    <div class="team-card">
                        <div class="team-header"><h4>${team.teamName}</h4><div class="project-title">${team.projectTitle}</div></div>
                        <table class="participant-table">
                            <thead><tr><th>Participant Name</th><th style="text-align:right;">Role</th></tr></thead>
                            <tbody>${memberRows}</tbody>
                        </table>
                    </div>`;
            });
            if (teamsHTML === '') return;
            teamsContainer.innerHTML += `
                <div class="course-section" style="width:100%;">
                    <h3 class="course-title">${course.courseName}</h3>
                    <div class="team-grid">${teamsHTML}</div>
                </div>`;
        });
    }

    // Render Projects (if on projects.html)
    const projectsContainer = document.getElementById('projects-container');
    if (projectsContainer) {
        projectsContainer.innerHTML = '';
        if (!data.courses || data.courses.length === 0) {
            projectsContainer.innerHTML = '<p style="text-align:center; width:100%;">No projects found.</p>';
            return;
        }

        data.courses.forEach(course => {
            course.teams.forEach(team => {
                projectsContainer.innerHTML += `
                    <div class="project-card">
                        <div class="project-image">No Image Yet</div>
                        <div class="project-info">
                            <div class="team-name">${team.teamName}</div>
                            <h3>${team.projectTitle}</h3>
                            <div class="course-name">${course.courseName}</div>
                        </div>
                    </div>`;
            });
        });
    }
}

function showError(msg) {
    const containers = [document.getElementById('teams-container'), document.getElementById('projects-container')];
    const errorHTML = `<div style="width:100%; padding: 20px; background: #fee2e2; border: 1px solid #ef4444; border-radius: 10px; text-align: center; color: #991b1b; grid-column: 1/-1;">
        <h3>⚠️ Data Loading Failed</h3><p>${msg}</p>
    </div>`;
    containers.forEach(c => { if(c) c.innerHTML = errorHTML; });
}

function animateValue(id, start, end, duration) {
    const obj = document.getElementById(id);
    if (!obj) return;
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start);
        if (progress < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
}
