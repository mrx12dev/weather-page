const $ = (s) => document.querySelector(s);
const WMO = {
  0: ["Clear sky", "☀️", "🌙", "clear"],
  1: ["Mostly clear", "🌤️", "🌙", "clear"],
  2: ["Partly cloudy", "⛅", "☁️", "cloud"],
  3: ["Overcast", "☁️", "☁️", "cloud"],
  45: ["Fog", "🌫️", "🌫️", "fog"],
  48: ["Freezing fog", "🌫️", "🌫️", "fog"],
  51: ["Light drizzle", "🌦️", "🌧️", "rain"],
  53: ["Drizzle", "🌦️", "🌧️", "rain"],
  55: ["Heavy drizzle", "🌧️", "🌧️", "rain"],
  56: ["Freezing drizzle", "🌧️", "🌧️", "rain"],
  57: ["Freezing drizzle", "🌧️", "🌧️", "rain"],
  61: ["Light rain", "🌦️", "🌧️", "rain"],
  63: ["Rain", "🌧️", "🌧️", "rain"],
  65: ["Heavy rain", "🌧️", "🌧️", "rain"],
  66: ["Freezing rain", "🌧️", "🌧️", "rain"],
  67: ["Freezing rain", "🌧️", "🌧️", "rain"],
  71: ["Light snow", "🌨️", "🌨️", "snow"],
  73: ["Snow", "❄️", "❄️", "snow"],
  75: ["Heavy snow", "❄️", "❄️", "snow"],
  77: ["Snow grains", "❄️", "❄️", "snow"],
  80: ["Rain showers", "🌦️", "🌧️", "rain"],
  81: ["Rain showers", "🌧️", "🌧️", "rain"],
  82: ["Violent showers", "🌧️", "🌧️", "rain"],
  85: ["Snow showers", "🌨️", "🌨️", "snow"],
  86: ["Snow showers", "🌨️", "🌨️", "snow"],
  95: ["Thunderstorm", "⛈️", "⛈️", "storm"],
  96: ["Thunderstorm, hail", "⛈️", "⛈️", "storm"],
  99: ["Thunderstorm, hail", "⛈️", "⛈️", "storm"],
};
const info = (c, day = true) => {
  const w = WMO[c] || WMO[0];
  return { label: w[0], icon: day ? w[1] : w[2], sky: w[3] };
};

let state = { place: null, metric: true, saved: [] };
try {
  const s = JSON.parse(localStorage.getItem("skyline"));
  if (s) state = { ...state, ...s };
} catch (e) {}
const save = () => {
  try {
    localStorage.setItem("skyline", JSON.stringify(state));
  } catch (e) {}
};

const fmtHour = (t) => {
  const h = +t.slice(11, 13);
  return h === 0
    ? "12 AM"
    : h < 12
      ? h + " AM"
      : h === 12
        ? "12 PM"
        : h - 12 + " PM";
};
const fmtClock = (t) => {
  let [h, m] = t.slice(11, 16).split(":").map(Number);
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return h + ":" + String(m).padStart(2, "0") + " " + ap;
};
const dayName = (t, i) =>
  i === 0
    ? "Today"
    : new Date(t + "T12:00").toLocaleDateString("en", { weekday: "short" });
const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );

async function load() {
  if (!state.place) return;
  const { lat, lon, name, region } = state.place,
    m = state.metric;
  $("#unit").textContent = m ? "°C" : "°F";
  const url =
    "https://api.open-meteo.com/v1/forecast?latitude=" +
    lat +
    "&longitude=" +
    lon +
    "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day,surface_pressure" +
    "&hourly=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max" +
    "&timezone=auto&forecast_days=7&temperature_unit=" +
    (m ? "celsius" : "fahrenheit") +
    "&wind_speed_unit=" +
    (m ? "kmh" : "mph");
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(r.status);
    render(await r.json(), name, region);
  } catch (e) {
    $("#out").innerHTML =
      '<p class="msg">Couldn’t load the forecast. Check your connection and search again.</p>';
  }
}

