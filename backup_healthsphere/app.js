/* ==========================================================================
   HEALTHSPHERE AI - CORE APPLICATION SCRIPT
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  lucide.createIcons();

  // Initialize all subsystems
  initTheme();
  initRouting();
  initVitalsSimulation();
  initECGWaveform();
  initCharts();
  initChatbot();
  initSOS();
  initMedicineTracker();
  initMoodJournal();
  initDoctorConsole();
  initArchitectureCodeHub();
  initInteractiveDashboard();
  initInteractiveModals();
});

/* ==========================================================================
   1. ROUTING & VIEW CONTROLLER
   ========================================================================== */
function initRouting() {
  const navLinks = document.querySelectorAll('.nav-link, #nav-logo-btn');
  const ctaBtn = document.getElementById('quick-patient-btn');

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      let viewName = link.getAttribute('data-view') || 'landing';
      switchView(viewName);
    });
  });

  if (ctaBtn) {
    ctaBtn.addEventListener('click', () => {
      switchView('patient');
    });
  }
}

function switchView(viewId) {
  // Hide all sections
  document.querySelectorAll('.view-section').forEach(section => {
    section.classList.remove('active');
  });

  // Show target section
  const targetSection = document.getElementById(`view-${viewId}`);
  if (targetSection) {
    targetSection.classList.add('active');
  }

  // Update active state in nav links
  document.querySelectorAll('.nav-link').forEach(link => {
    if (link.getAttribute('data-view') === viewId) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Scroll to top of main content
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ==========================================================================
   2. LIGHT/DARK THEME SWITCHER
   ========================================================================== */
function initTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('hs-theme') || 'dark';
  
  document.documentElement.setAttribute('data-theme', savedTheme);

  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('hs-theme', newTheme);
  });
}

/* ==========================================================================
   3. VITALS TELEMETRY & SIMULATOR
   ========================================================================== */
let activeVitals = {
  heartRate: 72,
  spo2: 98,
  bpSystolic: 120,
  bpDiastolic: 80,
  glucose: 95,
  steps: 8429,
  water: 1200,
  calories: 412
};

function initVitalsSimulation() {
  const syncBtn = document.getElementById('sync-vitals-btn');
  const syncText = document.getElementById('wearable-sync-text');

  // Fluctuate vitals slightly every 3.5 seconds
  setInterval(() => {
    fluctuateVitals();
    updateUIWithVitals();
  }, 3500);

  if (syncBtn) {
    syncBtn.addEventListener('click', () => {
      // Trigger temporary loading effect
      const syncIcon = syncBtn.querySelector('i');
      if (syncIcon) syncIcon.style.transform = 'rotate(360deg)';
      syncBtn.disabled = true;
      if (syncText) syncText.textContent = "Syncing wearable telemetry...";

      setTimeout(() => {
        // Boost metrics slightly and refresh
        activeVitals.steps += Math.floor(Math.random() * 80) + 20;
        activeVitals.water += 100;
        activeVitals.calories += Math.floor(Math.random() * 15) + 5;
        
        fluctuateVitals();
        updateUIWithVitals();
        
        if (syncIcon) syncIcon.style.transform = 'none';
        syncBtn.disabled = false;
        if (syncText) syncText.textContent = "Apple Watch synced (Just now)";
      }, 1200);
    });
  }

  updateUIWithVitals();
}

function fluctuateVitals() {
  activeVitals.heartRate = Math.min(110, Math.max(55, activeVitals.heartRate + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 3)));
  activeVitals.spo2 = Math.min(100, Math.max(95, activeVitals.spo2 + (Math.random() > 0.6 ? 1 : -1) * (Math.random() > 0.8 ? 1 : 0)));
  
  if (Math.random() > 0.8) {
    activeVitals.bpSystolic = Math.min(135, Math.max(110, activeVitals.bpSystolic + (Math.random() > 0.5 ? 2 : -2)));
    activeVitals.bpDiastolic = Math.min(88, Math.max(74, activeVitals.bpDiastolic + (Math.random() > 0.5 ? 1 : -1)));
  }
  
  activeVitals.glucose = Math.min(140, Math.max(75, activeVitals.glucose + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 2)));
}

function updateUIWithVitals() {
  // Web Dashboards
  safeUpdateText('vital-heart-rate', activeVitals.heartRate);
  safeUpdateText('vital-spo2', activeVitals.spo2);
  safeUpdateText('vital-bp', `${activeVitals.bpSystolic}/${activeVitals.bpDiastolic}`);
  safeUpdateText('vital-glucose', activeVitals.glucose);
  safeUpdateText('activity-steps', activeVitals.steps.toLocaleString());
  safeUpdateText('activity-distance', `${(activeVitals.steps * 0.0007).toFixed(1)} km`);
  safeUpdateText('activity-calories', `${activeVitals.calories} kcal`);

  // Progress Bar for Steps (Goal: 10,000)
  const stepsBar = document.getElementById('activity-steps-bar');
  if (stepsBar) {
    const percentage = Math.min(100, (activeVitals.steps / 10000) * 100);
    stepsBar.style.width = `${percentage}%`;
  }

  // Doctor Dashboard patient telemetry
  const selectedPatient = document.querySelector('.patient-item.active');
  if (selectedPatient && selectedPatient.getAttribute('data-patient-id') === 'alexander') {
    safeUpdateText('doc-patient-hr', activeVitals.heartRate);
    safeUpdateText('doc-patient-spo2', activeVitals.spo2);
  }

  // Phone Emulator variables
  safeUpdateText('ios-hr-val', `${activeVitals.heartRate} BPM`);
  safeUpdateText('ios-steps-val', activeVitals.steps.toLocaleString());
  safeUpdateText('ios-water-val', `${activeVitals.water} mL`);
  
  safeUpdateText('android-hr-val', `${activeVitals.heartRate} BPM`);
  safeUpdateText('android-steps-val', activeVitals.steps.toLocaleString());
  safeUpdateText('android-water-val', `${activeVitals.water} mL`);
}

function safeUpdateText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

/* ==========================================================================
   4. CANVASES ECG HEART RHYTHM DRAW LOOP
   ========================================================================== */
function initECGWaveform() {
  const canvas = document.getElementById('ecg-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = canvas.width = canvas.parentElement.clientWidth;
  let height = canvas.height = 120;

  // ECG rhythmic coordinates array
  const points = [];
  const maxPoints = 200;
  
  // Track wave index sequence
  let cycleIndex = 0;
  
  // High fidelity heartbeat sequence pattern (P, PR-interval, QRS complex, ST segment, T)
  // Maps percentage within a cycle to elevation delta
  const getHeartbeatY = (step) => {
    // A single heartbeat cycles every 60 steps
    const period = 60;
    const offset = step % period;
    
    // QRS complex
    if (offset === 15) return -8;  // P-wave
    if (offset === 16) return 0;
    if (offset === 20) return 4;   // Q-drop
    if (offset === 22) return -38; // R-peak (steep height)
    if (offset === 24) return 15;  // S-drop
    if (offset === 26) return 0;   // Baseline return
    if (offset === 32) return -5;  // T-wave
    
    return 0; // Flat baseline
  };

  // Resize listener
  window.addEventListener('resize', () => {
    if (canvas.parentElement) {
      width = canvas.width = canvas.parentElement.clientWidth;
    }
  });

  // Render loop
  function draw() {
    requestAnimationFrame(draw);
    
    ctx.clearRect(0, 0, width, height);

    // Draw background grid lines (traditional ECG graph paper style)
    ctx.strokeStyle = document.documentElement.getAttribute('data-theme') === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)';
    ctx.lineWidth = 1;
    const gridSize = 15;
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }

    // Compute next vital ECG point
    cycleIndex++;
    // Convert current heart rate to cycle speed
    // If HR is 72 bpm, that is 1.2 heartbeats per second
    const heartRateAdjustment = (activeVitals.heartRate / 72);
    const yValue = (height / 2) + getHeartbeatY(cycleIndex * heartRateAdjustment);

    points.push(yValue);
    if (points.length > maxPoints) {
      points.shift();
    }

    // Draw green/cyan glowing ECG trace line
    ctx.beginPath();
    ctx.strokeStyle = document.documentElement.getAttribute('data-theme') === 'dark' ? '#06b6d4' : '#2563eb';
    ctx.lineWidth = 2.5;
    ctx.shadowBlur = document.documentElement.getAttribute('data-theme') === 'dark' ? 8 : 0;
    ctx.shadowColor = '#06b6d4';
    
    for (let i = 0; i < points.length; i++) {
      // Map point list to fill canvas width
      const x = (width / maxPoints) * i;
      if (i === 0) {
        ctx.moveTo(x, points[i]);
      } else {
        ctx.lineTo(x, points[i]);
      }
    }
    ctx.stroke();
    ctx.shadowBlur = 0; // reset
  }

  draw();
}

