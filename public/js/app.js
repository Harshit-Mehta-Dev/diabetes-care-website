// Unified DiabetesCare App Controller (AI Engine + Tracker + Ask Doctor + Community + Uploads + Profile)

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Navigation ---
    const navItems = document.querySelectorAll('.nav-item[data-target]');
    const sections = document.querySelectorAll('.page-section');

    function activateTab(targetId) {
        navItems.forEach(b => b.classList.toggle('active', b.dataset.target === targetId));
        sections.forEach(s => s.classList.toggle('active', s.id === targetId));
    }

    navItems.forEach(btn => {
        btn.addEventListener('click', () => {
            activateTab(btn.dataset.target);
            window.location.hash = btn.dataset.target;
        });
    });

    const initialHash = window.location.hash.replace('#', '');
    if (initialHash && document.getElementById(initialHash)) {
        activateTab(initialHash);
    }

    // --- 2. Built-in Client-Side AI Fallback (Zero External API) ---
    function localAIFallback(msg) {
        const lower = msg.toLowerCase();
        if (lower.includes('low') || lower.includes('hypo') || lower.includes('15-15')) {
            return 'Low Blood Sugar (< 70 mg/dL) — Follow the 15-15 Rule:\n1. Consume 15g fast-acting carbs (4 oz juice or 3-4 glucose tablets).\n2. Wait 15 minutes and recheck.\n3. Repeat if still < 70 mg/dL.\n\nConsult your doctor if episodes recur.';
        }
        if (lower.includes('food') || lower.includes('diet') || lower.includes('eat')) {
            return 'Diabetes-Friendly Plate Method:\n• 1/2 plate non-starchy vegetables (spinach, broccoli, peppers)\n• 1/4 plate lean protein (fish, chicken, lentils, tofu)\n• 1/4 plate complex carbs (quinoa, oats, brown rice)\n\nConsult a dietitian for personalized meal plans.';
        }
        if (lower.includes('exercise') || lower.includes('walk')) {
            return 'Exercise & Glucose:\n• Aim for 150 mins/week of moderate activity.\n• A 10-15 min walk after meals helps reduce post-meal spikes.\n• Check glucose before workouts; if < 100 mg/dL, have a small 15g carb snack.';
        }
        if (lower.includes('hba1c') || lower.includes('a1c') || lower.includes('normal') || lower.includes('target')) {
            return 'Standard Clinical Targets (ADA):\n• HbA1c: < 7.0%\n• Fasting / Pre-meal: 80–130 mg/dL\n• Post-meal (2 hrs): < 180 mg/dL\n• Time in Range (70–180 mg/dL): > 70%';
        }
        if (lower.includes('morning')) {
            return 'High Morning Blood Sugar (Dawn Phenomenon):\nEarly-morning hormones can raise fasting glucose. Eating dinner earlier with balanced protein/fiber and taking a light evening walk can help. Discuss basal timing with your doctor.';
        }
        if (lower.includes('high') || lower.includes('hyper')) {
            return 'Managing High Blood Sugar (> 180 mg/dL):\n1. Drink plenty of water.\n2. If > 250 mg/dL, check for ketones.\n3. Take prescribed correction insulin if directed.\n4. Seek medical care if ketones are positive.';
        }
        return 'I am your local Diabetes Care AI Assistant! Ask me about low blood sugar, diet, exercise, HbA1c targets, morning spikes, or high blood sugar. Always consult your doctor for medical decisions.';
    }

    const chatMessages = document.getElementById('chat-messages');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');

    function appendMsg(text, sender) {
        const div = document.createElement('div');
        div.className = `msg ${sender}`;
        div.textContent = text;
        chatMessages.appendChild(div);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return div;
    }

    async function sendChat(question) {
        if (!question.trim()) return;
        appendMsg(question, 'user');
        const botDiv = appendMsg('Thinking...', 'bot');

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: question })
            });
            if (!res.ok) throw new Error('Server unavailable');
            const data = await res.json();
            botDiv.textContent = data.reply;
        } catch {
            botDiv.textContent = localAIFallback(question);
        }
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = chatInput.value;
        chatInput.value = '';
        sendChat(q);
    });

    document.querySelectorAll('#quick-chips .chip').forEach(chip => {
        chip.addEventListener('click', () => sendChat(chip.dataset.q));
    });

    // --- 3. Sugar Tracker ---
    const readings = JSON.parse(localStorage.getItem('dc_readings') || '[]');
    if (readings.length === 0) {
        readings.push(
            { date: 'Today, 08:00 AM', context: 'Fasting (Morning)', value: 112, notes: 'Before breakfast' },
            { date: 'Today, 01:30 PM', context: 'Post-Meal', value: 158, notes: 'After lunch' }
        );
    }

    const ctx = document.getElementById('sugarChart').getContext('2d');
    const sugarChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: readings.map(r => r.context),
            datasets: [{
                label: 'Blood Sugar (mg/dL)',
                data: readings.map(r => r.value),
                borderColor: '#2D6A4F',
                backgroundColor: 'rgba(45, 106, 79, 0.12)',
                tension: 0.35,
                fill: true
            }]
        },
        options: { responsive: true, scales: { y: { beginAtZero: false, suggestedMin: 60, suggestedMax: 240 } } }
    });

    function renderReadings() {
        const tbody = document.getElementById('readings-tbody');
        tbody.innerHTML = readings.map(r => {
            let badge = '<span class="badge badge-ok">Normal</span>';
            if (r.value < 70) badge = '<span class="badge badge-danger">Low</span>';
            else if (r.value > 180) badge = '<span class="badge badge-warn">High</span>';
            return `<tr><td>${r.date}</td><td>${r.context}</td><td><strong>${r.value}</strong></td><td>${badge}</td><td>${r.notes || '-'}</td></tr>`;
        }).join('');
        sugarChart.data.labels = readings.map(r => r.context);
        sugarChart.data.datasets[0].data = readings.map(r => r.value);
        sugarChart.update();
    }
    renderReadings();

    document.getElementById('tracker-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const context = document.getElementById('reading-time').value;
        const value = Number(document.getElementById('reading-value').value);
        const notes = document.getElementById('reading-notes').value;
        const entry = { date: new Date().toLocaleString(), context, value, notes };
        readings.push(entry);
        localStorage.setItem('dc_readings', JSON.stringify(readings));
        renderReadings();

        const alertBox = document.getElementById('triage-alert');
        if (value < 70) {
            alertBox.style.display = 'block';
            alertBox.style.background = '#FEE2E2';
            alertBox.style.color = '#B91C1C';
            alertBox.textContent = 'CRITICAL: Hypoglycemia (< 70 mg/dL). Apply the 15-15 rule immediately.';
        } else if (value > 250) {
            alertBox.style.display = 'block';
            alertBox.style.background = '#FEF3C7';
            alertBox.style.color = '#B45309';
            alertBox.textContent = 'WARNING: Severe Hyperglycemia (> 250 mg/dL). Hydrate and check for ketones.';
        } else {
            alertBox.style.display = 'none';
        }
        e.target.reset();
    });

    document.getElementById('export-csv-btn').addEventListener('click', () => {
        let csv = 'Date,Context,Reading (mg/dL),Notes\n';
        readings.forEach(r => { csv += `"${r.date}","${r.context}",${r.value},"${r.notes || ''}"\n`; });
        const blob = new Blob([csv], { type: 'text/csv' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'diabetes_sugar_report.csv';
        a.click();
    });

    // --- 4. Ask a Doctor ---
    const questions = JSON.parse(localStorage.getItem('dc_questions') || '[]');
    function renderQuestions() {
        const container = document.getElementById('previous-questions');
        if (questions.length === 0) {
            container.innerHTML = '<p style="color:var(--text-muted)">No questions submitted yet.</p>';
            return;
        }
        container.innerHTML = questions.map(q => `
            <div style="padding:0.9rem; background:var(--cream-bg); border:1px solid var(--cream-border); border-radius:10px;">
                <div style="display:flex; justify-content:space-between;">
                    <strong>${q.title}</strong>
                    <span class="badge ${q.priority === 'urgent' ? 'badge-danger' : 'badge-ok'}">${q.priority.toUpperCase()}</span>
                </div>
                <p style="font-size:0.9rem; color:var(--text-muted); margin-top:0.35rem;">${q.details}</p>
            </div>
        `).join('');
    }
    renderQuestions();

    document.getElementById('ask-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            email: document.getElementById('ask-email').value,
            title: document.getElementById('ask-title').value,
            priority: document.getElementById('ask-priority').value,
            details: document.getElementById('ask-details').value
        };
        questions.unshift(payload);
        localStorage.setItem('dc_questions', JSON.stringify(questions));
        renderQuestions();
        try {
            await fetch('/api/ask-doctor', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        } catch {}
        e.target.reset();
    });

    // --- 5. Community ---
    const posts = JSON.parse(localStorage.getItem('dc_posts') || '[]');
    if (posts.length === 0) {
        posts.push({ author: 'Anmol', text: 'A 15-minute walk after dinner dropped my post-meal reading by 25 mg/dL!', time: '2h ago' });
    }
    function renderPosts() {
        document.getElementById('community-feed').innerHTML = posts.map(p => `
            <div class="card" style="margin-bottom:0;">
                <div style="display:flex; justify-content:space-between; margin-bottom:0.4rem;">
                    <strong>${p.author}</strong><span style="font-size:0.82rem; color:var(--text-muted);">${p.time}</span>
                </div>
                <p>${p.text}</p>
            </div>
        `).join('');
    }
    renderPosts();

    document.getElementById('community-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const text = document.getElementById('community-input').value.trim();
        if (!text) return;
        posts.unshift({ author: 'You', text, time: 'Just now' });
        localStorage.setItem('dc_posts', JSON.stringify(posts));
        renderPosts();
        e.target.reset();
    });

    // --- 6. Provider Portal & File Uploads ---
    const uploads = JSON.parse(localStorage.getItem('dc_uploads') || '[]');
    function renderUploads() {
        const tbody = document.getElementById('uploads-tbody');
        if (uploads.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="color:var(--text-muted)">No documents uploaded yet.</td></tr>';
            return;
        }
        tbody.innerHTML = uploads.map(u => `<tr><td><strong>${u.fileName}</strong></td><td>${u.category}</td><td>${Math.round(u.fileSize / 1024)} KB</td><td>${u.uploadedAt}</td></tr>`).join('');
    }
    renderUploads();

    document.getElementById('upload-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fileInput = document.getElementById('upload-file');
        const file = fileInput.files[0];
        if (!file) return;
        const record = {
            fileName: file.name,
            fileType: file.type,
            fileSize: file.size,
            category: document.getElementById('upload-category').value,
            notes: document.getElementById('upload-notes').value,
            uploadedAt: new Date().toLocaleDateString()
        };
        uploads.unshift(record);
        localStorage.setItem('dc_uploads', JSON.stringify(uploads));
        renderUploads();
        try {
            await fetch('/api/v1/reports/upload', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(record)
            });
        } catch {}
        e.target.reset();
    });

    // --- 7. Profile ---
    const savedProfile = JSON.parse(localStorage.getItem('dc_profile') || '{}');
    if (savedProfile.name) document.getElementById('prof-name').value = savedProfile.name;
    if (savedProfile.age) document.getElementById('prof-age').value = savedProfile.age;
    if (savedProfile.gender) document.getElementById('prof-gender').value = savedProfile.gender;
    if (savedProfile.type) document.getElementById('prof-type').value = savedProfile.type;
    if (savedProfile.meds) document.getElementById('prof-meds').value = savedProfile.meds;

    document.getElementById('profile-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const prof = {
            name: document.getElementById('prof-name').value,
            age: document.getElementById('prof-age').value,
            gender: document.getElementById('prof-gender').value,
            type: document.getElementById('prof-type').value,
            meds: document.getElementById('prof-meds').value
        };
        localStorage.setItem('dc_profile', JSON.stringify(prof));
        const msg = document.getElementById('profile-saved');
        msg.style.display = 'inline';
        setTimeout(() => { msg.style.display = 'none'; }, 2500);
    });
});