function render(d, name, region) {
  const c = d.current,
    day = !!c.is_day,
    cur = info(c.weather_code, day),
    dl = d.daily,
    m = state.metric;
  document.body.dataset.sky =
    cur.sky === "clear" ? (day ? "clear-day" : "clear-night") : cur.sky;
  fx(document.body.dataset.sky);

  // next 24 hours
  const start = Math.max(
    0,
    d.hourly.time.findIndex((t) => t >= c.time.slice(0, 13) + ":00"),
  );
  const hrs = d.hourly.time
    .slice(start, start + 24)
    .map((t, i) => ({
      t,
      temp: d.hourly.temperature_2m[start + i],
      code: d.hourly.weather_code[start + i],
      day: d.hourly.is_day[start + i],
    }));
  const mn = Math.min(...hrs.map((h) => h.temp)),
    mx = Math.max(...hrs.map((h) => h.temp)),
    W = 58,
    H = 60;
  const pts = hrs.map((h, i) => [
    i * W + W / 2,
    6 + (1 - (h.temp - mn) / (mx - mn || 1)) * (H - 12),
  ]);
  let path = "M" + pts[0].join(",");
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1],
      [x1, y1] = pts[i],
      cx = (x0 + x1) / 2;
    path += " C" + cx + "," + y0 + " " + cx + "," + y1 + " " + x1 + "," + y1;
  }

  const wmin = Math.min(...dl.temperature_2m_min),
    wmax = Math.max(...dl.temperature_2m_max);
  const days = dl.time
    .map((t, i) => {
      const l = ((dl.temperature_2m_min[i] - wmin) / (wmax - wmin || 1)) * 100,
        r = ((dl.temperature_2m_max[i] - wmin) / (wmax - wmin || 1)) * 100;
      const p = dl.precipitation_probability_max[i];
      return (
        '<div class="day"><span>' +
        dayName(t, i) +
        "</span><span>" +
        info(dl.weather_code[i]).icon +
        '</span><span class="pop">' +
        (p >= 20 ? p + "%" : "") +
        "</span>" +
        '<div class="rng"><em style="left:' +
        l +
        "%;right:" +
        (100 - r) +
        '%"></em></div>' +
        '<span><span class="lo">' +
        Math.round(dl.temperature_2m_min[i]) +
        '°</span> <span class="hi">' +
        Math.round(dl.temperature_2m_max[i]) +
        "°</span></span></div>"
      );
    })
    .join("");

  const uv = Math.round(dl.uv_index_max[0]),
    uvTxt =
      uv < 3
        ? "Low"
        : uv < 6
          ? "Moderate"
          : uv < 8
            ? "High"
            : uv < 11
              ? "Very high"
              : "Extreme";
  const tile = (l, v, s = "") =>
    '<div class="tile"><p>' +
    l +
    "</p><b>" +
    v +
    "</b><small>" +
    s +
    "</small></div>";
  const loc = esc(name) + (region ? ", " + esc(region) : "");

  $("#out").innerHTML =
    '<section class="hero in"><p class="place">' +
    loc +
    "</p>" +
    '<div class="temp"><b>' +
    Math.round(c.temperature_2m) +
    "</b><span>°</span></div>" +
    '<p class="cond"><span class="ico">' +
    cur.icon +
    "</span>" +
    cur.label +
    "</p>" +
    '<p class="sub">High ' +
    Math.round(dl.temperature_2m_max[0]) +
    "° · Low " +
    Math.round(dl.temperature_2m_min[0]) +
    "° · Feels like " +
    Math.round(c.apparent_temperature) +
    "°</p></section>" +
    '<section class="panel"><h2>Next 24 hours</h2><div class="hours"><div class="hin" style="width:' +
    hrs.length * W +
    'px">' +
    '<svg viewBox="0 0 ' +
    hrs.length * W +
    " " +
    H +
    '" preserveAspectRatio="none" height="' +
    H +
    '"><path d="' +
    path +
    '" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' +
    pts
      .map(
        (p) =>
          '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="#fff"/>',
      )
      .join("") +
    "</svg>" +
    '<div class="hrow">' +
    hrs
      .map(
        (h, i) =>
          '<div class="h"><b>' +
          Math.round(h.temp) +
          "°</b><i>" +
          info(h.code, !!h.day).icon +
          "</i><small>" +
          (i === 0 ? "Now" : fmtHour(h.t)) +
          "</small></div>",
      )
      .join("") +
    "</div></div></div></section>" +
    '<section class="panel"><h2>7-day forecast</h2>' +
    days +
    "</section>" +
    '<section class="grid">' +
    tile(
      "Wind",
      Math.round(c.wind_speed_10m) +
        " <small>" +
        (m ? "km/h" : "mph") +
        "</small>",
    ) +
    tile("Humidity", c.relative_humidity_2m + "%") +
    tile("UV index", uv, uvTxt) +
    tile("Pressure", Math.round(c.surface_pressure) + " <small>hPa</small>") +
    tile("Sunrise", fmtClock(dl.sunrise[0])) +
    tile("Sunset", fmtClock(dl.sunset[0])) +
    "</section>";
}