/* ==========================================================================
   5. CHART.JS GRAPH VISUALIZATION
   ========================================================================= */
let vitalsChartInstance = null;

function initCharts() {
  const ctx = document.getElementById('weekly-vitals-chart');
  if (!ctx) return;

  const weeklyBtn = document.getElementById('chart-btn-weekly');
  const monthlyBtn = document.getElementById('chart-btn-monthly');

  const chartData = {
    weekly: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [
        {
          label: 'Avg Heart Rate (BPM)',
          data: [68, 71, 74, 69, 72, 70, 72],
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239, 68, 68, 0.05)',
          tension: 0.4,
          fill: true
        },
        {
          label: 'Sleep Quality (%)',
          data: [82, 85, 90, 78, 88, 92, 94],
          borderColor: '#8b5cf6',
          backgroundColor: 'rgba(139, 92, 246, 0.05)',
          tension: 0.4,
          fill: true
        }
      ]
    },
    monthly: {
      labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'],
      datasets: [
        {
          label: 'Avg Heart Rate (BPM)',
          data: [70, 72, 69, 71],
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239, 68, 68, 0.05)',
          tension: 0.4,
          fill: true
        },
        {
          label: 'Sleep Quality (%)',
          data: [85, 80, 89, 91],
          borderColor: '#8b5cf6',
          backgroundColor: 'rgba(139, 92, 246, 0.05)',
          tension: 0.4,
          fill: true
        }
      ]
    }
  };

  function createChart(mode) {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#94a3b8' : '#64748b';
    const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';

    if (vitalsChartInstance) {
      vitalsChartInstance.destroy();
    }

    vitalsChartInstance = new Chart(ctx, {
      type: 'line',
      data: chartData[mode],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: textColor,
              font: { family: 'Outfit', size: 12, weight: '500' }
            }
          }
        },
        scales: {
          x: {
            grid: { color: gridColor },
            ticks: { color: textColor, font: { family: 'Outfit' } }
          },
          y: {
            grid: { color: gridColor },
            ticks: { color: textColor, font: { family: 'Outfit' } }
          }
        }
      }
    });
  }

  // Initial draw
  createChart('weekly');

  // Tab buttons
  weeklyBtn.addEventListener('click', () => {
    weeklyBtn.classList.add('active');
    monthlyBtn.classList.remove('active');
    createChart('weekly');
  });

  monthlyBtn.addEventListener('click', () => {
    monthlyBtn.classList.add('active');
    weeklyBtn.classList.remove('active');
    createChart('monthly');
  });

  // Watch for theme toggle changes to update chart layout colors
  document.getElementById('theme-toggle').addEventListener('click', () => {
    setTimeout(() => {
      const mode = weeklyBtn.classList.contains('active') ? 'weekly' : 'monthly';
      createChart(mode);
    }, 50);
  });
}

/* ==========================================================================
   6. AI CLINICAL CHATBOT & SYMPTOM CHECKER LOGIC
   ========================================================================== */
function initChatbot() {
  // Mobile app chat handlers are bound globally via window helper functions
}

window.handleMobileChatSubmit = function(e, os) {
  e.preventDefault();
  const inputEl = document.getElementById(`${os}-chat-input`);
  const messagesEl = document.getElementById(`${os}-chat-messages`);
  if (!inputEl || !messagesEl) return;

  const text = inputEl.value.trim();
  if (!text) return;

  // Add User bubble
  appendChatBubble(messagesEl, text, 'user');
  inputEl.value = '';

  // Trigger simulated typing bot response
  triggerBotResponse(messagesEl, text, os);
};

window.sendQuickReply = function(os, queryText) {
  const messagesEl = document.getElementById(`${os}-chat-messages`);
  if (!messagesEl) return;

  appendChatBubble(messagesEl, queryText, 'user');
  triggerBotResponse(messagesEl, queryText, os);
};

