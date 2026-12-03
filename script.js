// ⚠️ PASTE YOUR DEPLOYED WEB APP URL HERE
const API_URL = "https://script.google.com/macros/s/AKfycbxGboS_5jdqadi1deVmLXdxLCoz_SU-Amb2hxvceiQtdR7ouKpzMai-uDBL8JXpUht0/exec";

document.addEventListener("DOMContentLoaded", () => {
    startCountdown();
    fetchData();
});

// --- 1. COUNTDOWN TIMER ---
function startCountdown() {
    const countdownEl = document.getElementById("countdown");
    if (!countdownEl) return;

    const eventDate = new Date(2026, 9, 31, 10, 0, 0).getTime(); // Oct 31, 2026

    setInterval(() => {
        const now = new Date().getTime();
        const distance = eventDate - now;

        if (distance < 0) {
            countdownEl.innerHTML = "<h3 style='color:white;'>Event Started!</h3>";
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        if(document.getElementById("days")) {
            document.getElementById("days").innerText = days.toString().padStart(2, '0');
            document.getElementById("hours").innerText = hours.toString().padStart(2, '0');
            document.getElementById("minutes").innerText = minutes.toString().padStart(2, '0');
            document.getElementById("seconds").innerText = seconds.toString().padStart(2, '0');
        }
    }, 1000);
}

// --- 2. FETCH DATA (JSONP) ---
function fetchData() {
    const oldScript = document.getElementById('jsonp-data');
    if (oldScript) oldScript.remove();

    const script = document.createElement('script');
    script.id = 'jsonp-data';
    script.src = API_URL + "?action=getWebsiteData&callback=renderData&_=" + new Date().getTime();
    
    script.onerror = function() {
        showError("Network Error: Could not connect to Google Apps Script.");
    };
    
    document.body.appendChild(script);
}

// --- 3. RENDER DATA ---
function renderData(data) {
    if (!data || !data.success) {
        showError("Database Error: The script returned an error.");
        return;
    }

    // Update Dashboard Stats
    if (document.getElementById("total-teams")) {
        animateValue("total-teams", 0, data.stats.totalTeams, 1000);
        animateValue("total-projects", 0, data.stats.totalProjects, 1000);
        animateValue("total-participants", 0, data.stats.totalParticipants, 1000);
    }

    // Render Teams by Course (Home & Teams Page)
    const teamsContainer = document.getElementById('teams-container');
    if (teamsContainer) {
        teamsContainer.innerHTML = ''; 
        if (!data.courses || data.courses.length === 0) {
            teamsContainer.innerHTML = '<p style="text-align:center;">No teams found.</p>';
        } else {
            // Loop through the courses array from your JSON
            data.courses.forEach(course => {
                let teamsHTML = '';
                course.teams.forEach(team => {
                    let memberRows = '';
                    team.members.forEach(member => {
                        // Filter out members with empty names or "Null"
                        if (!member.name || member.name.toLowerCase() === "null" || member.name === "...") return;
                        
                        const badge = member.isLeader ? '<span class="role-badge role-leader">Leader</span>' : '<span class="role-badge role-member">Member</span>';
                        memberRows += `<tr><td><div style="font-weight:700;">${member.name}</div><div style="font-size:0.8rem; color:#666;">ID: ${member.id}</div></td><td style="text-align:right;">${badge}</td></tr>`;
                    });
                    
                    if (memberRows === '') return; // Skip team if no valid members

                    teamsHTML += `
                        <div class="team-card">
                            <div class="team-header"><h4>${team.teamName}</h4><div class="project-title">${team.projectTitle}</div></div>
                            <table class="participant-table">
                                <thead><tr><th>Participant Name</th><th style="text-align:right;">Role</th></tr></thead>
                                <tbody>${memberRows}</tbody>
                            </table>
                        </div>`;
                });
                
                if (teamsHTML === '') return; // Skip course if no valid teams

                teamsContainer.innerHTML += `
                    <div class="course-section">
                        <h3 class="course-title">${course.courseName}</h3>
                        <div class="team-grid">${teamsHTML}</div>
                    </div>`;
            });
        }
    }

    // Render Projects (Projects Page)
    const projectsContainer = document.getElementById('projects-container');
    if (projectsContainer) {
        projectsContainer.innerHTML = '';
        if (!data.courses || data.courses.length === 0) {
            projectsContainer.innerHTML = '<p style="text-align:center; width:100%;">No projects found.</p>';
        } else {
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
}

// --- 4. ERROR HANDLER ---
function showError(message) {
    const teamsContainer = document.getElementById('teams-container');
    const projectsContainer = document.getElementById('projects-container');
    const errorHTML = `<div style="width:100%; padding: 20px; background: #fee2e2; border: 1px solid #ef4444; border-radius: 10px; text-align: center; color: #991b1b;">
        <h3>⚠️ Data Loading Failed</h3>
        <p>${message}</p>
    </div>`;

    if (teamsContainer) teamsContainer.innerHTML = errorHTML;
    if (projectsContainer) projectsContainer.innerHTML = errorHTML;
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
