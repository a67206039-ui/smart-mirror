const API_KEY = "02e294cdf35ddcfd4a9c523684ab673d";
const video = document.getElementById("video");

// 1. Kalkulyator
function hisobla(operator) {
    let a = Number(document.getElementById("son1").value);
    let b = Number(document.getElementById("son2").value);
    let natija;

    switch (operator) {
        case "+": natija = a + b; break;
        case "-": natija = a - b; break;
        case "*": natija = a * b; break;
        case "/": 
            natija = (b === 0) ? "0 ga bo'lish mumkin emas!" : a / b; 
            break;
    }
    document.getElementById("natija").innerHTML = "Natija: " + natija;
}

// 2. To-Do List
function addTask() {
    let task = document.getElementById("task");
    let ul = document.getElementById("tasks");
    if (task.value.trim() === "") return;

    let li = document.createElement("li");
    li.innerText = task.value;
    ul.appendChild(li);
    task.value = "";
}

// 3. Soat
function showClock() {
    let now = new Date();
    let h = String(now.getHours()).padStart(2, "0");
    let m = String(now.getMinutes()).padStart(2, "0");
    let s = String(now.getSeconds()).padStart(2, "0");
    document.getElementById("clock").innerText = `${h}:${m}:${s}`;
}
setInterval(showClock, 1000);
showClock();

// 4. Valyuta
function convert() {
    let usd = Number(document.getElementById("usd").value);
    const kurs = 13000; 
    let uzs = usd * kurs;
    document.getElementById("money").innerText = usd + " USD = " + uzs + " UZS";
}

// 5. Ob-havo
async function getWeather() {
    let city = document.getElementById("city").value;
    let url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

    try {
        let response = await fetch(url);
        let data = await response.json();

        if (data.cod == 200) {
            let icon = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
            document.getElementById("weather").innerHTML = `
                <h3>${data.name}</h3>
                <img src="${icon}">
                <p>${data.main.temp} °C</p>
                <p>${data.weather[0].description}</p>
            `;
            getForecast(data.coord.lat, data.coord.lon);
        } else {
            alert("Shahar topilmadi!");
        }
    } catch (err) {
        console.error(err);
    }
}

function getLocationWeather() {
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            let lat = position.coords.latitude;
            let lon = position.coords.longitude;
            let url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

            let response = await fetch(url);
            let data = await response.json();

            let icon = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
            document.getElementById("weather").innerHTML = `
                <h3>${data.name}</h3>
                <img src="${icon}">
                <p>${data.main.temp} °C</p>
                <p>${data.weather[0].description}</p>
            `;
            getForecast(lat, lon);
        }
    );
}

async function getForecast(lat, lon) {
    let url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    let response = await fetch(url);
    let data = await response.json();

    let forecast = document.getElementById("forecast");
    forecast.innerHTML = "";

    for (let i = 0; i < data.list.length; i += 8) {
        let day = data.list[i];
        let icon = `https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`;
        forecast.innerHTML += `
            <div class="day">
                <h4>${day.dt_txt.split(" ")[0]}</h4>
                <img src="${icon}">
                <p>${day.main.temp} °C</p>
                <p>${day.weather[0].description}</p>
            </div>
        `;
    }
}

// 6. Jarvis (Ovozli boshqaruv)
function speak(text) {
    let speech = new SpeechSynthesisUtterance(text);
    speech.lang = "uz-UZ";
    window.speechSynthesis.speak(speech);
}

function startJarvis() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        alert("Sizning brauzeringiz ovozli boshqaruvni qo'llab-quvvatlamaydi.");
        return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "uz-UZ";
    recognition.start();

    recognition.onresult = function (event) {
        let command = event.results[0][0].transcript.toLowerCase();
        document.getElementById("jarvisText").innerText = command;

        if (command.includes("salom")) {
            speak("Salom Asilbek");
        } else if (command.includes("soat")) {
            let time = new Date().toLocaleTimeString();
            speak("Hozir soat " + time);
        } else if (command.includes("youtube")) {
            speak("Youtube ochilyapti");
            window.open("https://youtube.com");
        } else if (command.includes("google")) {
            speak("Google ochilyapti");
            window.open("https://google.com");
        } else {
            speak("Bu buyruqni tushunmadim");
        }
    };
}

// 7. Kamera va Face API
function startCamera() {
    navigator.mediaDevices
        .getUserMedia({ video: {} })
        .then(stream => {
            video.srcObject = stream;
        })
        .catch(err => console.error("Kameraga ulanib bo'lmadi:", err));
}

async function registerFace() {
    const detection = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

    if (!detection) {
        alert("Yuz topilmadi! Kameraga to'g'ri qarab turing.");
        return;
    }

    localStorage.setItem("myFace", JSON.stringify(Array.from(detection.descriptor)));
    alert("Yuz saqlandi!");
}

async function recognizeFace() {
    const saved = localStorage.getItem("myFace");
    if (!saved) return;

    const detection = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

    if (!detection) return;

    const savedDescriptor = new Float32Array(JSON.parse(saved));
    const distance = faceapi.euclideanDistance(savedDescriptor, detection.descriptor);

    console.log("Masofa (Yaqinlik):", distance);

    if (distance < 0.5) {
        document.getElementById("status").innerText = "Salom Asilbek 👋";
        clearInterval(faceInterval); // Kirgandan keyin qayta-qayta tekshirishni to'xtatadi

        setTimeout(() => {
            document.getElementById("loginPage").style.display = "none";
            document.getElementById("dashboard").style.display = "block"; // Grid o'rniga blok qilindi
        }, 1500);
    }
}

// Model yuklangandan keyin kamerani boshlash
let faceInterval;
Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri("./models"),
    faceapi.nets.faceLandmark68Net.loadFromUri("./models"),
    faceapi.nets.faceRecognitionNet.loadFromUri("./models")
]).then(() => {
    startCamera();
    faceInterval = setInterval(() => {
        recognizeFace();
    }, 1000);
}).catch(err => {
    console.error("Modellarni yuklashda xatolik yuz berdi. './models' papkasini tekshiring.", err);
});