function appendChatBubble(container, text, sender) {
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${sender}`;
  bubble.textContent = text;
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

function triggerBotResponse(container, text, os) {
  // Add temporary typing indicator
  const typingIndicator = document.createElement('div');
  typingIndicator.className = 'chat-bubble bot typing-indicator-dots';
  typingIndicator.textContent = '...';
  container.appendChild(typingIndicator);
  container.scrollTop = container.scrollHeight;

  // Compute response based on input keyword matches (Symptom Check or Medical FAQ)
  let response = "I'm analyzing your request against clinical models. For primary concerns, consult your physician. Could you specify your symptoms or vitals?";
  const inputLower = text.toLowerCase();

  if (inputLower.includes('symptom') || inputLower.includes('headache') || inputLower.includes('cough') || inputLower.includes('fever')) {
    // Trigger Symptom Diagnostic output
    let condition = "Influenza-like Illness (Flu)";
    let severity = "Moderate Severity";
    let confidence = "82%";
    let action = "Rest, hydrate, and monitor temperature. If fever exceeds 101.5°F, schedule a consultation.";
    
    if (inputLower.includes('headache')) {
      condition = "Tension Migraine";
      severity = "Mild Severity";
      confidence = "89%";
      action = "Reduce screen exposure, practice deep breathing, and take NSAIDs if appropriate.";
    }

    response = `🤖 HealthSphere AI Diagnostic:\nPossible Condition: ${condition}\nSeverity: ${severity} (${confidence} confidence)\nClinical Rec: ${action}`;
  } else if (inputLower.includes('refill') || inputLower.includes('inhaler') || inputLower.includes('pill')) {
    response = "💊 Prescription Scanner Sync: Your Albuterol Inhaler (90 mcg) has 12 doses remaining. I've initiated a refill request to CVS Pharmacy. Confirm order on Doctor Tab.";
  } else if (inputLower.includes('anxiety') || inputLower.includes('calm') || inputLower.includes('stress')) {
    response = "🧘 Mental Wellness Routine: I've detected a heart rate variance associated with moderate anxiety. Let's do a 4-7-8 breathing exercise. Inhale for 4s... Hold for 7s... Exhale for 8s.";
  } else if (inputLower.includes('cycle') || inputLower.includes('period')) {
    response = "🗓️ Hormonal Health: You are in Day 6 (Follicular Phase) of your 28-day cycle. Estrogen is rising. Ideal time for progressive weight training. High fertility window starts in 4 days.";
  }

  setTimeout(() => {
    // Remove typing bubble and append real reply
    typingIndicator.remove();
    appendChatBubble(container, response, 'bot');
  }, 1000 + Math.random() * 800);
}

/* ==========================================================================
   7. TELEALARM (SOS) ALERT BROADCASTER (WITH AUDIO SYNTHESIS)
   ========================================================================== */
let sosCountdownInterval = null;
let audioCtx = null;
let alarmOscillator = null;

function initSOS() {
  const iosTrigger = document.getElementById('sos-trigger-btn');
  const iosCancel = document.getElementById('cancel-sos-btn');
  const iosReset = document.getElementById('reset-sos-btn');
  
  const androidTrigger = document.getElementById('android-sos-trigger-btn');
  const androidCancel = document.getElementById('android-cancel-sos-btn');
  const androidReset = document.getElementById('android-reset-sos-btn');

  // Bind iOS
  if (iosTrigger) iosTrigger.addEventListener('click', () => startSOSCountdown('ios'));
  if (iosCancel) iosCancel.addEventListener('click', () => cancelSOSCountdown('ios'));
  if (iosReset) iosReset.addEventListener('click', () => resetSOSTrigger('ios'));

  // Bind Android
  if (androidTrigger) androidTrigger.addEventListener('click', () => startSOSCountdown('android'));
  if (androidCancel) androidCancel.addEventListener('click', () => cancelSOSCountdown('android'));
  if (androidReset) androidReset.addEventListener('click', () => resetSOSTrigger('android'));
}

function startSOSCountdown(os) {
  // Hide trigger circle, show countdown panel
  document.getElementById(`${os === 'ios' ? '' : 'android-'}sos-trigger-btn`).classList.add('hidden');
  document.getElementById(`${os === 'ios' ? '' : 'android-'}sos-countdown-container`).classList.remove('hidden');

  let secondsLeft = 5;
  const secondsDisplay = document.getElementById(`${os === 'ios' ? '' : 'android-'}sos-countdown-seconds`);
  if (secondsDisplay) secondsDisplay.textContent = secondsLeft;

  // Initialize browser Web Audio synth warning tone
  playEmergencyBeep(880, 0.4); // immediate sound

  // Countdown timer
  sosCountdownInterval = setInterval(() => {
    secondsLeft--;
    if (secondsDisplay) secondsDisplay.textContent = secondsLeft;
    
    // Play alert beep per second
    playEmergencyBeep(880, 0.2);

    if (secondsLeft <= 0) {
      clearInterval(sosCountdownInterval);
      dispatchSOSAlert(os);
    }
  }, 1000);
}

function cancelSOSCountdown(os) {
  clearInterval(sosCountdownInterval);
  
  // Return to normal
  document.getElementById(`${os === 'ios' ? '' : 'android-'}sos-trigger-btn`).classList.remove('hidden');
  document.getElementById(`${os === 'ios' ? '' : 'android-'}sos-countdown-container`).classList.add('hidden');
  
  playEmergencyBeep(440, 0.5); // flat tone for cancel
}

function dispatchSOSAlert(os) {
  // Hide countdown, show success screen
  document.getElementById(`${os === 'ios' ? '' : 'android-'}sos-countdown-container`).classList.add('hidden');
  document.getElementById(`${os === 'ios' ? '' : 'android-'}sos-success-container`).classList.remove('hidden');

  // Trigger high pitch alert tone sequence
  playEmergencyBeep(1200, 0.3);
  setTimeout(() => playEmergencyBeep(1500, 0.5), 300);

  // Send SOS trigger line to Admin Console Syslog
  const syslog = document.getElementById('admin-syslog');
  if (syslog) {
    const timeStr = new Date().toLocaleTimeString();
    const logLine = document.createElement('div');
    logLine.className = 'log-line';
    logLine.innerHTML = `<span class="log-time">[${timeStr}]</span> <span class="log-tag bg-red">CRITICAL</span> SOS TeleAlarm Broadcast triggered by client (Alexander Vance). GPS Location matching 40.7128° N, 74.0060° W. Alert dispatched to hospital systems & emergency medical providers.`;
    syslog.appendChild(logLine);
    syslog.scrollTop = syslog.scrollHeight;
  }
}

function resetSOSTrigger(os) {
  // Return to base state
  document.getElementById(`${os === 'ios' ? '' : 'android-'}sos-success-container`).classList.add('hidden');
  document.getElementById(`${os === 'ios' ? '' : 'android-'}sos-trigger-btn`).classList.remove('hidden');
}

// Custom browser oscillator sound synthesis
function playEmergencyBeep(frequency, duration) {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    // Create oscillator
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.frequency.value = frequency;
    osc.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime); // Low volume
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration); // fade out
    
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    console.log("Audio synthesis blocked or not supported on this browser.");
  }
}

/* ==========================================================================
   8. MEDICINE SCHEDULE MANAGEMENT (CRUD LOGIC)
   ========================================================================== */
let defaultPills = [
  { name: "Albuterol Inhaler", dose: "90 mcg (2 puffs)", schedule: "Morning (8:00 AM)" },
  { name: "Multivitamin", dose: "1 Capsule", schedule: "Lunch (1:00 PM)" }
];

function initMedicineTracker() {
  // Load from local storage or set defaults
  let storedPills = localStorage.getItem('hs-pills');
  if (!storedPills) {
    localStorage.setItem('hs-pills', JSON.stringify(defaultPills));
    storedPills = JSON.stringify(defaultPills);
  }

  // Bind add pill forms
  const iosForm = document.getElementById('ios-add-pill-form');
  const androidForm = document.getElementById('android-add-pill-form');

  if (iosForm) {
    iosForm.addEventListener('submit', (e) => handleAddPillSubmit(e, 'ios'));
  }
  if (androidForm) {
    androidForm.addEventListener('submit', (e) => handleAddPillSubmit(e, 'android'));
  }

  renderPillLists();
}

function renderPillLists() {
  const pills = JSON.parse(localStorage.getItem('hs-pills') || '[]');
  const iosList = document.getElementById('ios-pills-list');
  const androidList = document.getElementById('android-pills-list');

  if (iosList) iosList.innerHTML = '';
  if (androidList) androidList.innerHTML = '';

  pills.forEach((pill, index) => {
    const iosItem = createPillItemHTML(pill, index, 'ios');
    const androidItem = createPillItemHTML(pill, index, 'android');
    
    if (iosList) iosList.appendChild(iosItem);
    if (androidList) androidList.appendChild(androidItem);
  });

  // Re-enable lucide icons for newly added icons in list
  lucide.createIcons();
}

function createPillItemHTML(pill, index, os) {
  const item = document.createElement('div');
  item.className = 'pill-item';
  item.innerHTML = `
    <div class="pill-meta">
      <span class="pill-name">${pill.name}</span>
      <span class="pill-dosage">${pill.dose}</span>
      <span class="pill-schedule"><i data-lucide="clock"></i> ${pill.schedule}</span>
    </div>
    <div style="display: flex; gap: 0.3rem;">
      <button class="btn-check-pill" onclick="togglePillChecked(this)"><i data-lucide="check"></i></button>
      <button class="btn-check-pill" style="border-color: rgba(239, 68, 68, 0.3); color: var(--danger);" onclick="deletePill(${index})"><i data-lucide="trash-2"></i></button>
    </div>
  `;
  return item;
}

window.togglePillChecked = function(btn) {
  btn.classList.toggle('checked');
};

window.deletePill = function(index) {
  let pills = JSON.parse(localStorage.getItem('hs-pills') || '[]');
  pills.splice(index, 1);
  localStorage.setItem('hs-pills', JSON.stringify(pills));
  renderPillLists();
};

function handleAddPillSubmit(e, os) {
  e.preventDefault();
  const nameInput = document.getElementById(`${os}-new-pill-name`);
  const doseInput = document.getElementById(`${os}-new-pill-dose`);

  if (!nameInput || !doseInput) return;

  const newPill = {
    name: nameInput.value.trim(),
    dose: doseInput.value.trim(),
    schedule: "Scheduled Dose"
  };

  if (!newPill.name || !newPill.dose) return;

  let pills = JSON.parse(localStorage.getItem('hs-pills') || '[]');
  pills.push(newPill);
  localStorage.setItem('hs-pills', JSON.stringify(pills));

  nameInput.value = '';
  doseInput.value = '';

  renderPillLists();
}

/* ==========================================================================
   9. MOOD JOURNAL & AI ANALYSIS
   ========================================================================== */
let activeSelectedMood = "";

function initMoodJournal() {
  // Handle mood selection clicks in CSS loops handled inline
}

window.selectMood = function(btn) {
  // Deselect active mood buttons inside parent container
  const container = btn.parentElement;
  container.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
  
  btn.classList.add('active');
  activeSelectedMood = btn.getAttribute('data-mood');
};

window.analyzeMood = function(os) {
  const journalEl = document.getElementById(`${os}-journal`);
  const resultEl = document.getElementById(`${os}-mood-result`);
  const verdictEl = document.getElementById(`${os}-mood-verdict`);

  if (!journalEl || !resultEl || !verdictEl) return;

  const text = journalEl.value.trim();
  if (!text && !activeSelectedMood) {
    alert("Please select a mood icon or write an entry first.");
    return;
  }

  // Reveal results
  resultEl.classList.remove('hidden');
  verdictEl.textContent = "Analyzing mental state against telemetry markers...";

  setTimeout(() => {
    // Generate NLP simulated sentiment evaluation
    let valence = "Positive / Stable Alignment";
    let score = "88/100 Resilience";
    let guidance = "Physiological markers align with logged emotions. Keep up the breathing exercises.";

    if (activeSelectedMood === 'Anxious' || text.toLowerCase().includes('anxious') || text.toLowerCase().includes('breath')) {
      valence = "Mild Anxiety / Cortisol Surge";
      score = "45/100 Resilience";
      guidance = "Elevated heart rate matching logged anxiety. Focus on 5 mins of box breathing.";
    } else if (activeSelectedMood === 'Fatigued' || text.toLowerCase().includes('tired')) {
      valence = "Sleep Deprivation Index";
      score = "60/100 Resilience";
      guidance = "Resting telemetry recommends winding down 1 hour earlier tonight.";
    }

    verdictEl.innerHTML = `<strong>State:</strong> ${valence}<br><strong>Mental Score:</strong> ${score}<br><strong>Guidance:</strong> ${guidance}`;
  }, 1000);
};

/* ==========================================================================
   10. MOBILE TABS SWITCHER UTILITY
   ========================================================================== */
window.switchMobileTab = function(os, tabId) {
  const container = document.getElementById(`${os}-body`);
  if (!container) return;

  // Deactivate current tabs
  container.querySelectorAll('.phone-tab-content').forEach(t => t.classList.remove('active'));
  
  // Activate selected tab screen
  const targetScreen = document.getElementById(`${os}-tab-${tabId}`);
  if (targetScreen) targetScreen.classList.add('active');

  // Update active state in phone nav buttons
  const navContainer = container.parentElement.querySelector('.phone-navbar');
  if (navContainer) {
    navContainer.querySelectorAll('.phone-nav-item').forEach(btn => {
      btn.classList.remove('active');
    });
    
    const activeBtn = navContainer.querySelector(`[onclick*="${tabId}"]`);
    if (activeBtn) activeBtn.classList.add('active');
  }
};

/* ==========================================================================
   11. DOCTOR CONSOLE PANEL
   ========================================================================== */
function initDoctorConsole() {
  const patientItems = document.querySelectorAll('.patient-item');
  const patientLabel = document.getElementById('current-patient-label');
  const patientVideoLabel = document.getElementById('patient-video-name');

  const startCallBtn = document.getElementById('start-consult-btn');
  const hangupBtn = document.getElementById('hangup-btn');
  const callStatus = document.getElementById('consultation-status');
  const videoNoCall = document.querySelector('.video-overlay-no-call');
  const videoActive = document.getElementById('video-chamber-stream');

  patientItems.forEach(item => {
    item.addEventListener('click', () => {
      patientItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      const name = item.querySelector('.patient-name').textContent;
      const patientId = item.getAttribute('data-patient-id');

      if (patientLabel) patientLabel.textContent = name;
      if (patientVideoLabel) patientVideoLabel.textContent = `${name} (Connected)`;

      // Dynamic load metrics based on patient
      updateDoctorWorkbenchPatient(patientId);
    });
  });

  // Call simulator trigger
  if (startCallBtn) {
    startCallBtn.addEventListener('click', () => {
      if (callStatus) {
        callStatus.textContent = "CONNECTED (SECURE)";
        callStatus.className = "badge badge-green";
      }
      if (videoNoCall) videoNoCall.classList.add('hidden');
      if (videoActive) videoActive.classList.remove('hidden');

      // Synthesize beep
      playEmergencyBeep(660, 0.15);
      setTimeout(() => playEmergencyBeep(880, 0.2), 150);

      // Log event
      logAdminEvent("TELEMEDICINE", `Secure WebRTC consultation stream established for Dr. Croft and ${patientLabel.textContent}.`);
    });
  }

  if (hangupBtn) {
    hangupBtn.addEventListener('click', () => {
      if (callStatus) {
        callStatus.textContent = "Offline";
        callStatus.className = "badge badge-red call-status-badge inactive";
      }
      if (videoNoCall) videoNoCall.classList.remove('hidden');
      if (videoActive) videoActive.classList.add('hidden');

      playEmergencyBeep(440, 0.3);
      logAdminEvent("TELEMEDICINE", `Secure WebRTC consultation terminated.`);
    });
  }
}

function updateDoctorWorkbenchPatient(patientId) {
  const hrVal = document.getElementById('doc-patient-hr');
  const spo2Val = document.getElementById('doc-patient-spo2');

  const riskCardio = document.getElementById('risk-bar-cardio');
  const valCardio = document.getElementById('risk-val-cardio');
  const riskGlycemic = document.getElementById('risk-bar-glycemic');
  const valGlycemic = document.getElementById('risk-val-glycemic');
  const riskRes = document.getElementById('risk-bar-respiratory');
  const valRes = document.getElementById('risk-val-respiratory');

  if (patientId === 'alexander') {
    if (hrVal) hrVal.textContent = activeVitals.heartRate;
    if (spo2Val) spo2Val.textContent = activeVitals.spo2;

    setRiskProgress(riskCardio, valCardio, 14, 'Low Risk', 'green');
    setRiskProgress(riskGlycemic, valGlycemic, 8, 'Optimal', 'green');
    setRiskProgress(riskRes, valRes, 48, 'Moderate Alert', 'orange');
  } else if (patientId === 'sarah') {
    if (hrVal) hrVal.textContent = 76;
    if (spo2Val) spo2Val.textContent = 99;

    setRiskProgress(riskCardio, valCardio, 22, 'Low Risk', 'green');
    setRiskProgress(riskGlycemic, valGlycemic, 65, 'High Risk Indicator', 'red');
    setRiskProgress(riskRes, valRes, 12, 'Optimal', 'green');
  } else if (patientId === 'john') {
    if (hrVal) hrVal.textContent = 88;
    if (spo2Val) spo2Val.textContent = 95;

    setRiskProgress(riskCardio, valCardio, 85, 'Critical Arrhythmia Alert', 'red');
    setRiskProgress(riskGlycemic, valGlycemic, 42, 'Moderate Alert', 'orange');
    setRiskProgress(riskRes, valRes, 35, 'Moderate Alert', 'orange');
  }
}

function setRiskProgress(barEl, valEl, percentage, text, colorClass) {
  if (barEl) {
    barEl.style.width = `${percentage}%`;
    barEl.className = `risk-bar-fill bg-${colorClass}`;
  }
  if (valEl) {
    valEl.textContent = `${percentage}% (${text})`;
  }
}

window.handlePrescriptionSubmit = function(e) {
  e.preventDefault();
  const med = document.getElementById('rx-med').value.trim();
  const dose = document.getElementById('rx-dosage').value.trim();
  const freq = document.getElementById('rx-freq').value.trim();
  const remarks = document.getElementById('rx-notes').value.trim();

  // Alert doctor
  alert(`Success: E-prescription for ${med} dispatched to pharmacy cloud system.`);

  // Append new pill item in local storage dynamically so it mirrors in the Patient's Pills mobile tabs
  let pills = JSON.parse(localStorage.getItem('hs-pills') || '[]');
  pills.push({
    name: med,
    dose: dose,
    schedule: freq
  });
  localStorage.setItem('hs-pills', JSON.stringify(pills));
  renderPillLists();

  // Reset form
  document.getElementById('prescription-form').reset();

  logAdminEvent("E-RX", `E-prescription signed by Dr. Croft: ${med} ${dose} (${freq}) sent to user pharmacy gateway.`);
};

function logAdminEvent(tag, text) {
  const syslog = document.getElementById('admin-syslog');
  if (!syslog) return;

  const timeStr = new Date().toLocaleTimeString();
  const logLine = document.createElement('div');
  logLine.className = 'log-line';
  logLine.innerHTML = `<span class="log-time">[${timeStr}]</span> <span class="log-tag bg-blue">${tag}</span> ${text}`;
  
  syslog.appendChild(logLine);
  syslog.scrollTop = syslog.scrollHeight;
}

// Clear logs button
const clearBtn = document.getElementById('clear-admin-logs');
if (clearBtn) {
  clearBtn.addEventListener('click', () => {
    const syslog = document.getElementById('admin-syslog');
    if (syslog) syslog.innerHTML = '';
  });
}

/* ==========================================================================
   12. TECHNICAL ARCHITECTURE CODE HUB SWITCHER
   ========================================================================== */
const mockCodeBlocks = {
  fastapi: {
    fileName: 'main.py (FastAPI App Entry)',
    lang: 'python',
    code: `from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import numpy as np
import joblib

app = FastAPI(title="HealthSphere AI Core Engine", version="1.0.0")

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Scikit-Learn Prediction Models
try:
    cardio_model = joblib.load("models/cardio_risk_xgb.pkl")
    diabetes_model = joblib.load("models/diabetes_svm.pkl")
except Exception:
    # Fallback weights mock
    cardio_model = None

class WearableData(BaseModel):
    heart_rate_avg: float
    spo2_avg: float
    sleep_efficiency: float
    systolic_bp: int
    diastolic_bp: int

@app.post("/api/v1/predict/disease-risk", tags=["AI Engine"])
async def predict_risk(data: WearableData):
    """
    Computes disease probabilities using loaded SVM/XGBoost models
    """
    if not cardio_model:
        # High fidelity placeholder prediction logic
        risk_score = (data.heart_rate_avg * 0.4) + ((100 - data.spo2_avg) * 5) + (data.systolic_bp * 0.2)
        probability = min(0.99, max(0.01, risk_score / 200))
        return {
            "cardio_arrythmia_probability": float(probability),
            "risk_classification": "High" if probability > 0.7 else "Moderate" if probability > 0.4 else "Low",
            "model_engine": "XGBoost Classifier v2.4"
        }
    
    # Feature shape mapping
    features = np.array([[data.heart_rate_avg, data.spo2_avg, data.systolic_bp, data.diastolic_bp]])
    probability = cardio_model.predict_proba(features)[0][1]
    return {"cardio_arrythmia_probability": float(probability)}
`
  },
  node: {
    fileName: 'server.js (Express & WebSockets Gateway)',
    lang: 'javascript',
    code: `const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.json());

