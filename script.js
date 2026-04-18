document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const uploadZone = document.getElementById('uploadZone');
    const importBtn = document.getElementById('importBtn');
    const browseBtn = document.getElementById('browseBtn');
    const fileInput = document.getElementById('fileInput');
    const youtubeLink = document.getElementById('youtubeLink');
    const processingSection = document.getElementById('processingSection');
    const resultsSection = document.getElementById('resultsSection');
    const shortsGrid = document.getElementById('shortsGrid');
    const shortCardTemplate = document.getElementById('shortCardTemplate');
    const navLinks = document.querySelectorAll('.nav-link');
    const viewSections = document.querySelectorAll('.view-section');

    // Navigation Logic
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active from all links and sections
            navLinks.forEach(l => l.classList.remove('active'));
            viewSections.forEach(s => s.classList.add('hidden'));
            
            // Add active to clicked link
            link.classList.add('active');
            
            // Show target section
            const targetId = link.getAttribute('data-target');
            document.getElementById(targetId).classList.remove('hidden');
        });
    });

    // Drag and drop setup
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        uploadZone.addEventListener(eventName, () => {
            uploadZone.classList.add('drag-active');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        uploadZone.addEventListener(eventName, () => {
            uploadZone.classList.remove('drag-active');
        }, false);
    });

    uploadZone.addEventListener('drop', (e) => {
        let dt = e.dataTransfer;
        let files = dt.files;
        if(files.length > 0) {
            startProcessing(files[0]);
        }
    });

    // Button actions
    browseBtn.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', () => {
        if(fileInput.files.length > 0) {
            startProcessing(fileInput.files[0]);
        }
    });

    importBtn.addEventListener('click', () => {
        if(youtubeLink.value.trim() !== '') {
            startProcessing();
        } else {
            youtubeLink.style.borderColor = '#ff5e00';
            setTimeout(() => youtubeLink.style.borderColor = '', 1000);
        }
    });

    // Processing Flow
    function startProcessing(file = null) {
        // Calculate and deduct actual minutes
        const minsCounter = document.getElementById('minsCounter');
        let currentMins = parseInt(minsCounter.innerText.replace(/,/g, ''));
        
        let deductMinutes = 60; // Default for YouTube URLs
        
        if (file && file.type.startsWith('video/')) {
            const videoObj = document.createElement('video');
            videoObj.preload = 'metadata';
            videoObj.onloadedmetadata = function() {
                window.URL.revokeObjectURL(videoObj.src);
                deductMinutes = Math.max(1, Math.ceil(videoObj.duration / 60));
                
                // Animate token deduction
                minsCounter.innerText = (currentMins - deductMinutes).toLocaleString();
                minsCounter.style.color = '#ff5e00';
                setTimeout(() => minsCounter.style.color = '', 1500);
            };
            videoObj.src = URL.createObjectURL(file);
        } else {
            // Deduct default
            minsCounter.innerText = (currentMins - deductMinutes).toLocaleString();
            minsCounter.style.color = '#ff5e00';
            setTimeout(() => minsCounter.style.color = '', 1500);
        }

        // Hide upload, show processing
        uploadZone.classList.add('hidden');
        document.querySelector('.hero-section').style.display = 'none';
        processingSection.classList.remove('hidden');
        
        // Scroll to top
        window.scrollTo({top: 0, behavior: 'smooth'});

        // Step definitions
        const steps = [
            { id: 1, duration: 2500 }, // Transcribing
            { id: 2, duration: 3500 }, // Analyzing Context
            { id: 3, duration: 2000 }, // Cropping
            { id: 4, duration: 2500 }  // Captions
        ];

        let currentStepIndex = 0;

        function processNextStep() {
            if (currentStepIndex >= steps.length) {
                // Done processing
                setTimeout(showResults, 1000);
                return;
            }

            const step = steps[currentStepIndex];
            const stepEl = document.getElementById(`step-${step.id}`);
            const progressBar = document.getElementById(`progress-${step.id}`);
            const statusIcon = stepEl.querySelector('.step-status i');

            // Set active
            stepEl.classList.add('active');

            // Animate progress
            let progress = 0;
            const intervalTime = 50;
            const stepAmount = 100 / (step.duration / intervalTime);

            const timer = setInterval(() => {
                progress += stepAmount;
                if (progress >= 100) {
                    progress = 100;
                    clearInterval(timer);
                    
                    // Complete step
                    stepEl.classList.remove('active');
                    stepEl.classList.add('completed');
                    progressBar.style.width = '100%';
                    statusIcon.className = 'fa-solid fa-check';
                    
                    currentStepIndex++;
                    setTimeout(processNextStep, 500); // Wait a bit before next step
                } else {
                    progressBar.style.width = `${progress}%`;
                }
            }, intervalTime);
        }

        // Start first step
        processNextStep();
    }

    const dummyShorts = [
        {
            title: "Why Startups ACTUALLY Fail 🤯",
            desc: "The #1 mistake first-time founders make when finding product-market fit.",
            score: 98,
            duration: "0:58",
            tags: ["Founders", "Startups"],
            img: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=500&q=80"
        },
        {
            title: "The 80/20 Rule of Networking",
            desc: "Stop going to every event. Here is how to build high-value connections instead.",
            score: 94,
            duration: "0:45",
            tags: ["Networking", "Career"],
            img: "https://images.unsplash.com/photo-1515169067868-5387ec356754?w=500&q=80"
        },
        {
            title: "Hustle Culture is a LIE? 📉",
            desc: "Why working 100 hours a week might actually be destroying your company.",
            score: 91,
            duration: "1:05",
            tags: ["Burnout", "Truth"],
            img: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=500&q=80"
        },
        {
            title: "Secret to Viral Content",
            desc: "If you're not doing this in the first 3 seconds, they are scrolling past.",
            score: 88,
            duration: "0:35",
            tags: ["Marketing", "Growth"],
            img: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=500&q=80"
        },
        {
            title: "Negotiation Tactics (Never Split)",
            desc: "A quick masterclass from Chris Voss applied to everyday salary negotiations.",
            score: 85,
            duration: "0:50",
            tags: ["Negotiation", "Money"],
            img: "https://images.unsplash.com/photo-1552581234-26160f608093?w=500&q=80"
        }
    ];

    function showResults() {
        processingSection.classList.add('hidden');
        resultsSection.classList.remove('hidden');

        // Populate results
        dummyShorts.forEach(short => {
            const clone = shortCardTemplate.content.cloneNode(true);
            
            clone.querySelector('.hook-title').textContent = short.title;
            clone.querySelector('.hook-description').textContent = short.desc;
            clone.querySelector('.score-value').textContent = `${short.score}/100`;
            clone.querySelector('.duration').textContent = short.duration;
            
            // Set tags
            const tagsContainer = clone.querySelector('.tags');
            tagsContainer.innerHTML = '';
            short.tags.forEach(tag => {
                const span = document.createElement('span');
                span.className = 'tag';
                span.textContent = tag;
                tagsContainer.appendChild(span);
            });

            // Set background image
            clone.querySelector('.video-placeholder').style.backgroundImage = `linear-gradient(180deg, rgba(30, 30, 40, 0.2) 0%, rgba(10, 10, 15, 0.8) 100%), url('${short.img}')`;

            shortsGrid.appendChild(clone);
        });
    }

    // Connect Integrations Buttons
    const connectBtns = document.querySelectorAll('.connect-btn');
    connectBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (btn.classList.contains('connected')) return;

            // Change to connecting state
            btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Connecting...';
            btn.style.opacity = '0.7';
            btn.style.cursor = 'wait';

            // Simulate OAuth timeout
            setTimeout(() => {
                btn.innerHTML = '<i class="fa-solid fa-check"></i> Connected';
                btn.classList.add('connected');
                btn.style.opacity = '1';
                btn.style.cursor = 'default';
                btn.style.background = 'rgba(0, 255, 136, 0.2)';
                btn.style.color = '#00ff88';
                btn.style.borderColor = 'rgba(0, 255, 136, 0.4)';
                btn.style.boxShadow = '0 0 15px rgba(0, 255, 136, 0.2)';
            }, 1500);
        });
    });

    // Avatar Upload Logic
    const userAvatar = document.getElementById('userAvatar');
    const avatarUpload = document.getElementById('avatarUpload');

    if (userAvatar && avatarUpload) {
        userAvatar.addEventListener('click', () => {
            avatarUpload.click();
        });

        avatarUpload.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    userAvatar.src = event.target.result;
                };
                reader.readAsDataURL(e.target.files[0]);
            }
        });
    }

});
