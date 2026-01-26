
// State
let player;
let isAudioPlaying = false;

// The text EXACTLY as requested, with minor spelling fixes for readability but maintaining tone
// The text EXACTLY as requested - Final Hindi Message
const letterLines = [
    "My Dearest,",
    "I don't know what's happening to me, but I know I don't want to ignore you anymore.",
    "I haven't been able to reply because I've lost all my courage.",
    "I love you so much, but every time I try to write a message, I'm afraid I'll make a mistake.",
    "If you're reading this, please understand that I'm not silent on purpose… I'm just fighting with myself.",
    "Maybe I can't reply to your messages, but that doesn't mean you're not important.",
    "Now I'm going away for a while, to understand myself…",
    "Maybe this is my last message.",
    "I'm sorry… I'm running out of words.",
    "Take care of yourself…",
    "Goodbye… 💔"
];

const hesitationTexts = [
    "One last thing...", "Goodbye...", "Something to say...", "Forever...",
    "Sorry...", "Stay happy..."
];

// DOM
const ui = {
    overlay: document.getElementById('start-overlay'),
    intro: document.getElementById('intro'),
    journey: document.getElementById('journey'),
    letter: document.getElementById('letter'),
    startBtn: document.getElementById('start-btn'),
    audioControl: document.getElementById('audio-control'),
    toggleAudioBtn: document.getElementById('toggle-sound'),
    floatingArea: document.getElementById('floating-buttons-area'),
    typingText: document.getElementById('typing-text'),
    replySection: document.getElementById('reply-section'),
    replyInput: document.getElementById('reply-input'),
    sendBtn: document.getElementById('send-reply-btn'),
    statusMsg: document.getElementById('reply-status'),
    muteIcon: document.querySelector('.icon-mute'),
    playIcon: document.querySelector('.icon-play'),
    // New Elements
    loveSection: document.getElementById('love-section'),
    choiceSection: document.getElementById('choice-section'),
    hateBtn: document.getElementById('hate-btn'),
    loveTooBtn: document.getElementById('love-too-btn'),
    finalMsg: document.getElementById('final-msg'),
    // Envelope
    envelope: document.querySelector('.envelope'),
    letterPaper: document.querySelector('.paper')
};

// YouTube API - Using Original Song
function onYouTubeIframeAPIReady() {
    console.log("YT API Ready");
    player = new YT.Player('player', {
        height: '0',
        width: '0',
        videoId: 'ubxhszTLpf4', // Your original song
        playerVars: {
            'autoplay': 1,
            'playsinline': 1,
            'controls': 0,
            'disablekb': 1,
            'loop': 1,
            'playlist': 'ubxhszTLpf4',
            'start': 0,
            'mute': 0,
            'rel': 0,
            'showinfo': 0,
            'fs': 0,
            'modestbranding': 1
        },
        events: {
            'onReady': onPlayerReady,
            'onStateChange': onPlayerStateChange,
            'onError': (e) => {
                console.error("YT Error:", e);
            }
        }
    });
}

function onPlayerStateChange(event) {
    if (event.data == YT.PlayerState.PLAYING) {
        isAudioPlaying = true;
        ui.muteIcon.classList.add('hidden');
        ui.playIcon.classList.remove('hidden');
        document.querySelector('.audio-control').classList.remove('muted');
        console.log("Music is playing");
    } else if (event.data == YT.PlayerState.PAUSED) {
        isAudioPlaying = false;
        ui.muteIcon.classList.remove('hidden');
        ui.playIcon.classList.add('hidden');
        document.querySelector('.audio-control').classList.add('muted');
    }
}

function onPlayerReady(event) {
    console.log("Player ready, attempting to play");
    // Set volume and attempt to play
    event.target.setVolume(50);
    event.target.playVideo();
}

function toggleAudio() {
    if (!player || typeof player.playVideo !== 'function') return;

    const audioControl = document.querySelector('.audio-control');
    
    if (isAudioPlaying) {
        player.pauseVideo();
        ui.muteIcon.classList.remove('hidden');
        ui.playIcon.classList.add('hidden');
        audioControl.classList.add('muted');
        isAudioPlaying = false;
    } else {
        player.playVideo();
        player.unMute(); // Ensure unmute
        ui.muteIcon.classList.add('hidden');
        ui.playIcon.classList.remove('hidden');
        audioControl.classList.remove('muted');
        isAudioPlaying = true;
    }
}

// Event Listeners with debugging
if (ui.overlay) {
    ui.overlay.addEventListener('click', (e) => {
        console.log("Overlay clicked - starting website");
        e.preventDefault();
        e.stopPropagation();
        
        ui.overlay.style.opacity = '0';
        ui.overlay.style.transition = 'opacity 0.5s ease';
        
        setTimeout(() => {
            ui.overlay.style.display = 'none';
        }, 500);

        // Show audio control
        ui.audioControl.classList.remove('hidden');
        
        // Try to play audio immediately
        setTimeout(() => {
            if (player && typeof player.playVideo === 'function') {
                player.unMute();
                player.setVolume(50);
                player.playVideo();
                console.log("Attempting to play music");
            }
        }, 100);
    });
    
    // Also handle touch events for mobile
    ui.overlay.addEventListener('touchstart', (e) => {
        console.log("Overlay touched");
        e.preventDefault();
        ui.overlay.click();
    });
}