// Token Authentication validation middleware
const authenticateJWT = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader) {
        const token = authHeader.split(' ')[1];
        jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
            if (err) return res.sendStatus(403);
            req.user = user;
            next();
        });
    } else {
        res.sendStatus(401);
    }
};

// Real-Time Wearable Telemetry Websocket Server
wss.on('connection', (ws, req) => {
    console.log('New client sync connection established');
    
    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            // Verify JWT before saving data
            if (data.token) {
                const decoded = jwt.verify(data.token, process.env.JWT_SECRET);
                // Broadcast vitals payload to listening doctors
                wss.clients.forEach(client => {
                    if (client !== ws && client.readyState === WebSocket.OPEN) {
                        client.send(JSON.stringify({
                            patientId: decoded.id,
                            vitals: data.vitals
                        }));
                    }
                });
            }
        } catch(e) {
            ws.send(JSON.stringify({ error: "Invalid auth token or telemetry payload" }));
        }
    });
});

server.listen(5000, () => console.log('WebSocket Gateway listening on port 5000'));
`
  },
  mongodb: {
    fileName: 'PatientSchema.js (Mongoose ODM)',
    lang: 'javascript',
    code: `const mongoose = require('mongoose');

const VitalsLogSchema = new mongoose.Schema({
    timestamp: { type: Date, default: Date.now },
    heartRate: Number,
    spo2: Number,
    bloodPressure: {
        systolic: Number,
        diastolic: Number
    },
    glucose: Number
});

const PatientRecordSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    bloodGroup: { type: String, required: true },
    allergies: [String],
    conditions: [String],
    emergencyContacts: [{
        name: String,
        phone: String,
        relation: String
    }],
    wearableDevice: {
        deviceType: { type: String, enum: ['AppleWatch', 'Oura', 'Fitbit', 'Garmin'] },
        deviceId: String,
        lastSynced: Date
    },
    vitalsHistory: [VitalsLogSchema],
    prescriptions: [{
        medicationName: String,
        dosage: String,
        frequency: String,
        prescribingDoctor: String,
        createdAt: { type: Date, default: Date.now }
    }],
    emergencyQrToken: { type: String, unique: true }
}, { timestamps: true });

module.exports = mongoose.model('PatientRecord', PatientRecordSchema);
`
  },
  cloud: {
    fileName: 'aws-architecture-deployment.yaml (Cloud Config)',
    lang: 'yaml',
    code: `# AWS Elastic Container Service (ECS) Fargate Task definition
apiVersion: ecs/v1
Kind: TaskDefinition
Metadata:
  Name: healthsphere-ai-api
Spec:
  ContainerDefinitions:
    - Name: fastapi-engine
      Image: 123456789012.dkr.ecr.us-east-1.amazonaws.com/healthsphere-api:latest
      Cpu: 512
      Memory: 1024
      PortMappings:
        - ContainerPort: 8000
          HostPort: 8000
      Environment:
        - Name: MONGO_URI
          ValueFrom: arn:aws:secretsmanager:us-east-1:secret:db_uri
        - Name: JWT_SECRET
          ValueFrom: arn:aws:secretsmanager:us-east-1:secret:jwt_key
      LogConfiguration:
        LogDriver: awslogs
        Options:
          Awslogs-group: /ecs/healthsphere-logs
          Awslogs-region: us-east-1

# Firebase Client SDK Initializer config snippet
const firebaseConfig = {
  apiKey: "AIzaSyAs-HS-FakeApiKey_1234",
  authDomain: "healthsphere-ai.firebaseapp.com",
  projectId: "healthsphere-ai",
  storageBucket: "healthsphere-ai.appspot.com",
  messagingSenderId: "10987654321",
  appId: "1:10987654321:web:abcdef123456"
};
`
  },
  ai: {
    fileName: 'disease_prediction_neural_net.py (TensorFlow)',
    lang: 'python',
    code: `import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers

def build_disease_predictor_model(input_shape):
    """
    Constructs a Deep Neural Network (DNN) with dropout regularization
    for multi-label health risk predictions (Diabetes, Hypertension, Stroke).
    """
    model = keras.Sequential([
        layers.Input(shape=(input_shape,)),
        
        # Dense Layer 1
        layers.Dense(128, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.3),
        
        # Dense Layer 2
        layers.Dense(64, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.2),
        
        # Dense Layer 3
        layers.Dense(32, activation='relu'),
        
        # Output layer with sigmoid activation for independent probability outputs
        layers.Dense(3, activation='sigmoid') # Indices: [Diabetes, Hypertension, Stroke]
    ])
    
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=0.001),
        loss='binary_crossentropy',
        metrics=['accuracy', tf.keras.metrics.AUC()]
    )
    return model

# Sample compilation
if __name__ == "__main__":
    predictor = build_disease_predictor_model(input_shape=12) # 12 aggregate metrics
    predictor.summary()
