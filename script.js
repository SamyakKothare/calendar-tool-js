let currentDate = new Date();
let currentView = "month";
let selectedDate = null;

let events = JSON.parse(localStorage.getItem("calendarEvents")) || {};
let theme = localStorage.getItem("theme") || "light";

const title = document.getElementById("title");
const calendarBody = document.getElementById("calendarBody");
const selectedDateText = document.getElementById("selectedDate");
const eventInput = document.getElementById("eventInput");
const eventTime = document.getElementById("eventTime");
const eventList = document.getElementById("eventList");
const themeToggle = document.getElementById("themeToggle");

document.body.classList.toggle("dark", theme === "dark");
themeToggle.innerText = theme === "dark" ? "☀️" : "🌙";

themeToggle.onclick = () => {
    document.body.classList.toggle("dark");
    theme = document.body.classList.contains("dark") ? "dark" : "light";
    themeToggle.innerText = theme === "dark" ? "☀️" : "🌙";
    localStorage.setItem("theme", theme);
};

function setView(view) {
    currentView = view;
    render();
}

function render() {
    calendarBody.classList.remove("fade");
    void calendarBody.offsetWidth;
    calendarBody.classList.add("fade");

    if (currentView === "month") renderMonth();
    if (currentView === "week") renderWeek();
    if (currentView === "day") renderDay();
}

function renderMonth() {
    calendarBody.innerHTML = "";
    const y = currentDate.getFullYear();
    const m = currentDate.getMonth();
    title.innerText = currentDate.toLocaleString("default", { month: "long", year: "numeric" });

    const grid = document.createElement("div");
    grid.className = "grid";

    const firstDay = new Date(y, m, 1).getDay();
    const lastDate = new Date(y, m + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) grid.appendChild(document.createElement("div"));

    for (let d = 1; d <= lastDate; d++) {
        grid.appendChild(createDayCell(new Date(y, m, d)));
    }

    calendarBody.appendChild(grid);
}

function renderWeek() {
    calendarBody.innerHTML = "";
    title.innerText = "Weekly View";

    const start = new Date(currentDate);
    start.setDate(start.getDate() - start.getDay());

    const grid = document.createElement("div");
    grid.className = "grid";

    for (let i = 0; i < 7; i++) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        grid.appendChild(createDayCell(d));
    }

    calendarBody.appendChild(grid);
}

function renderDay() {
    calendarBody.innerHTML = "";
    title.innerText = "Daily View";

    if (!selectedDate) return;
    const key = formatDate(selectedDate);

    const ul = document.createElement("ul");
    (events[key] || []).forEach((ev, i) => {
        const li = document.createElement("li");
        li.innerHTML = `${ev.time} - ${ev.name} <span onclick="deleteEvent('${key}',${i})">✖</span>`;
        ul.appendChild(li);
    });

    calendarBody.appendChild(ul);
}

function createDayCell(date) {
    const div = document.createElement("div");
    div.className = "day-cell";
    const key = formatDate(date);

    div.innerHTML = `<div class="day-title">${date.getDate()}</div>`;
    if (key === formatDate(new Date())) div.classList.add("today");

    (events[key] || []).forEach(e => {
        const dot = document.createElement("div");
        dot.className = "event-dot";
        dot.innerText = e.name;
        div.appendChild(dot);
    });

    div.onclick = () => {
        selectedDate = new Date(date);
        selectedDateText.innerText = `Events on ${date.toDateString()}`;
        loadEvents();
        setView("day");
    };

    return div;
}

function formatDate(d) {
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function loadEvents() {
    eventList.innerHTML = "";
    const key = formatDate(selectedDate);
    (events[key] || []).forEach((ev, i) => {
        const li = document.createElement("li");
        li.innerHTML = `${ev.name} (${ev.time}) <span onclick="deleteEvent('${key}',${i})">✖</span>`;
        eventList.appendChild(li);
    });
}

function deleteEvent(key, index) {
    events[key].splice(index, 1);
    localStorage.setItem("calendarEvents", JSON.stringify(events));
    loadEvents();
    render();
}

document.getElementById("addEventBtn").onclick = () => {
    if (!selectedDate || !eventInput.value || !eventTime.value) return;
    const key = formatDate(selectedDate);

    events[key] = events[key] || [];
    events[key].push({ name: eventInput.value, time: eventTime.value });

    localStorage.setItem("calendarEvents", JSON.stringify(events));
    eventInput.value = "";
    eventTime.value = "";
    loadEvents();
    render();
};

document.getElementById("prevBtn").onclick = () => {
    currentDate.setDate(currentDate.getDate() - 7);
    render();
};

document.getElementById("nextBtn").onclick = () => {
    currentDate.setDate(currentDate.getDate() + 7);
    render();
};

render();