// Intro Button with debugging
ui.startBtn.addEventListener('click', () => {
    console.log("Start button clicked - going to journey");
    switchScreen(ui.intro, ui.journey);
    startJourney();
});

ui.toggleAudioBtn.addEventListener('click', toggleAudio);

// Global click listener to catch lazy-loading or policy issues
document.addEventListener('click', () => {
    if (player && typeof player.playVideo === 'function' && !isAudioPlaying) {
        player.playVideo();
        player.unMute();
        isAudioPlaying = true;

        ui.muteIcon.classList.add('hidden');
        ui.playIcon.classList.remove('hidden');
    }
}, { once: true, capture: true });

ui.sendBtn.addEventListener('click', async () => {
    const msg = ui.replyInput.value.trim();
    if (!msg) return;

    ui.sendBtn.disabled = true;
    ui.sendBtn.textContent = "Sending...";

    try {
        const response = await fetch('/submit-reply', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: msg })
        });

        if (response.ok) {
            ui.statusMsg.textContent = "Message sent. ❤️";
            ui.statusMsg.style.color = "#48ff00";

            // FLOW CHANGE: Hide Letter, Skip intermediate button, Show CHOICE directly
            setTimeout(() => {
                // Fade out letter wrapper
                document.querySelector('.paper-container').style.opacity = '0';

                setTimeout(() => {
                    document.querySelector('.paper-container').classList.add('hidden');

                    // Show Choice Section Directly
                    ui.choiceSection.classList.remove('hidden');
                    ui.choiceSection.classList.add('fade-in-text');
                    ui.choiceSection.classList.add('active'); // Ensure visiblity
                }, 1000);
            }, 1000);

        } else {
            throw new Error('Failed');
        }
    } catch (e) {
        ui.statusMsg.textContent = "Error. Try again.";
        ui.sendBtn.disabled = false;
        console.error(e);
    }
});

// Hate Button - Normal behavior (no running away)
ui.hateBtn.addEventListener('click', () => {
    // Just show a message that they can't hate
    ui.finalMsg.innerHTML = `
        <h1 style="color: #ff4d6d; margin-bottom: 2rem;">No... 💔</h1>
        <p style="font-size: 1.5rem; line-height: 1.6; color: #fff;">
            You can't hate me...<br>
            I know you love me too.<br>
            <br>
            <span style="font-family: var(--font-hand); font-size: 2rem; color: #C5A059;">- Your Love</span>
        </p>
    `;
    ui.finalMsg.classList.remove('hidden');
    ui.finalMsg.classList.add('fade-in-text');
    
    // Hide the choice buttons
    document.querySelector('.choice-buttons').style.display = 'none';
    
    startHeartRain();
});