`
  }
};

function initArchitectureCodeHub() {
  const tabs = document.querySelectorAll('.arch-tab-btn');
  const codeBlock = document.getElementById('code-block');
  const fileNameEl = document.getElementById('code-file-name');
  const copyBtn = document.getElementById('copy-code-btn');

  function renderCode(key) {
    const data = mockCodeBlocks[key];
    if (!data || !codeBlock) return;

    // Set text
    codeBlock.textContent = data.code;
    
    // Set file header
    if (fileNameEl) fileNameEl.textContent = data.fileName;

    // Reset copy button status
    if (copyBtn) {
      copyBtn.innerHTML = '<i data-lucide="copy"></i> Copy Code';
      lucide.createIcons();
    }
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      const archKey = tab.getAttribute('data-arch');
      renderCode(archKey);
    });
  });

  // Copy code handler
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      if (codeBlock) {
        navigator.clipboard.writeText(codeBlock.textContent)
          .then(() => {
            copyBtn.innerHTML = '<i data-lucide="check"></i> Copied!';
            lucide.createIcons();
            setTimeout(() => {
              copyBtn.innerHTML = '<i data-lucide="copy"></i> Copy Code';
              lucide.createIcons();
            }, 2000);
          })
          .catch(err => {
            console.error("Clipboard write failure", err);
          });
      }
    });
  }

  // Load first code tab initially
  renderCode('fastapi');
}

/* ==========================================================================
   13. HEALTHSPHERE AI INTERACTIVE DASHBOARD SUB-SYSTEM
   ========================================================================== */
let calorieState = {
  goal: 2000,
  food: 824,
  exercise: 412,
  carbs: 102,
  carbsGoal: 250,
  protein: 58,
  proteinGoal: 130,
  fat: 24,
  fatGoal: 65
};

function initInteractiveDashboard() {
  // Toggle between Wellness score and AI Disease Predictions
  const btnWellness = document.getElementById('btn-show-wellness');
  const btnPredict = document.getElementById('btn-show-prediction');
  const divWellness = document.getElementById('wellness-mode-content');
  const divPredict = document.getElementById('prediction-mode-content');
  const btnXai = document.getElementById('xai-toggle');
  const boxXai = document.getElementById('xai-info-box');

  if (btnWellness && btnPredict) {
    btnWellness.addEventListener('click', () => {
      btnWellness.classList.add('active');
      btnPredict.classList.remove('active');
      if (divWellness) divWellness.classList.remove('hidden');
      if (divPredict) divPredict.classList.add('hidden');
    });

    btnPredict.addEventListener('click', () => {
      btnPredict.classList.add('active');
      btnWellness.classList.remove('active');
      if (divPredict) divPredict.classList.remove('hidden');
      if (divWellness) divWellness.classList.add('hidden');
    });
  }

  if (btnXai && boxXai) {
    btnXai.addEventListener('click', () => {
      boxXai.classList.toggle('hidden');
    });
  }

  // Set initial calorie calculations
  updateCalorieDashboard();
  updateGoalsStatus();
}

function updateCalorieDashboard() {
  const rem = calorieState.goal - calorieState.food + calorieState.exercise;
  
  // Update texts
  safeUpdateText('calorie-remaining', rem.toLocaleString());
  safeUpdateText('calorie-goal', calorieState.goal.toLocaleString());
  safeUpdateText('calorie-food', calorieState.food.toLocaleString());
  safeUpdateText('calorie-exercise', calorieState.exercise.toLocaleString());

  safeUpdateText('macro-carbs-val', `${calorieState.carbs}g / ${calorieState.carbsGoal}g`);
  safeUpdateText('macro-protein-val', `${calorieState.protein}g / ${calorieState.proteinGoal}g`);
  safeUpdateText('macro-fat-val', `${calorieState.fat}g / ${calorieState.fatGoal}g`);

  // Progress bars
  const carbsBar = document.getElementById('macro-carbs-bar');
  if (carbsBar) carbsBar.style.width = `${Math.min(100, (calorieState.carbs / calorieState.carbsGoal) * 100)}%`;

  const proBar = document.getElementById('macro-protein-bar');
  if (proBar) proBar.style.width = `${Math.min(100, (calorieState.protein / calorieState.proteinGoal) * 100)}%`;

  const fatBar = document.getElementById('macro-fat-bar');
  if (fatBar) fatBar.style.width = `${Math.min(100, (calorieState.fat / calorieState.fatGoal) * 100)}%`;

  // Sync to Mobile Simulators
  safeUpdateText('ios-cal-rem', rem.toLocaleString());
  safeUpdateText('ios-cal-food', calorieState.food.toLocaleString());
  safeUpdateText('ios-cal-burn', calorieState.exercise.toLocaleString());

  safeUpdateText('android-cal-rem', rem.toLocaleString());
  safeUpdateText('android-cal-food', calorieState.food.toLocaleString());
  safeUpdateText('android-cal-burn', calorieState.exercise.toLocaleString());

  // Mirror variables into activeVitals for consistency
  activeVitals.calories = calorieState.exercise;
  updateUIWithVitals();
}

// Interactive Water Intake
window.addWaterVolume = function(amount) {
  activeVitals.water += amount;
  
  // Sound synthesizer feedback
  playEmergencyBeep(523.25, 0.1); // C5 note beep
  setTimeout(() => playEmergencyBeep(659.25, 0.15), 80); // E5 note beep
  
  updateWaterUI();
};

window.resetWaterVolume = function() {
  activeVitals.water = 0;
  playEmergencyBeep(329.63, 0.2); // E4 flat beep
  updateWaterUI();
};

function updateWaterUI() {
  safeUpdateText('vital-water', activeVitals.water.toLocaleString());
  const waterFill = document.getElementById('water-fill');
  if (waterFill) {
    const percentage = Math.min(100, (activeVitals.water / 2500) * 100);
    waterFill.style.height = `${percentage}%`;
  }
  updateUIWithVitals();
}

// Interactive Medication checklist
window.toggleMedication = function(checkbox) {
  const container = document.getElementById('dashboard-meds-list');
  if (!container) return;

  const total = container.querySelectorAll('input[type="checkbox"]').length;
  const taken = container.querySelectorAll('input[type="checkbox"]:checked').length;
  
  safeUpdateText('med-taken-count', `${taken}/${total}`);
  
  playEmergencyBeep(587.33, 0.1); // D5 quick feedback
  
  logAdminEvent("MEDS", `Medication adherence updated. Done: ${taken}/${total}`);
};

// Interactive Goals Checklist status
window.updateGoalsStatus = function() {
  const checklist = document.querySelector('.goals-todo-list');
  if (!checklist) return;

  const checkboxes = checklist.querySelectorAll('input[type="checkbox"]');
  const total = checkboxes.length;
  const checked = checklist.querySelectorAll('input[type="checkbox"]:checked').length;

  safeUpdateText('goals-completed-text', `${checked}/${total}`);
  
  const percentageBar = document.getElementById('goals-percentage-bar');
  if (percentageBar) {
    const percent = Math.min(100, (checked / total) * 100);
    percentageBar.style.width = `${percent}%`;
  }

  // Earn hiking badge if 8k steps goal checked
  const stepsCheck = checkboxes[2]; // Hit 8000 steps is 3rd item
  const hikerBadge = document.querySelector('.earned-badge[title*="step goal"]');
  if (hikerBadge) {
    if (stepsCheck && stepsCheck.checked) {
      hikerBadge.classList.remove('locked');
    } else {
      hikerBadge.classList.add('locked');
    }
  }
};

// Dashboard mood logging
window.logDashboardMood = function(mood) {
  safeUpdateText('dashboard-mood-label', mood);
  
  // Synthesize soft mood confirmation sound
  playEmergencyBeep(440, 0.1);
  setTimeout(() => playEmergencyBeep(554.37, 0.12), 60);
  setTimeout(() => playEmergencyBeep(659.25, 0.15), 120);

  logAdminEvent("MOOD", `Dashboard mood log submitted: ${mood}`);
  
  // Update AI insights warning text dynamically
  const insightText = document.getElementById('dynamic-insight');
  if (insightText) {
    if (mood === 'Anxious') {
      insightText.textContent = "AI Warning: Your telemetry logs high pulse variability corresponding to logged Anxiety. Initiate 4-7-8 Breathing immediately.";
    } else if (mood === 'Happy') {
      insightText.textContent = "AI Insight: Serotonin indexes are aligned with positive sleep efficiency. Keep up your current activity levels.";
    } else {
      insightText.textContent = "AI Analysis: Stress indicators are resting at baseline level. Water indices remain below target volumes.";
    }
  }
};


/* ==========================================================================
   14. HEALTHSPHERE AI INTERACTIVE MODALS & TRACKERS
   ========================================================================== */
function initInteractiveModals() {
  const modalFood = document.getElementById('modal-food-tracker');
  const modalWorkout = document.getElementById('modal-workout-logger');
  const modalBreathe = document.getElementById('modal-breathe-guide');

  // Trigger buttons
  const btnOpenFood = document.getElementById('btn-open-food-modal');
  const btnOpenWorkout = document.getElementById('btn-open-workout-modal');
  const btnOpenBreathe = document.getElementById('btn-open-breathe');

  // Close buttons
  const btnCloseFood = document.getElementById('btn-close-food');
  const btnCloseWorkout = document.getElementById('btn-close-workout');
  const btnCloseBreathe = document.getElementById('btn-close-breathe');

  // Open modals
  if (btnOpenFood) btnOpenFood.addEventListener('click', () => modalFood.classList.remove('hidden'));
  if (btnOpenWorkout) btnOpenWorkout.addEventListener('click', () => modalWorkout.classList.remove('hidden'));
  if (btnOpenBreathe) btnOpenBreathe.addEventListener('click', () => modalBreathe.classList.remove('hidden'));

  // Close modals
  if (btnCloseFood) btnCloseFood.addEventListener('click', () => modalFood.classList.add('hidden'));
  if (btnCloseWorkout) btnCloseWorkout.addEventListener('click', () => modalWorkout.classList.add('hidden'));
  if (btnCloseBreathe) btnCloseBreathe.addEventListener('click', () => {
    modalBreathe.classList.add('hidden');
    stopBreathingExercise();
  });

  // Tabs inside Food Tracker Modal
  const tabSearch = document.getElementById('tab-food-search');
  const tabAi = document.getElementById('tab-food-ai');
  const panelSearch = document.getElementById('panel-food-search');
  const panelAi = document.getElementById('panel-food-ai');

  if (tabSearch && tabAi) {
    tabSearch.addEventListener('click', () => {
      tabSearch.classList.add('active');
      tabAi.classList.remove('active');
      panelSearch.classList.add('active');
      panelAi.classList.remove('active');
    });

    tabAi.addEventListener('click', () => {
      tabAi.classList.add('active');
      tabSearch.classList.remove('active');
      panelAi.classList.add('active');
      panelSearch.classList.remove('active');
    });
  }

  // Barcode Scanner simulator
  const btnBarcode = document.getElementById('btn-simulate-barcode');
  const camView = document.getElementById('barcode-cam');
  if (btnBarcode) {
    btnBarcode.addEventListener('click', () => {
      camView.classList.remove('hidden');
      btnBarcode.textContent = "Accessing Neural Camera Hub...";
      
      playEmergencyBeep(400, 0.1);

      setTimeout(() => {
        camView.classList.add('hidden');
        btnBarcode.textContent = "Scan Barcode Camera";
        
        // Log custom items
        logFoodItem("Organic Protein Crunch Bar", 240, 28, 20, 8);
        modalFood.classList.add('hidden');
        alert("Barcode Scanned successfully!\nAdded: Organic Protein Crunch Bar (+240 kcal)");
      }, 2500);
    });
  }

  // AI photo scanner drag/drop file simulate
  const dropzone = document.getElementById('ai-photo-dropzone');
  const scanLoading = document.getElementById('ai-scan-loading');
  const scanOutput = document.getElementById('ai-scan-output');

  if (dropzone) {
    dropzone.addEventListener('click', () => {
      dropzone.classList.add('hidden');
      if (scanLoading) scanLoading.classList.remove('hidden');

      setTimeout(() => {
        if (scanLoading) scanLoading.classList.add('hidden');
        if (scanOutput) scanOutput.classList.remove('hidden');
        
        playEmergencyBeep(880, 0.1);
        setTimeout(() => playEmergencyBeep(1100, 0.12), 100);
      }, 2000);
    });
  }

  const btnAddAiMeal = document.getElementById('btn-add-ai-meal');
  if (btnAddAiMeal) {
    btnAddAiMeal.addEventListener('click', () => {
      // Add Salmon Meal: 465 kcal, C: 45g (broc/rice), P: 47g (salmon), F: 12g (salmon/oil)
      logFoodItem("AI Segmented Plate: Salmon & Veggies", 465, 45, 47, 12);
      modalFood.classList.add('hidden');
      
      // Reset dropzone UI for next scan
      dropzone.classList.remove('hidden');
      scanOutput.classList.add('hidden');
    });
  }

  // Workout duration auto calorie calculate
  const selectWorkout = document.getElementById('workout-type');
  const inputDuration = document.getElementById('workout-duration');
  const inputCalories = document.getElementById('workout-calories');
  const coachTip = document.getElementById('workout-coach-tip');

  const workoutCalorieFactors = {
    Running: 11,
    Walking: 4.5,
    Cycling: 7.5,
    Swimming: 8,
    Yoga: 3,
    Gym: 6,
    HIIT: 12.5
  };

  const workoutCoachAdvice = {
    Running: "Target heart rate zone: 135-155 BPM. Maintain consistent stride. Hydrate before starting.",
    Walking: "Perfect recovery workout. Helps flush out lactic acid without elevating cortisol levels.",
    Cycling: "Builds low-impact aerobic capacity. Suggest cadences of 80-90 RPM for metabolic endurance.",
    Swimming: "Total body structural alignment. Low joint wear. Active recovery recommendation.",
    Yoga: "Stretches muscle fibers and enhances deep cellular breathing. Reduces adrenaline metrics.",
    Gym: "Maintains lean muscle mass indexes. Suggest resting 90s between progressive loading sets.",
    HIIT: "High metabolic surge. Excellent for lipid conversion. Monitor heart rate recovery curve closely."
  };

  function updateWorkoutMath() {
    const type = selectWorkout.value;
    const dur = parseInt(inputDuration.value) || 0;
    const factor = workoutCalorieFactors[type] || 5;
    
    const kcal = Math.round(dur * factor);
    inputCalories.value = kcal;

    coachTip.textContent = workoutCoachAdvice[type] || "";
  }

  if (selectWorkout && inputDuration) {
    selectWorkout.addEventListener('change', updateWorkoutMath);
    inputDuration.addEventListener('input', updateWorkoutMath);
  }

  // Breathing Box Session state
  const btnStartBreathe = document.getElementById('btn-start-breathe');
  const btnStopBreathe = document.getElementById('btn-stop-breathe');

  if (btnStartBreathe && btnStopBreathe) {
    btnStartBreathe.addEventListener('click', startBreathingExercise);
    btnStopBreathe.addEventListener('click', stopBreathingExercise);
  }
}

// Log Food item directly
window.logFoodItem = function(name, calories, carbs, protein, fat) {
  calorieState.food += calories;
  calorieState.carbs += carbs;
  calorieState.protein += protein;
  calorieState.fat += fat;

  updateCalorieDashboard();
  
  // Log inside admin operations
  logAdminEvent("NUTRITION", `Food logged: ${name} (+${calories} kcal, C:${carbs}g, P:${protein}g, F:${fat}g)`);

  // Verify and mark off checklist item
  const checklist = document.querySelector('.goals-todo-list');
  if (checklist) {
    const checkboxes = checklist.querySelectorAll('input[type="checkbox"]');
    if (checkboxes[0]) {
      checkboxes[0].checked = true;
      updateGoalsStatus();
    }
  }
};

// Handle Workout submit form
window.handleWorkoutSubmit = function(e) {
  e.preventDefault();
  const type = document.getElementById('workout-type').value;
  const duration = parseInt(document.getElementById('workout-duration').value) || 0;
  const calories = parseInt(document.getElementById('workout-calories').value) || 0;

  // Add exercise to dashboard
  calorieState.exercise += calories;
  updateCalorieDashboard();

  // Close workout modal
  document.getElementById('modal-workout-logger').classList.add('hidden');
  document.getElementById('workout-log-form').reset();

  logAdminEvent("FITNESS", `Workout Logged: ${type} for ${duration} mins (+${calories} kcal burned)`);
  alert(`Workout logged successfully!\nActive Burn: +${calories} kcal`);

  // Mark workout checkbox
  const checklist = document.querySelector('.goals-todo-list');
  if (checklist) {
    const checkboxes = checklist.querySelectorAll('input[type="checkbox"]');
    if (checkboxes[3]) {
      checkboxes[3].checked = true;
      updateGoalsStatus();
    }
  }
};

// Breathing guide timing loop variables
let breatheTimer = null;
let breatheSequenceIndex = 0;

function startBreathingExercise() {
  const btnStart = document.getElementById('btn-start-breathe');
  const btnStop = document.getElementById('btn-stop-breathe');
  const instruction = document.getElementById('breathe-instruction');
  const ball = document.getElementById('breathe-ball');

  if (!btnStart || !instruction || !ball) return;

  btnStart.classList.add('hidden');
  if (btnStop) btnStop.classList.remove('hidden');

  breatheSequenceIndex = 0;
  runBreatheStep();
}

function stopBreathingExercise() {
  const btnStart = document.getElementById('btn-start-breathe');
  const btnStop = document.getElementById('btn-stop-breathe');
  const instruction = document.getElementById('breathe-instruction');
  const ball = document.getElementById('breathe-ball');

  if (breatheTimer) clearTimeout(breatheTimer);
  
  if (btnStart) btnStart.classList.remove('hidden');
  if (btnStop) btnStop.classList.add('hidden');
  if (instruction) instruction.textContent = "Click Start";
  if (ball) {
    ball.className = "breathe-circle";
  }
}

function runBreatheStep() {
  const instruction = document.getElementById('breathe-instruction');
  const ball = document.getElementById('breathe-ball');
  if (!instruction || !ball) return;

  // Box breath stages sequence:
  // 0: Inhale for 4 seconds
  // 1: Hold breath for 7 seconds
  // 2: Exhale for 8 seconds
  // Loops back
  const state = breatheSequenceIndex % 3;
  let duration = 4000;

  if (state === 0) {
    instruction.textContent = "Breathe In...";
    ball.className = "breathe-circle inhale";
    playEmergencyBeep(523.25, 0.15); // startup tone
    duration = 4000;
  } else if (state === 1) {
    instruction.textContent = "Hold...";
    ball.className = "breathe-circle inhale hold";
    playEmergencyBeep(659.25, 0.15);
    duration = 7000;
  } else if (state === 2) {
    instruction.textContent = "Exhale...";
    ball.className = "breathe-circle";
    playEmergencyBeep(392.00, 0.3); // release tone
    duration = 8000;
  }

  breatheSequenceIndex++;
  breatheTimer = setTimeout(runBreatheStep, duration);
}


/* ==========================================================================
   15. DEVELOPER API HUB PLAYGROUND INITIALIZER
   ========================================================================== */
const developerEndpoints = {
  auth: {
    url: 'POST /api/v1/auth/login',
    req: `{\n  "email": "alexander.vance@clinic.org",\n  "password": "MfaSecured_Password123"\n}`,
    res: `{\n  "status": "success",\n  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjYwN2YxZjFhOWIy...",\n  "mfa_required": false,\n  "expires_in": 3600\n}`
  },
  vitals: {
    url: 'GET /api/v1/patient/vitals?id=alexander',
    req: `Header: Authorization = Bearer eyJhbGciOi...`,
    res: `{\n  "patient_id": "alexander",\n  "vitals": {\n    "heart_rate": 72,\n    "blood_pressure": "120/80",\n    "spo2": 98,\n    "glucose": 95,\n    "steps": 8429\n  },\n  "timestamp": "2026-08-05T20:41:00Z"\n}`
  },
  symptoms: {
    url: 'POST /api/v1/clinical/symptom-check',
    req: `{\n  "symptoms": ["cough", "mild fever", "chest congestion"],\n  "history": "asthma"\n}`,
    res: `{\n  "conditions": [\n    {\n      "name": "Influenza-like Illness",\n      "probability": 0.82,\n      "severity": "Moderate"\n    }\n  ],\n  "clinical_recommendation": "Rest, hydrate, and log temperatures. Monitor asthma metrics."\n}`
  },
  risk: {
    url: 'POST /api/v1/predict/disease-risk',
    req: `{\n  "heart_rate_avg": 72,\n  "spo2_avg": 98,\n  "systolic_bp": 120,\n  "diastolic_bp": 80,\n  "glucose": 95\n}`,
    res: `{\n  "cardio_arrythmia_probability": 0.14,\n  "risk_classification": "Low",\n  "model_engine": "XGBoost Classifier v2.4"\n}`
  }
};

