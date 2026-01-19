const chat = document.getElementById("chat");
const textInput = document.getElementById("textInput");
const sendBtn = document.getElementById("sendBtn");
const micBtn = document.getElementById("micBtn");
const wave = document.getElementById("wave");

// Store opened tabs
let openedTabs = {
    google: null,
    youtube: null,
    instagram: null,
    current: null
};

// Speech Recognition
const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();

recognition.continuous = true;
recognition.lang = "en-US";

// Speak
function speak(text) {
    const speech = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(speech);
}

// Add message to chat
function addMessage(text, type) {
    const msg = document.createElement("div");
    msg.className = `msg ${type}`;
    msg.textContent = text;
    chat.appendChild(msg);
    chat.scrollTop = chat.scrollHeight;
}

// Control YouTube Player
function controlYouTube(action) {
    if (!openedTabs.youtube) {
        speak("YouTube is not open");
        return;
    }

    openedTabs.youtube.postMessage(
        JSON.stringify({
            event: "command",
            func: action,
            args: []
        }),
        "*"
    );
}

// Process Commands
function processCommand(command) {

    // OPEN
    if (command.includes("open google")) {
        speak("Opening Google");
        openedTabs.google = window.open("https://google.com");
        openedTabs.current = openedTabs.google;

    } else if (command.includes("open youtube")) {
        speak("Opening YouTube");
        openedTabs.youtube = window.open(
            "https://www.youtube.com/?enablejsapi=1"
        );
        openedTabs.current = openedTabs.youtube;

    } else if (command.includes("open instagram")) {
        speak("Opening Instagram");
        openedTabs.instagram = window.open("https://instagram.com");
        openedTabs.current = openedTabs.instagram;
    }

    // CLOSE
    else if (command.includes("close current tab")) {
        if (openedTabs.current) {
            openedTabs.current.close();
            speak("Current tab closed");
            openedTabs.current = null;
        } else {
            speak("No tab to close");
        }
    }

    // PLAY / PAUSE
    else if (command.includes("play video")) {
        speak("Playing video");
        controlYouTube("playVideo");

    } else if (command.includes("pause video")) {
        speak("Pausing video");
        controlYouTube("pauseVideo");
    }

    // VOLUME
    else if (command.includes("volume up")) {
        speak("Volume increased");
        controlYouTube("unMute");
        controlYouTube("setVolume");
        openedTabs.youtube.postMessage(
            JSON.stringify({
                event: "command",
                func: "setVolume",
                args: [80]
            }),
            "*"
        );

    } else if (command.includes("volume down")) {
        speak("Volume decreased");
        openedTabs.youtube.postMessage(
            JSON.stringify({
                event: "command",
                func: "setVolume",
                args: [30]
            }),
            "*"
        );

    } else if (command.includes("mute volume")) {
        speak("Volume muted");
        controlYouTube("mute");
    }

    // SCROLL
    else if (command.includes("scroll down")) {
        speak("Scrolling down");
        window.scrollBy(0, 600);

    } else if (command.includes("scroll up")) {
        speak("Scrolling up");
        window.scrollBy(0, -600);
    }

    // SEARCH
    else if (command.includes("search for")) {
        const q = command.replace("search for", "").trim();
        speak(`Searching for ${q}`);
        openedTabs.current = window.open(
            `https://google.com/search?q=${q}`
        );
    }

    else {
        speak("I am still learning");
    }
}

// Text Send
sendBtn.onclick = () => {
    const text = textInput.value;
    if (!text) return;
    addMessage(text, "user");
    processCommand(text.toLowerCase());
    textInput.value = "";
};

// Voice
micBtn.onclick = () => {
    recognition.start();
    wave.classList.add("active");
};

// Wake word + listening
recognition.onresult = (event) => {
    const transcript =
        event.results[event.results.length - 1][0].transcript.toLowerCase();

    if (transcript.includes("hey krishna")) {
        addMessage("Hey Krishna", "user");
        speak("Yes, how can I help you?");
        return;
    }

    addMessage(transcript, "user");
    processCommand(transcript);
};

recognition.onend = () => {
    wave.classList.remove("active");
};