// ENHANCED Final Button Logic with Beautiful Animations
function spawnFinal() {
    const btn = document.createElement('button');
    btn.classList.add('simple-btn');
    btn.textContent = "Open Letter";
    btn.type = 'button';
    btn.style.position = 'absolute';
    btn.style.top = '50%';
    btn.style.left = '50%';
    btn.style.transform = 'translate(-50%, -50%)';
    btn.style.opacity = '0';
    btn.style.zIndex = '1000';
    btn.style.background = 'linear-gradient(45deg, #ff6b9d, #c44569)';
    btn.style.border = '2px solid rgba(255, 255, 255, 0.3)';
    btn.style.color = 'white';
    btn.style.fontSize = '1.5rem';
    btn.style.padding = '1.5rem 3rem';
    btn.style.borderRadius = '50px';
    btn.style.boxShadow = '0 0 30px rgba(255, 107, 157, 0.6)';

    btn.addEventListener('click', (e) => {
        console.log("=== OPEN LETTER CLICKED ===");
        e.preventDefault();
        e.stopPropagation();
        
        try {
            // Hide button
            btn.style.opacity = '0';
            setTimeout(() => {
                if (btn.parentNode) btn.remove();
            }, 300);

            // ENHANCED APPROACH: Create beautiful letter with animations
            console.log("Creating enhanced letter...");
            
            // Hide current screen
            const journey = document.querySelector('#journey');
            if (journey) {
                journey.style.display = 'none';
            }
            
            // Create letter container with beautiful animated background
            const letterContainer = document.createElement('div');
            letterContainer.id = 'direct-letter';
            letterContainer.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100vw;
                height: 100vh;
                background: 
                    radial-gradient(ellipse at top, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
                    radial-gradient(ellipse at bottom, rgba(255, 94, 77, 0.2) 0%, transparent 50%),
                    linear-gradient(180deg, #000428 0%, #004e92 100%);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 2000;
                opacity: 0;
                animation: fadeInBackground 1s ease-out forwards;
                overflow: hidden;
            `;
            
            // Add animated particles
            const particlesContainer = document.createElement('div');
            particlesContainer.style.cssText = `
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                pointer-events: none;
                z-index: 1;
            `;
            
            // Create floating particles
            for (let i = 0; i < 50; i++) {
                const particle = document.createElement('div');
                particle.style.cssText = `
                    position: absolute;
                    width: ${Math.random() * 4 + 2}px;
                    height: ${Math.random() * 4 + 2}px;
                    background: rgba(255, 255, 255, ${Math.random() * 0.5 + 0.2});
                    border-radius: 50%;
                    left: ${Math.random() * 100}%;
                    top: ${Math.random() * 100}%;
                    animation: floatParticle ${Math.random() * 20 + 10}s linear infinite;
                    animation-delay: ${Math.random() * 5}s;
                `;
                particlesContainer.appendChild(particle);
            }
            
            letterContainer.appendChild(particlesContainer);
            
            // Add music control back
            const musicControl = document.createElement('div');
            musicControl.style.cssText = `
                position: fixed;
                bottom: 2rem;
                right: 2rem;
                z-index: 3000;
                display: flex;
                align-items: center;
                gap: 1rem;
                background: rgba(0, 0, 0, 0.3);
                padding: 0.8rem;
                border-radius: 25px;
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 255, 255, 0.1);
            `;
            
            // Music visualizer
            const visualizer = document.createElement('div');
            visualizer.innerHTML = `
                <div style="display: flex; align-items: end; gap: 3px; height: 20px;">
                    <div style="width: 3px; background: linear-gradient(to top, #ff6b9d, #c44569); border-radius: 2px; animation: musicBeat 1.5s ease-in-out infinite; height: 4px;"></div>
                    <div style="width: 3px; background: linear-gradient(to top, #ff6b9d, #c44569); border-radius: 2px; animation: musicBeat 1.5s ease-in-out infinite 0.2s; height: 4px;"></div>
                    <div style="width: 3px; background: linear-gradient(to top, #ff6b9d, #c44569); border-radius: 2px; animation: musicBeat 1.5s ease-in-out infinite 0.4s; height: 4px;"></div>
                    <div style="width: 3px; background: linear-gradient(to top, #ff6b9d, #c44569); border-radius: 2px; animation: musicBeat 1.5s ease-in-out infinite 0.6s; height: 4px;"></div>
                </div>
            `;
            
            // Music button
            const musicBtn = document.createElement('button');
            musicBtn.innerHTML = '🎵';
            musicBtn.style.cssText = `
                background: transparent;
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: 50%;
                width: 40px;
                height: 40px;
                color: white;
                cursor: pointer;
                font-size: 1.2rem;
            `;
            musicBtn.addEventListener('click', toggleAudio);
            
            musicControl.appendChild(visualizer);
            musicControl.appendChild(musicBtn);
            
            // Create paper with simple clean design
            const paper = document.createElement('div');
            paper.style.cssText = `
                width: 90vw;
                max-width: 800px;
                height: 85vh;
                max-height: 700px;
                background: #ffffff;
                padding: 4rem;
                border-radius: 12px;
                box-shadow: 
                    0 20px 60px rgba(0, 0, 0, 0.15),
                    0 5px 20px rgba(0, 0, 0, 0.1);
                overflow-y: auto;
                color: #1a1a1a;
                font-family: 'Caveat', cursive;
                font-size: 2rem;
                line-height: 2.2;
                transform: scale(0.8) translateY(50px);
                opacity: 0;
                animation: paperSlideIn 1.2s cubic-bezier(0.25, 0.8, 0.25, 1) 0.5s forwards;
                border: 1px solid rgba(0, 0, 0, 0.1);
            `;
            
            // Create typing area
            const typingArea = document.createElement('div');
            typingArea.id = 'direct-typing-text';
            paper.appendChild(typingArea);
            
            // Create reply section with clean white design
            const replySection = document.createElement('div');
            replySection.innerHTML = `
                <div style="margin-top: 3rem; padding: 2rem; background: #ffffff; border-radius: 12px; border: 2px solid #ff6b9d; box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);">
                    <p style="font-size: 1.8rem; margin-bottom: 1rem; text-align: center; color: #1a1a1a; font-family: 'Caveat', cursive;">If you want to say something...</p>
                    <textarea id="direct-reply-input" placeholder="Write here..." rows="3" style="width: 100%; background: #ffffff; border: 2px solid #ff6b9d; border-radius: 8px; padding: 1rem; color: #1a1a1a; font-family: 'Quicksand', sans-serif; font-size: 1rem; resize: vertical; outline: none; box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.05);"></textarea>
                    <button id="direct-send-btn" style="margin-top: 1rem; padding: 1rem 2rem; background: linear-gradient(45deg, #ff6b9d, #c44569); color: white; border: none; border-radius: 25px; font-weight: bold; cursor: pointer; display: block; margin-left: auto; margin-right: auto; box-shadow: 0 5px 15px rgba(255, 107, 157, 0.4); transition: all 0.3s; font-family: 'Quicksand', sans-serif;">Send Message</button>
                    <p id="direct-reply-status" style="text-align: center; margin-top: 1rem; font-size: 1.2rem; color: #1a1a1a; font-family: 'Caveat', cursive;"></p>
                </div>
            `;
            replySection.style.opacity = '0';
            replySection.style.transition = 'opacity 1s';
            paper.appendChild(replySection);
            
            letterContainer.appendChild(paper);
            letterContainer.appendChild(musicControl);
            document.body.appendChild(letterContainer);
            
            console.log("Enhanced letter created");
            
            // Start typing after paper animation
            setTimeout(() => {
                console.log("Starting enhanced typewriter");
                enhancedTypeWriter(typingArea, replySection);
            }, 1500);
            
        } catch (error) {
            console.error("Error in spawnFinal:", error);
        }
    });

    ui.floatingArea.appendChild(btn);
    
    // Animate entrance
    setTimeout(() => {
        btn.style.opacity = '1';
    }, 200);
}

// Enhanced typewriter function
function enhancedTypeWriter(typingElement, replySection) {
    let lineIndex = 0;
    let charIndex = 0;
    typingElement.innerHTML = "";

    function type() {
        if (lineIndex < letterLines.length) {
            const currentLine = letterLines[lineIndex];

            if (charIndex < currentLine.length) {
                typingElement.innerHTML += currentLine.charAt(charIndex);
                charIndex++;

                // Add blinking cursor
                const cursor = document.createElement('span');
                cursor.textContent = '|';
                cursor.style.cssText = `
                    animation: blink 1s infinite;
                    color: #ff6b9d;
                    font-weight: bold;
                `;
                cursor.id = 'direct-cursor';
                
                const prevCursor = document.getElementById('direct-cursor');
                if (prevCursor) prevCursor.remove();
                
                typingElement.appendChild(cursor);

                setTimeout(type, Math.random() * 80 + 40);
            } else {
                const cursor = document.getElementById('direct-cursor');
                if (cursor) cursor.remove();
                
                typingElement.innerHTML += "<br><br>";
                lineIndex++;
                charIndex = 0;
                setTimeout(type, 800);
            }
        } else {
            const cursor = document.getElementById('direct-cursor');
            if (cursor) cursor.remove();
            
            console.log("Typing finished, showing reply section");
            
            // Show reply section with animation
            setTimeout(() => {
                replySection.style.opacity = '1';
                replySection.style.transform = 'translateY(0)';
                
                // Add reply functionality
                const sendBtn = document.getElementById('direct-send-btn');
                const replyInput = document.getElementById('direct-reply-input');
                const statusMsg = document.getElementById('direct-reply-status');
                
                if (sendBtn && replyInput && statusMsg) {
                    sendBtn.addEventListener('click', async () => {
                        const msg = replyInput.value.trim();
                        if (!msg) return;

                        sendBtn.disabled = true;
                        sendBtn.textContent = "Sending...";

                        try {
                            const response = await fetch('/submit-reply', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ message: msg })
                            });

                            if (response.ok) {
                                statusMsg.textContent = "Message sent. ❤️";
                                statusMsg.style.color = "#48ff00";
                                
                                // Show choice section after reply
                                setTimeout(() => {
                                    showEnhancedChoiceSection();
                                }, 2000);
                            } else {
                                throw new Error('Failed');
                            }
                        } catch (e) {
                            statusMsg.textContent = "Error. Try again.";
                            statusMsg.style.color = "#ff4444";
                            sendBtn.disabled = false;
                            sendBtn.textContent = "Send Message";
                        }
                    });
                }
            }, 500);
        }
    }

    type();
}

// Enhanced choice section with running hate button
function showEnhancedChoiceSection() {
    const letterContainer = document.getElementById('direct-letter');
    if (letterContainer) {
        letterContainer.innerHTML = `
            <div style="text-align: center; color: white; width: 100%; height: 100%; display: flex; flex-direction: column; justify-content: center; align-items: center; position: relative;">
                <h2 style="font-family: 'Caveat', cursive; font-size: 3rem; margin-bottom: 3rem; text-shadow: 0 0 20px rgba(255, 255, 255, 0.5);">One last time, tell me...</h2>
                <div style="display: flex; gap: 4rem; justify-content: center; align-items: center; flex-wrap: wrap; position: relative; width: 100%; min-height: 200px;">
                    <button id="love-choice" style="background: linear-gradient(45deg, #ff6b9d, #c44569); color: white; border: none; padding: 1.5rem 3rem; font-size: 1.3rem; border-radius: 15px; cursor: pointer; box-shadow: 0 10px 30px rgba(255, 107, 157, 0.4); transition: all 0.3s; font-family: 'Quicksand', sans-serif; font-weight: bold; position: relative; z-index: 10;">I Love You ❤️</button>
                    <button id="hate-choice" style="background: rgba(255, 0, 0, 0.2); border: 2px solid rgba(255, 0, 0, 0.6); color: white; padding: 1.5rem 3rem; font-size: 1.3rem; border-radius: 15px; cursor: pointer; transition: all 0.2s ease-out; font-family: 'Quicksand', sans-serif; font-weight: bold; position: relative; z-index: 10;">I Hate You 💔</button>
                </div>
                <div id="final-message" style="margin-top: 3rem; font-size: 2rem; font-family: 'Caveat', cursive; opacity: 0; transition: all 1s;"></div>
            </div>
        `;
        
        // Add music control back
        const musicControl = document.createElement('div');
        musicControl.style.cssText = `
            position: fixed;
            bottom: 2rem;
            right: 2rem;
            z-index: 3000;
            display: flex;
            align-items: center;
            gap: 1rem;
            background: rgba(0, 0, 0, 0.3);
            padding: 0.8rem;
            border-radius: 25px;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.1);
        `;
        
        const visualizer = document.createElement('div');
        visualizer.innerHTML = `
            <div style="display: flex; align-items: end; gap: 3px; height: 20px;">
                <div style="width: 3px; background: linear-gradient(to top, #ff6b9d, #c44569); border-radius: 2px; animation: musicBeat 1.5s ease-in-out infinite; height: 4px;"></div>
                <div style="width: 3px; background: linear-gradient(to top, #ff6b9d, #c44569); border-radius: 2px; animation: musicBeat 1.5s ease-in-out infinite 0.2s; height: 4px;"></div>
                <div style="width: 3px; background: linear-gradient(to top, #ff6b9d, #c44569); border-radius: 2px; animation: musicBeat 1.5s ease-in-out infinite 0.4s; height: 4px;"></div>
                <div style="width: 3px; background: linear-gradient(to top, #ff6b9d, #c44569); border-radius: 2px; animation: musicBeat 1.5s ease-in-out infinite 0.6s; height: 4px;"></div>
            </div>
        `;
        
        const musicBtn = document.createElement('button');
        musicBtn.innerHTML = '🎵';
        musicBtn.style.cssText = `
            background: transparent;
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 50%;
            width: 40px;
            height: 40px;
            color: white;
            cursor: pointer;
            font-size: 1.2rem;
        `;
        musicBtn.addEventListener('click', toggleAudio);
        
        musicControl.appendChild(visualizer);
        musicControl.appendChild(musicBtn);
        letterContainer.appendChild(musicControl);
        
        // Add event listeners
        const loveBtn = document.getElementById('love-choice');
        const hateBtn = document.getElementById('hate-choice');
        const finalMsg = document.getElementById('final-message');
        
        // Love button - shows final message directly
        loveBtn.addEventListener('click', () => {
            // Hide everything and show final message directly
            letterContainer.innerHTML = `
                <div style="text-align: center; color: white; width: 100%; height: 100%; display: flex; flex-direction: column; justify-content: center; align-items: center; animation: finalMessageAppear 2s ease-out forwards;">
                    <h1 style="color: #ff4d6d; margin-bottom: 2rem; font-size: 4rem; text-shadow: 0 0 30px rgba(255, 77, 109, 0.8); font-family: 'Playfair Display', serif;">Goodbye... 💔</h1>
                    <p style="font-size: 2rem; line-height: 1.8; text-shadow: 0 0 10px rgba(255, 255, 255, 0.3); font-family: 'Caveat', cursive;">
                        I'm leaving forever.<br>
                        Take care of yourself.<br>
                        <br>
                        <span style="font-size: 2.5rem; color: #C5A059; text-shadow: 0 0 15px rgba(197, 160, 89, 0.6);">- Your Love</span>
                    </p>
                </div>
            `;
            
            // Change background to romantic gradient
            letterContainer.style.background = `
                radial-gradient(ellipse at center, rgba(255, 107, 157, 0.3) 0%, transparent 70%),
                linear-gradient(180deg, #2c1810 0%, #8b4513 100%)
            `;
            
            // Add music control back
            const musicControl = document.createElement('div');
            musicControl.style.cssText = `
                position: fixed;
                bottom: 2rem;
                right: 2rem;
                z-index: 3000;
                display: flex;
                align-items: center;
                gap: 1rem;
                background: rgba(0, 0, 0, 0.3);
                padding: 0.8rem;
                border-radius: 25px;
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 255, 255, 0.1);
            `;
            
            const visualizer = document.createElement('div');
            visualizer.innerHTML = `
                <div style="display: flex; align-items: end; gap: 3px; height: 20px;">
                    <div style="width: 3px; background: linear-gradient(to top, #ff6b9d, #c44569); border-radius: 2px; animation: musicBeat 1.5s ease-in-out infinite; height: 4px;"></div>
                    <div style="width: 3px; background: linear-gradient(to top, #ff6b9d, #c44569); border-radius: 2px; animation: musicBeat 1.5s ease-in-out infinite 0.2s; height: 4px;"></div>
                    <div style="width: 3px; background: linear-gradient(to top, #ff6b9d, #c44569); border-radius: 2px; animation: musicBeat 1.5s ease-in-out infinite 0.4s; height: 4px;"></div>
                    <div style="width: 3px; background: linear-gradient(to top, #ff6b9d, #c44569); border-radius: 2px; animation: musicBeat 1.5s ease-in-out infinite 0.6s; height: 4px;"></div>
                </div>
            `;
            
            const musicBtn = document.createElement('button');
            musicBtn.innerHTML = '🎵';
            musicBtn.style.cssText = `
                background: transparent;
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: 50%;
                width: 40px;
                height: 40px;
                color: white;
                cursor: pointer;
                font-size: 1.2rem;
            `;
            musicBtn.addEventListener('click', toggleAudio);
            
            musicControl.appendChild(visualizer);
            musicControl.appendChild(musicBtn);
            letterContainer.appendChild(musicControl);
            
            startEnhancedHeartRain();
        });
        
        // Hate button - runs away on hover and click
        function moveHateButton() {
            const containerRect = letterContainer.getBoundingClientRect();
            const btnRect = hateBtn.getBoundingClientRect();
            
            // Calculate safe boundaries
            const maxX = containerRect.width - btnRect.width - 50;
            const maxY = containerRect.height - btnRect.height - 50;
            
            const x = Math.random() * maxX + 25;
            const y = Math.random() * maxY + 25;
            
            hateBtn.style.position = 'fixed';
            hateBtn.style.left = `${x}px`;
            hateBtn.style.top = `${y}px`;
            hateBtn.style.transform = 'none';
            hateBtn.style.transition = 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)';
            
            // Change text occasionally
            const texts = ['I Hate You 💔', 'Nahi! 😤', 'Pakad ke dekho! 😜', 'Bhag raha hu! 🏃‍♂️'];
            hateBtn.textContent = texts[Math.floor(Math.random() * texts.length)];
        }
        
        hateBtn.addEventListener('mouseenter', moveHateButton);
        hateBtn.addEventListener('click', (e) => {
            e.preventDefault();
            moveHateButton();
        });
    }
}

// Love Too Button - Final Content (Goodbye Theme)
ui.loveTooBtn.addEventListener('click', () => {
    ui.choiceSection.innerHTML = '';
    ui.choiceSection.appendChild(ui.finalMsg);
    ui.finalMsg.classList.remove('hidden');

    // UPDATED FINAL MESSAGE - GOODBYE
    ui.finalMsg.innerHTML = `
        <h1 style="color: #ff4d6d; margin-bottom: 2rem;">Goodbye... 💔</h1>
        <p style="font-size: 1.5rem; line-height: 1.6; color: #fff;">
            I'm leaving forever.<br>
            Take care of yourself.<br>
            <br>
            <span style="font-family: var(--font-hand); font-size: 2rem; color: #C5A059;">- Your Love</span>
        </p>
    `;
    ui.finalMsg.classList.add('fade-in-text');
    startHeartRain();
});


// Global Audio Unlocker for Mobile/Auto-block policies
const unlockAudio = () => {
    if (player && typeof player.playVideo === 'function' && !isAudioPlaying) {
        toggleAudio();
    }
};

document.addEventListener('click', unlockAudio, { once: true });
document.addEventListener('touchstart', unlockAudio, { once: true });

function startEnhancedHeartRain() {
    const container = document.body;
    const heartEmojis = ['❤️', '💕', '💖', '💗', '💝', '💘', '💞', '💓', '🖤', '💔'];
    
    // Create more hearts with better animation
    for (let i = 0; i < 100; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.classList.add('heart');
            heart.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
            heart.style.cssText = `
                position: fixed;
                top: -10vh;
                left: ${Math.random() * 100}vw;
                font-size: ${Math.random() * 25 + 15}px;
                z-index: 1000;
                pointer-events: none;
                animation: enhancedFall ${Math.random() * 4 + 3}s linear forwards;
                animation-delay: ${Math.random() * 2}s;
                filter: drop-shadow(0 0 8px rgba(255, 107, 157, 0.8));
                transform: rotate(${Math.random() * 360}deg);
            `;
            
            container.appendChild(heart);
            setTimeout(() => heart.remove(), 8000);
        }, i * 60);
    }
    
    // Add floating love messages
    const loveMessages = ['I Love You', 'Sorry My Love', 'Forgive Me', 'You Mean Everything', 'My Heart', 'Goodbye', 'Forever Yours'];
    
    for (let j = 0; j < 7; j++) {
        setTimeout(() => {
            const message = document.createElement('div');
            message.style.cssText = `
                position: fixed;
                left: ${Math.random() * 80 + 10}%;
                top: 100vh;
                color: #ff6b9d;
                font-size: 2rem;
                font-family: 'Caveat', cursive;
                z-index: 1000;
                pointer-events: none;
                text-shadow: 0 0 15px rgba(255, 107, 157, 0.8);
                font-weight: bold;
            `;
            message.textContent = loveMessages[j];
            
            container.appendChild(message);
            
            message.animate([
                { transform: 'translateY(0) rotate(0deg)', opacity: 0 },
                { transform: 'translateY(-30vh) rotate(10deg)', opacity: 1 },
                { transform: 'translateY(-120vh) rotate(-5deg)', opacity: 0 }
            ], {
                duration: 8000,
                easing: 'ease-out'
            }).onfinish = () => message.remove();
            
        }, j * 1200);
    }
}

// Logic with debugging
function switchScreen(from, to) {
    console.log("Switching screen from", from.id, "to", to.id);
    from.classList.remove('active');
    setTimeout(() => {
        from.style.display = 'none';
        to.style.display = 'flex'; // Make sure it's visible
        to.classList.add('active');
        console.log("Screen switched to", to.id);
    }, 1000);
}

function startJourney() {
    console.log("Starting journey - spawning floating buttons");
    let count = 0;
    const maxButtons = 6;

    function spawn() {
        console.log("Spawning button", count + 1, "of", maxButtons);
        
        if (count >= maxButtons) {
            console.log("All buttons spawned, showing final button");
            spawnFinal();
            return;
        }

        const btn = document.createElement('button');
        btn.classList.add('floating-btn');
        btn.textContent = hesitationTexts[count % hesitationTexts.length];
        btn.type = 'button';

        // Simple random placement
        const isMobile = window.innerWidth < 768;
        const spreadX = isMobile ? 30 : 50;
        const spreadY = isMobile ? 25 : 40;

        const x = (Math.random() - 0.5) * spreadX;
        const y = (Math.random() - 0.5) * spreadY;

        btn.style.left = `calc(50% + ${x}%)`;
        btn.style.top = `calc(50% + ${y}%)`;
        btn.style.opacity = '0';
        btn.style.transform = 'translate(-50%, -50%)';

        // Click to proceed
        btn.addEventListener('click', (e) => {
            console.log("Floating button clicked:", e.target.textContent);
            e.preventDefault();
            e.stopPropagation();
            
            e.target.style.transform = 'translate(-50%, -50%) scale(1.2)';
            e.target.style.opacity = '0';
            
            setTimeout(() => {
                if (e.target.parentNode) {
                    e.target.remove();
                }
                count++;
                spawn();
            }, 300);
        });

        ui.floatingArea.appendChild(btn);

        // Animate entrance
        setTimeout(() => {
            btn.style.opacity = '1';
            btn.style.transform = 'translate(-50%, -50%) scale(1)';
        }, 100);
    }

    spawn();
}

function typeWriter() {
    let lineIndex = 0;
    let charIndex = 0;
    ui.typingText.innerHTML = "";

    function type() {
        if (lineIndex < letterLines.length) {
            const currentLine = letterLines[lineIndex];

            if (charIndex < currentLine.length) {
                ui.typingText.innerHTML += currentLine.charAt(charIndex);
                charIndex++;

                // Add a blinking cursor effect
                const cursor = document.createElement('span');
                cursor.textContent = '|';
                cursor.style.animation = 'blink 1s infinite';
                cursor.style.color = '#ff6b9d';
                cursor.id = 'typing-cursor';
                
                // Remove previous cursor
                const prevCursor = document.getElementById('typing-cursor');
                if (prevCursor) prevCursor.remove();
                
                ui.typingText.appendChild(cursor);

                setTimeout(type, Math.random() * 80 + 40);
            } else {
                // Remove cursor at end of line
                const cursor = document.getElementById('typing-cursor');
                if (cursor) cursor.remove();
                
                ui.typingText.innerHTML += "<br><br>";
                lineIndex++;
                charIndex = 0;
                setTimeout(type, 800); // Pause between lines
            }
        } else {
            // Remove final cursor
            const cursor = document.getElementById('typing-cursor');
            if (cursor) cursor.remove();
            
            // Finished typing
            setTimeout(() => {
                // Show Reply Section with new class
                ui.replySection.classList.remove('hidden-opacity');
                ui.replySection.classList.add('visible'); // New class for opacity 1

                // IMPORTANT: Scroll page so reply section is strictly visible
                setTimeout(() => {
                    // Force scroll to reply section
                    ui.replySection.scrollIntoView({ behavior: 'smooth', block: 'end' });
                }, 100);

            }, 500);
        }
    }

    type();
}

// --- Enhanced React Bits Style: Click Spark Animation with Colors ---
document.addEventListener('click', (e) => {
    // Create particles with romantic colors
    const colors = ['#ff6b9d', '#c44569', '#f8b500', '#ffffff', '#ffeaa7'];
    
    for (let i = 0; i < 12; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'fixed';
        particle.style.left = e.clientX + 'px';
        particle.style.top = e.clientY + 'px';
        particle.style.width = Math.random() * 8 + 4 + 'px';
        particle.style.height = particle.style.width;
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        particle.style.borderRadius = '50%';
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '9999';
        particle.style.boxShadow = `0 0 6px ${colors[Math.floor(Math.random() * colors.length)]}`;

        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 80 + 30;

        const tx = Math.cos(angle) * velocity;
        const ty = Math.sin(angle) * velocity;

        particle.animate([
            { 
                transform: 'translate(0,0) scale(1)', 
                opacity: 1,
                filter: 'blur(0px)'
            },
            { 
                transform: `translate(${tx}px, ${ty}px) scale(0)`, 
                opacity: 0,
                filter: 'blur(2px)'
            }
        ], {
            duration: 800,
            easing: 'cubic-bezier(0, .9, .57, 1)'
        }).onfinish = () => particle.remove();

        document.body.appendChild(particle);
    }
    
    // Add a ripple effect
    const ripple = document.createElement('div');
    ripple.style.position = 'fixed';
    ripple.style.left = e.clientX + 'px';
    ripple.style.top = e.clientY + 'px';
    ripple.style.width = '0px';
    ripple.style.height = '0px';
    ripple.style.border = '2px solid rgba(255, 255, 255, 0.6)';
    ripple.style.borderRadius = '50%';
    ripple.style.pointerEvents = 'none';
    ripple.style.zIndex = '9998';
    ripple.style.transform = 'translate(-50%, -50%)';
    
    document.body.appendChild(ripple);
    
    ripple.animate([
        { width: '0px', height: '0px', opacity: 1 },
        { width: '60px', height: '60px', opacity: 0 }
    ], {
        duration: 600,
        easing: 'ease-out'
    }).onfinish = () => ripple.remove();
});

// --- AUDIO AUTO-FIXER (Brute Force) ---
let hasInteracted = false;

document.addEventListener('click', () => {
    hasInteracted = true;
    tryPlay();
}, { capture: true });

document.addEventListener('touchstart', () => {
    hasInteracted = true;
    tryPlay();
}, { capture: true });

function tryPlay() {
    if (!player || typeof player.playVideo !== 'function') return;

    // If not playing, force play
    if (player.getPlayerState() !== 1) {
        player.playVideo();
        player.unMute();
    }

    // Hide manual button if playing
    if (player.getPlayerState() === 1) {
        playBtn.style.display = 'none';
        isAudioPlaying = true;
    }
}

// Check every second: if user interacted but music stopped/didn't start -> FORCE PLAY
setInterval(() => {
    if (hasInteracted) {
        tryPlay();
    }
}, 1000);

// Fallback Manual Play Button
const playBtn = document.createElement('button');
playBtn.className = 'manual-play-btn';
playBtn.innerHTML = '🎵 Play Music';
playBtn.onclick = (e) => {
    e.stopPropagation(); // Prevent double trigger
    hasInteracted = true;
    tryPlay();
};
document.body.appendChild(playBtn);
// --- Simple Mouse Effects (No Parallax) ---
document.addEventListener('mousemove', (e) => {
    // Just add subtle star movement
    const mouseX = e.clientX / window.innerWidth;
    const mouseY = e.clientY / window.innerHeight;
    
    const stars = document.querySelector('.stars');
    if (stars) {
        stars.style.transform = `translate(${mouseX * 5}px, ${mouseY * 5}px)`;
    }
});

// --- Enhanced Mobile Touch Effects ---
document.addEventListener('touchstart', (e) => {
    // Create touch ripple effect
    const touch = e.touches[0];
    const ripple = document.createElement('div');
    ripple.style.position = 'fixed';
    ripple.style.left = touch.clientX + 'px';
    ripple.style.top = touch.clientY + 'px';
    ripple.style.width = '0px';
    ripple.style.height = '0px';
    ripple.style.background = 'radial-gradient(circle, rgba(255, 255, 255, 0.3) 0%, transparent 70%)';
    ripple.style.borderRadius = '50%';
    ripple.style.pointerEvents = 'none';
    ripple.style.zIndex = '9999';
    ripple.style.transform = 'translate(-50%, -50%)';
    
    document.body.appendChild(ripple);
    
    ripple.animate([
        { width: '0px', height: '0px', opacity: 1 },
        { width: '100px', height: '100px', opacity: 0 }
    ], {
        duration: 800,
        easing: 'ease-out'
    }).onfinish = () => ripple.remove();
});

// --- Smooth Scroll Enhancement ---
function smoothScrollTo(element) {
    element.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'nearest'
    });
}

// --- Dynamic Background Color Based on Section ---
function updateBackgroundForSection(sectionName) {
    const body = document.body;
    
    switch(sectionName) {
        case 'intro':
            body.style.background = 'linear-gradient(180deg, #000428 0%, #004e92 100%)';
            break;
        case 'journey':
            body.style.background = 'linear-gradient(180deg, #2c1810 0%, #8b4513 100%)';
            break;
        case 'letter':
            body.style.background = 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)';
            break;
        case 'choice':
            body.style.background = 'linear-gradient(180deg, #ff6b9d 0%, #c44569 100%)';
            break;
    }
}