/* search */
let timer;
const q = $("#q"),
  sg = $("#sugg");
q.addEventListener("input", () => {
  clearTimeout(timer);
  const v = q.value.trim();
  if (v.length < 2) {
    sg.hidden = true;
    return;
  }
  timer = setTimeout(async () => {
    try {
      const r = await fetch(
        "https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&name=" +
          encodeURIComponent(v),
      );
      const j = await r.json(),
        res = j.results || [];
      sg.innerHTML = res.length
        ? res
            .map(
              (p, i) =>
                '<button data-i="' +
                i +
                '">' +
                esc(p.name) +
                " <small>" +
                esc([p.admin1, p.country].filter(Boolean).join(", ")) +
                "</small></button>",
            )
            .join("")
        : "<button disabled>No matches. Try another spelling.</button>";
      sg.hidden = false;
      sg.onclick = (e) => {
        const b = e.target.closest("button[data-i]");
        if (!b) return;
        const p = res[b.dataset.i];
        pick({
          lat: p.latitude,
          lon: p.longitude,
          name: p.name,
          region: p.admin1 || p.country,
        });
      };
    } catch (e) {
      sg.hidden = true;
    }
  }, 250);
});
q.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const b = sg.querySelector("button[data-i]");
    if (b) b.click();
  }
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".search")) sg.hidden = true;
});

function pick(p, remember = true) {
  state.place = p;
  if (remember) {
    const k = (x) => x.name + x.lat.toFixed(2) + x.lon.toFixed(2);
    state.saved = [p, ...state.saved.filter((x) => k(x) !== k(p))].slice(0, 8);
  }
  save();
  q.value = "";
  sg.hidden = true;
  renderSaved();
  load();
}
function renderSaved() {
  const el = $("#saved"),
    c = state.place;
  el.hidden = !state.saved.length;
  el.innerHTML = state.saved
    .map(
      (p, i) =>
        '<div class="sv' +
        (c && c.name === p.name && c.lat === p.lat ? " on" : "") +
        '"><button class="go" data-go="' +
        i +
        '">' +
        esc(p.name) +
        "</button>" +
        '<button class="x" data-rm="' +
        i +
        '" aria-label="Remove ' +
        esc(p.name) +
        '">×</button></div>',
    )
    .join("");
}
$("#saved").addEventListener("click", (e) => {
  const g = e.target.closest("[data-go]"),
    r = e.target.closest("[data-rm]");
  if (g) pick(state.saved[+g.dataset.go], false);
  else if (r) {
    state.saved.splice(+r.dataset.rm, 1);
    save();
    renderSaved();
  }
});

/* animated sky */
const cv = $("#fx"),
  cx = cv.getContext("2d"),
  still = matchMedia("(prefers-reduced-motion:reduce)").matches;
let mode = "",
  P = [],
  raf = 0,
  flash = 0,
  W = 0,
  H = 0;