window.executeApiEndpoint = function(key) {
  const data = developerEndpoints[key];
  const screen = document.getElementById('api-playground-response');
  const label = document.getElementById('api-playground-url');
  const reqBody = document.getElementById('api-playground-req');

  if (!screen || !label || !reqBody || !data) return;

  label.textContent = data.url;
  reqBody.textContent = data.req;
  
  // Loading effect
  screen.textContent = "Processing REST endpoint request on Cloud Cluster...";
  
  playEmergencyBeep(600, 0.05);

  setTimeout(() => {
    screen.textContent = data.res;
    playEmergencyBeep(700, 0.05);
  }, 400);
};

/* ==========================================================================
   16. MOBILE SIMULATORS INTERACTIVE WORKOUT STOPWATCH TIMERS
   ========================================================================== */
let mobileStopwatchState = {
  ios: { timer: null, seconds: 0, active: false },
  android: { timer: null, seconds: 0, active: false }
};

window.toggleMobileStopwatch = function(os) {
  const state = mobileStopwatchState[os];
  const btnStart = document.getElementById(`${os}-btn-start-run`);
  const btnLog = document.getElementById(`${os}-btn-log-run`);
  const timeDisplay = document.getElementById(`${os}-stopwatch-time`);
  const kcalDisplay = document.getElementById(`${os}-stopwatch-kcal`);

  if (!state || !btnStart || !btnLog || !timeDisplay || !kcalDisplay) return;

  if (!state.active) {
    // Start stopwatch
    state.active = true;
    btnStart.textContent = "Pause Run";
    btnStart.className = "btn btn-secondary btn-xs";
    btnLog.disabled = false;

    playEmergencyBeep(660, 0.1);

    state.timer = setInterval(() => {
      state.seconds++;
      
      // Update displays
      const mins = Math.floor(state.seconds / 60);
      const secs = state.seconds % 60;
      timeDisplay.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      
      // 11 kcal/min = ~0.183 kcal/second
      const kcal = Math.round(state.seconds * 0.183);
      kcalDisplay.textContent = `${kcal} kcal`;
      
      // Fluctuate heart rate slightly based on run simulation
      if (activeVitals.heartRate < 140 && state.seconds % 5 === 0) {
        activeVitals.heartRate += Math.floor(Math.random() * 5) + 3;
        updateUIWithVitals();
      }
    }, 1000);
  } else {
    // Pause stopwatch
    state.active = false;
    btnStart.textContent = "Resume Run";
    btnStart.className = "btn btn-primary btn-xs";
    
    playEmergencyBeep(440, 0.1);
    
    if (state.timer) {
      clearInterval(state.timer);
      state.timer = null;
    }
  }
};