const R = (a, b) => a + Math.random() * (b - a);
function fit() {
  const d = devicePixelRatio || 1;
  W = innerWidth;
  H = innerHeight;
  cv.width = W * d;
  cv.height = H * d;
  cx.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener("resize", () => {
  fit();
  if (mode) build(mode);
});
function blob(x, y, r, a) {
  const g = cx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, "rgba(255,255,255," + a + ")");
  g.addColorStop(1, "rgba(255,255,255,0)");
  cx.fillStyle = g;
  cx.fillRect(x - r, y - r, r * 2, r * 2);
}
function build(m) {
  const clouds = (n, a) =>
    Array.from({ length: n }, () => ({
      x: R(-200, W),
      y: R(0, H * 0.6),
      r: R(110, 220),
      v: R(0.08, 0.3),
      a,
    }));
  P =
    m === "rain"
      ? Array.from({ length: 130 }, () => ({
          x: R(0, W),
          y: R(0, H),
          l: R(10, 22),
          v: R(14, 22),
        }))
      : m === "storm"
        ? Array.from({ length: 220 }, () => ({
            x: R(0, W),
            y: R(0, H),
            l: R(14, 26),
            v: R(20, 30),
          }))
        : m === "snow"
          ? Array.from({ length: 90 }, () => ({
              x: R(0, W),
              y: R(0, H),
              r: R(1.2, 3.4),
              v: R(0.6, 1.6),
              s: R(0, 6.3),
            }))
          : m === "clear-night"
            ? Array.from({ length: 90 }, () => ({
                x: R(0, W),
                y: R(0, H * 0.8),
                r: R(0.5, 1.6),
                s: R(0, 6.3),
              }))
            : m === "fog"
              ? clouds(7, 0.16)
              : m === "cloud"
                ? clouds(6, 0.12)
                : clouds(3, 0.09);
}
function frame(t) {
  cx.clearRect(0, 0, W, H);
  if (mode === "clear-day") {
    const p = 1 + Math.sin(t / 2500) * 0.06;
    blob(W * 0.85, H * 0.08, Math.max(W, H) * 0.45 * p, 0.35);
    blob(W * 0.85, H * 0.08, 90 * p, 0.6);
  }
  if (mode === "clear-night")
    P.forEach((s) => {
      cx.fillStyle =
        "rgba(255,255,255," +
        (0.35 + 0.65 * Math.abs(Math.sin(t / 1200 + s.s))) +
        ")";
      cx.beginPath();
      cx.arc(s.x, s.y, s.r, 0, 6.3);
      cx.fill();
    });
  if (mode === "rain" || mode === "storm") {
    if (mode === "storm") {
      if (Math.random() < 0.004) flash = 1;
      if (flash > 0.02) {
        cx.fillStyle = "rgba(220,225,255," + flash * 0.35 + ")";
        cx.fillRect(0, 0, W, H);
        flash *= 0.88;
      }
    }
    cx.strokeStyle = "rgba(200,220,255,.45)";
    cx.lineWidth = 1.2;
    cx.beginPath();
    P.forEach((d) => {
      cx.moveTo(d.x, d.y);
      cx.lineTo(d.x - d.l * 0.25, d.y + d.l);
      d.y += d.v;
      d.x -= d.v * 0.25;
      if (d.y > H) {
        d.y = -d.l;
        d.x = R(0, W + 80);
      }
    });
    cx.stroke();
  }
  if (mode === "snow") {
    cx.fillStyle = "rgba(255,255,255,.85)";
    P.forEach((f) => {
      f.y += f.v;
      f.x += Math.sin(t / 1500 + f.s) * 0.5;
      if (f.y > H) {
        f.y = -5;
        f.x = R(0, W);
      }
      cx.beginPath();
      cx.arc(f.x, f.y, f.r, 0, 6.3);
      cx.fill();
    });
  }
  if (P[0] && P[0].a)
    P.forEach((c) => {
      c.x += c.v;
      if (c.x - c.r > W) c.x = -c.r;
      blob(c.x, c.y, c.r, c.a);
      blob(c.x + c.r * 0.6, c.y + c.r * 0.15, c.r * 0.8, c.a);
    });
  raf = requestAnimationFrame(frame);
}
function fx(m) {
  cancelAnimationFrame(raf);
  mode = m;
  flash = 0;
  build(m);
  if (still) {
    cx.clearRect(0, 0, W, H);
    return;
  }
  raf = requestAnimationFrame(frame);
}
fit();

$("#unit").onclick = () => {
  state.metric = !state.metric;
  save();
  load();
};
$("#loc").onclick = () => {
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(
    (p) =>
      pick(
        {
          lat: p.coords.latitude,
          lon: p.coords.longitude,
          name: "Your location",
          region: "",
        },
        false,
      ),
    () => {
      $("#out").innerHTML =
        '<p class="msg">Location access was blocked. Search for a city instead.</p>';
    },
  );
};

renderSaved();
if (state.place) load();
else
  pick(
    { lat: 51.5072, lon: -0.1276, name: "London", region: "United Kingdom" },
    false,
  );