window.logMobileRun = function(os) {
  const state = mobileStopwatchState[os];
  const btnStart = document.getElementById(`${os}-btn-start-run`);
  const btnLog = document.getElementById(`${os}-btn-log-run`);
  const timeDisplay = document.getElementById(`${os}-stopwatch-time`);
  const kcalDisplay = document.getElementById(`${os}-stopwatch-kcal`);

  if (!state || !btnStart || !btnLog || !timeDisplay || !kcalDisplay) return;

  // Stop interval if active
  if (state.timer) {
    clearInterval(state.timer);
    state.timer = null;
  }

  const loggedKcal = Math.round(state.seconds * 0.183);
  const durationMins = Math.round(state.seconds / 60) || 1;

  // Add exercise to core dashboard state
  calorieState.exercise += loggedKcal;
  updateCalorieDashboard();

  // Logging and feedback sound
  playEmergencyBeep(523.25, 0.1);
  setTimeout(() => playEmergencyBeep(659.25, 0.15), 100);

  logAdminEvent("FITNESS", `Mobile Simulator logged workout: Running ${durationMins} mins, +${loggedKcal} kcal.`);
  alert(`Activity logged successfully via Mobile App!\nDuration: ${durationMins} mins\nBurned: +${loggedKcal} kcal`);

  // Reset stopwatch state
  state.active = false;
  state.seconds = 0;
  timeDisplay.textContent = "00:00";
  kcalDisplay.textContent = "0 kcal";
  btnStart.textContent = "Start Run";
  btnStart.className = "btn btn-primary btn-xs";
  btnLog.disabled = true;

  // Drop heart rate back to resting gradually
  setTimeout(() => {
    activeVitals.heartRate = 72;
    updateUIWithVitals();
  }, 3000);

  // Check off exercise checklist item
  const checklist = document.querySelector('.goals-todo-list');
  if (checklist) {
    const checkboxes = checklist.querySelectorAll('input[type="checkbox"]');
    if (checkboxes[3]) {
      checkboxes[3].checked = true;
      updateGoalsStatus();
    }
  }
};


