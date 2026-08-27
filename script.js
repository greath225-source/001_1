(() => {
  "use strict";

  const CSV_PATH = "./01_지도_측정소위치.csv";

  // Fallback copy of 01_지도_측정소위치.csv, used only if fetch() cannot read the
  // local file (e.g. the page was opened directly as file:// instead of via a
  // local server, which browsers block for security reasons).
  const FALLBACK_CSV = `station_id,station_name,region,lat,lon,avg_pm25
S01,서울 종로구,서울,37.5289,127.1132,29.9
S02,서울 중구,서울,37.6361,127.0076,32.1
S03,서울 강남구,서울,37.4633,126.8748,30.7
S04,서울 송파구,서울,37.4339,127.0879,33.3
S05,서울 노원구,서울,37.5968,127.0404,32.0
S06,서울 마포구,서울,37.4227,127.119,31.4
S07,서울 영등포구,서울,37.6662,126.8917,31.3
S08,서울 성북구,서울,37.471,126.883,30.1
S09,경기 수원,경기,37.2049,127.036,32.6
S10,경기 성남,경기,37.2432,126.966,32.6
S11,경기 고양,경기,37.2972,126.9204,28.5
S12,경기 용인,경기,37.2012,126.9885,31.0
S13,경기 부천,경기,37.2504,127.1142,30.1
S14,경기 안산,경기,37.1735,127.0329,28.4
S15,경기 화성,경기,37.2913,126.8925,29.6
S16,인천 중구,인천,37.4886,126.6064,29.4
S17,인천 연수구,인천,37.3258,126.8399,32.5
S18,인천 부평구,인천,37.596,126.7977,27.3
S19,부산 중구,부산,35.121,128.9549,28.3
S20,부산 해운대구,부산,35.2349,129.0576,27.6
S21,부산 사하구,부산,35.0662,129.0742,23.8
S22,부산 금정구,부산,35.0399,129.1984,25.0
S23,대구 중구,대구,35.799,128.6502,31.2
S24,대구 수성구,대구,35.8149,128.6074,29.9
S25,대구 달서구,대구,35.8854,128.5069,31.1
S26,광주 동구,광주,35.3004,126.9351,25.1
S27,광주 서구,광주,35.2913,126.971,29.8
S28,대전 서구,대전,36.3798,127.5111,27.1
S29,대전 유성구,대전,36.2269,127.2933,28.3
S30,울산 남구,울산,35.402,129.259,25.2
S31,울산 울주군,울산,35.505,129.2428,25.9
S32,세종 세종,세종,36.5786,127.246,28.1
S33,강원 춘천,강원,37.8156,127.7428,25.5
S34,강원 원주,강원,37.7736,127.8207,23.2
S35,강원 강릉,강원,37.7537,127.8761,23.6
S36,충북 청주,충북,36.7241,127.3986,28.3
S37,충북 충주,충북,36.4941,127.5836,28.2
S38,충남 천안,충남,36.7209,126.7415,28.9
S39,충남 아산,충남,36.7402,126.545,24.8
S40,전북 전주,전북,35.7817,127.0328,25.0
S41,전북 군산,전북,35.9331,127.185,27.0
S42,전남 목포,전남,34.7611,126.2613,25.2
S43,전남 여수,전남,34.7551,126.3398,23.2
S44,전남 순천,전남,34.8807,126.4335,22.6
S45,경북 포항,경북,36.1352,129.3352,28.2
S46,경북 구미,경북,35.9049,129.4075,25.6
S47,경남 창원,경남,35.3062,128.6995,27.8
S48,경남 진주,경남,35.3093,128.6792,26.8
S49,제주 제주시,제주,33.5064,126.5095,22.8
S50,제주 서귀포,제주,33.3572,126.4136,21.5
`;

  // ---------- State ----------
  let stations = [];
  let regionStats = []; // [{region, avg, count}]
  let map, markerLayer;
  const state = {
    search: "",
    region: "all",
    sort: "pm25-desc",
    activeRegion: null // set by clicking a chart bar; mirrors region-select
  };

  const els = {
    search: document.getElementById("search-input"),
    regionSelect: document.getElementById("region-select"),
    sortSelect: document.getElementById("sort-select"),
    resetBtn: document.getElementById("reset-filters"),
    statCount: document.getElementById("stat-count"),
    statAvg: document.getElementById("stat-avg"),
    statMax: document.getElementById("stat-max"),
    statMin: document.getElementById("stat-min"),
    mapCountLabel: document.getElementById("map-count-label"),
    tableCountLabel: document.getElementById("table-count-label"),
    tableBody: document.getElementById("table-body"),
    legendMin: document.getElementById("legend-min"),
    legendMax: document.getElementById("legend-max"),
    barChart: document.getElementById("bar-chart"),
    barTableWrap: document.getElementById("bar-table-wrap"),
    barTableBody: document.getElementById("bar-table-body"),
    chartViewToggle: document.getElementById("chart-view-toggle"),
    loadStatus: document.getElementById("load-status"),
    tooltip: document.getElementById("tooltip"),
    themeToggle: document.getElementById("theme-toggle"),
    themeIcon: document.getElementById("theme-icon"),
  };

  // ---------- CSV parsing ----------
  function parseCSV(text) {
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    const headers = lines[0].split(",").map((h) => h.trim());
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",");
      if (cols.length < headers.length) continue;
      const row = {};
      headers.forEach((h, idx) => (row[h] = (cols[idx] || "").trim()));
      rows.push({
        station_id: row.station_id,
        station_name: row.station_name,
        region: row.region,
        lat: parseFloat(row.lat),
        lon: parseFloat(row.lon),
        avg_pm25: parseFloat(row.avg_pm25),
      });
    }
    return rows.filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lon) && Number.isFinite(r.avg_pm25));
  }

  async function loadStations() {
    try {
      const res = await fetch(CSV_PATH);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const text = await res.text();
      const parsed = parseCSV(text);
      if (!parsed.length) throw new Error("empty CSV");
      els.loadStatus.textContent = `CSV 파일에서 측정소 ${parsed.length}곳을 불러왔습니다.`;
      return parsed;
    } catch (err) {
      const parsed = parseCSV(FALLBACK_CSV);
      els.loadStatus.textContent =
        `로컬 CSV를 직접 불러올 수 없어 내장 데이터를 표시합니다 ` +
        `(파일을 file://로 직접 열면 브라우저 보안 정책상 fetch가 차단됩니다. ` +
        `로컬 서버로 실행하면 CSV 파일을 그대로 읽습니다).`;
      return parsed;
    }
  }

  // ---------- Color scale (sequential, single hue: blue) ----------
  const SEQ_LOW = [205, 226, 251];  // #cde2fb
  const SEQ_HIGH = [13, 54, 107];   // #0d366b
  let pmMin = 0, pmMax = 1;

  function normPm(v) {
    if (pmMax === pmMin) return 0.5;
    return Math.min(1, Math.max(0, (v - pmMin) / (pmMax - pmMin)));
  }

  function seqColor(t) {
    const r = Math.round(SEQ_LOW[0] + (SEQ_HIGH[0] - SEQ_LOW[0]) * t);
    const g = Math.round(SEQ_LOW[1] + (SEQ_HIGH[1] - SEQ_LOW[1]) * t);
    const b = Math.round(SEQ_LOW[2] + (SEQ_HIGH[2] - SEQ_LOW[2]) * t);
    return `rgb(${r},${g},${b})`;
  }

  function radiusFor(t) {
    return 6 + t * 10; // 6px..16px, secondary encoding of magnitude
  }

  // ---------- Filtering ----------
  function matchesFilters(s) {
    const q = state.search.trim().toLowerCase();
    const regionOk = state.region === "all" || s.region === state.region;
    if (!regionOk) return false;
    if (!q) return true;
    return (
      s.station_name.toLowerCase().includes(q) ||
      s.region.toLowerCase().includes(q) ||
      s.station_id.toLowerCase().includes(q)
    );
  }

  function sortStations(list) {
    const copy = list.slice();
    switch (state.sort) {
      case "pm25-desc": copy.sort((a, b) => b.avg_pm25 - a.avg_pm25); break;
      case "pm25-asc": copy.sort((a, b) => a.avg_pm25 - b.avg_pm25); break;
      case "name-asc": copy.sort((a, b) => a.station_name.localeCompare(b.station_name, "ko")); break;
      case "region-asc": copy.sort((a, b) => a.region.localeCompare(b.region, "ko") || a.station_name.localeCompare(b.station_name, "ko")); break;
    }
    return copy;
  }

  // ---------- Stat tiles ----------
  function renderStats(list) {
    const n = list.length;
    if (!n) {
      els.statCount.textContent = "0";
      els.statAvg.textContent = "–";
      els.statMax.textContent = "–";
      els.statMin.textContent = "–";
      return;
    }
    const avg = list.reduce((sum, s) => sum + s.avg_pm25, 0) / n;
    const maxS = list.reduce((a, b) => (b.avg_pm25 > a.avg_pm25 ? b : a), list[0]);
    const minS = list.reduce((a, b) => (b.avg_pm25 < a.avg_pm25 ? b : a), list[0]);

    els.statCount.textContent = n.toLocaleString("ko-KR");
    els.statAvg.textContent = avg.toFixed(1);
    els.statMax.textContent = `${maxS.station_name} (${maxS.avg_pm25.toFixed(1)})`;
    els.statMin.textContent = `${minS.station_name} (${minS.avg_pm25.toFixed(1)})`;
  }

  // ---------- Map ----------
  function initMap() {
    map = L.map("map", { scrollWheelZoom: true }).setView([36.4, 127.9], 7);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    markerLayer = L.layerGroup().addTo(map);
  }

  function renderMap(filtered) {
    markerLayer.clearLayers();
    filtered.forEach((s) => {
      const t = normPm(s.avg_pm25);
      const color = seqColor(t);
      const marker = L.circleMarker([s.lat, s.lon], {
        radius: radiusFor(t),
        color: "#ffffff", // ring against the (always-light) OSM basemap tiles
        weight: 2,
        fillColor: color,
        fillOpacity: 0.9,
      });
      marker.bindPopup(
        `<div class="station-popup">
           <div class="pp-title"></div>
           <div class="pp-row"><span>지역</span><strong></strong></div>
           <div class="pp-row"><span>PM2.5</span><strong></strong></div>
           <div class="pp-row"><span>좌표</span><strong></strong></div>
         </div>`
      );
      marker.on("popupopen", (e) => {
        const el = e.popup.getElement();
        if (!el) return;
        const title = el.querySelector(".pp-title");
        const rows = el.querySelectorAll(".pp-row strong");
        title.textContent = `${s.station_name} (${s.station_id})`;
        rows[0].textContent = s.region;
        rows[1].textContent = `${s.avg_pm25.toFixed(1)} μg/m³`;
        rows[2].textContent = `${s.lat.toFixed(4)}, ${s.lon.toFixed(4)}`;
      });
      marker.addTo(markerLayer);
    });

    els.mapCountLabel.textContent =
      filtered.length === stations.length
        ? "전체 측정소 표시 중"
        : `${filtered.length} / ${stations.length}곳 표시 중`;

    if (filtered.length > 0) {
      const bounds = L.latLngBounds(filtered.map((s) => [s.lat, s.lon]));
      map.fitBounds(bounds.pad(0.25), { maxZoom: 11 });
    }
  }

  function renderLegend() {
    els.legendMin.textContent = pmMin.toFixed(1);
    els.legendMax.textContent = pmMax.toFixed(1);
  }

  // ---------- Table ----------
  let sortHeaderState = { key: "avg_pm25", dir: "desc" };

  function renderTable(filtered) {
    const sorted = filtered.slice().sort((a, b) => {
      const { key, dir } = sortHeaderState;
      let va = a[key], vb = b[key];
      if (typeof va === "string") {
        const cmp = va.localeCompare(vb, "ko");
        return dir === "asc" ? cmp : -cmp;
      }
      return dir === "asc" ? va - vb : vb - va;
    });

    els.tableBody.innerHTML = "";
    if (!sorted.length) {
      const tr = document.createElement("tr");
      tr.className = "empty-row";
      const td = document.createElement("td");
      td.colSpan = 3;
      td.textContent = "조건에 맞는 측정소가 없습니다.";
      tr.appendChild(td);
      els.tableBody.appendChild(tr);
    } else {
      sorted.forEach((s) => {
        const tr = document.createElement("tr");

        const tdName = document.createElement("td");
        const chip = document.createElement("span");
        chip.className = "pm-chip";
        chip.style.background = seqColor(normPm(s.avg_pm25));
        tdName.appendChild(chip);
        tdName.appendChild(document.createTextNode(s.station_name));
        tr.appendChild(tdName);

        const tdRegion = document.createElement("td");
        tdRegion.textContent = s.region;
        tr.appendChild(tdRegion);

        const tdPm = document.createElement("td");
        tdPm.className = "num";
        tdPm.textContent = s.avg_pm25.toFixed(1);
        tr.appendChild(tdPm);

        els.tableBody.appendChild(tr);
      });
    }

    els.tableCountLabel.textContent =
      filtered.length === stations.length ? "전체 표시 중" : `${filtered.length} / ${stations.length}곳`;

    document.querySelectorAll("#station-table thead th").forEach((th) => {
      th.classList.toggle("sorted", th.dataset.key === sortHeaderState.key);
      th.innerHTML = th.textContent.replace(/\s*[▲▼]$/, "");
      if (th.dataset.key === sortHeaderState.key) {
        th.innerHTML += `<span class="arrow">${sortHeaderState.dir === "asc" ? "▲" : "▼"}</span>`;
      }
    });
  }

  document.querySelectorAll("#station-table thead th").forEach((th) => {
    th.addEventListener("click", () => {
      const key = th.dataset.key;
      if (sortHeaderState.key === key) {
        sortHeaderState.dir = sortHeaderState.dir === "asc" ? "desc" : "asc";
      } else {
        sortHeaderState = { key, dir: key === "avg_pm25" ? "desc" : "asc" };
      }
      update();
    });
  });

  // ---------- Region aggregation ----------
  function computeRegionStats(list) {
    const map = new Map();
    list.forEach((s) => {
      if (!map.has(s.region)) map.set(s.region, { region: s.region, sum: 0, count: 0 });
      const r = map.get(s.region);
      r.sum += s.avg_pm25;
      r.count += 1;
    });
    return Array.from(map.values())
      .map((r) => ({ region: r.region, avg: r.sum / r.count, count: r.count }))
      .sort((a, b) => b.avg - a.avg);
  }

  // ---------- Bar chart (custom SVG, per dataviz mark specs) ----------
  const SVG_NS = "http://www.w3.org/2000/svg";
  let chartAsTable = false;

  function renderBarChart() {
    const data = regionStats;
    const rowH = 28;
    const barH = 16;
    const leftPad = 90;
    const rightPad = 56;
    const topPad = 8;
    const width = 900;
    const height = topPad + data.length * rowH + 24;
    const plotW = width - leftPad - rightPad;
    const maxVal = Math.max(...data.map((d) => d.avg));
    const niceMax = Math.ceil(maxVal / 10) * 10;

    els.barChart.innerHTML = "";
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", height);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "지역별 평균 PM2.5 막대 차트");

    // gridlines (0, 1/2, max) - hairline, recessive
    const gGrid = document.createElementNS(SVG_NS, "g");
    gGrid.setAttribute("class", "bar-grid");
    [0, 0.5, 1].forEach((f) => {
      const x = leftPad + plotW * f;
      const line = document.createElementNS(SVG_NS, "line");
      line.setAttribute("x1", x); line.setAttribute("x2", x);
      line.setAttribute("y1", topPad); line.setAttribute("y2", topPad + data.length * rowH);
      gGrid.appendChild(line);
      const label = document.createElementNS(SVG_NS, "text");
      label.setAttribute("x", x);
      label.setAttribute("y", topPad + data.length * rowH + 16);
      label.setAttribute("text-anchor", f === 0 ? "start" : f === 1 ? "end" : "middle");
      label.setAttribute("class", "bar-row-label");
      label.textContent = (niceMax * f).toFixed(0);
      gGrid.appendChild(label);
    });
    svg.appendChild(gGrid);

    data.forEach((d, i) => {
      const y = topPad + i * rowH;
      const barW = Math.max(2, (d.avg / niceMax) * plotW);
      const isActive = state.region === d.region;
      const isDim = state.region !== "all" && !isActive;

      const rowLabel = document.createElementNS(SVG_NS, "text");
      rowLabel.setAttribute("x", leftPad - 8);
      rowLabel.setAttribute("y", y + barH / 2 + 4);
      rowLabel.setAttribute("text-anchor", "end");
      rowLabel.setAttribute("class", "bar-row-label");
      rowLabel.textContent = d.region;
      svg.appendChild(rowLabel);

      const rect = document.createElementNS(SVG_NS, "rect");
      rect.setAttribute("x", leftPad);
      rect.setAttribute("y", y);
      rect.setAttribute("width", barW);
      rect.setAttribute("height", barH);
      rect.setAttribute("rx", 4);
      rect.setAttribute("class", "bar-mark" + (isDim ? " is-dim" : "") + (isActive ? " is-active" : ""));
      svg.appendChild(rect);

      const valueLabel = document.createElementNS(SVG_NS, "text");
      valueLabel.setAttribute("x", leftPad + barW + 6);
      valueLabel.setAttribute("y", y + barH / 2 + 4);
      valueLabel.setAttribute("class", "bar-value-label");
      valueLabel.textContent = d.avg.toFixed(1);
      svg.appendChild(valueLabel);

      const hit = document.createElementNS(SVG_NS, "rect");
      hit.setAttribute("x", leftPad);
      hit.setAttribute("y", y - 2);
      hit.setAttribute("width", plotW + rightPad);
      hit.setAttribute("height", rowH);
      hit.setAttribute("class", "bar-hit");
      hit.addEventListener("mousemove", (evt) => showTooltip(evt, d));
      hit.addEventListener("mouseleave", hideTooltip);
      hit.addEventListener("click", () => {
        state.region = isActive ? "all" : d.region;
        els.regionSelect.value = state.region;
        update();
      });
      svg.appendChild(hit);
    });

    els.barChart.appendChild(svg);
  }

  function renderBarTable() {
    els.barTableBody.innerHTML = "";
    regionStats.forEach((d) => {
      const tr = document.createElement("tr");
      const tdRegion = document.createElement("td");
      tdRegion.textContent = d.region;
      const tdCount = document.createElement("td");
      tdCount.className = "num";
      tdCount.textContent = d.count;
      const tdAvg = document.createElement("td");
      tdAvg.className = "num";
      tdAvg.textContent = d.avg.toFixed(1);
      tr.append(tdRegion, tdCount, tdAvg);
      els.barTableBody.appendChild(tr);
    });
  }

  els.chartViewToggle.addEventListener("click", () => {
    chartAsTable = !chartAsTable;
    els.barChart.hidden = chartAsTable;
    els.barTableWrap.hidden = !chartAsTable;
    els.chartViewToggle.textContent = chartAsTable ? "차트로 보기" : "표로 보기";
    if (chartAsTable) renderBarTable();
  });

  // ---------- Tooltip ----------
  function showTooltip(evt, d) {
    const tt = els.tooltip;
    tt.hidden = false;
    tt.innerHTML = "";
    const title = document.createElement("div");
    title.className = "tt-title";
    title.textContent = d.region;
    const row1 = document.createElement("div");
    row1.className = "tt-row";
    row1.innerHTML = `<span>평균 PM2.5</span>`;
    const strong1 = document.createElement("strong");
    strong1.textContent = `${d.avg.toFixed(1)} μg/m³`;
    row1.appendChild(strong1);
    const row2 = document.createElement("div");
    row2.className = "tt-row";
    row2.innerHTML = `<span>측정소 수</span>`;
    const strong2 = document.createElement("strong");
    strong2.textContent = `${d.count}곳`;
    row2.appendChild(strong2);
    tt.append(title, row1, row2);

    tt.style.left = evt.clientX + 14 + "px";
    tt.style.top = evt.clientY + 14 + "px";
  }
  function hideTooltip() { els.tooltip.hidden = true; }

  // ---------- Region select ----------
  function populateRegionSelect() {
    const regions = Array.from(new Set(stations.map((s) => s.region))).sort((a, b) => a.localeCompare(b, "ko"));
    regions.forEach((r) => {
      const opt = document.createElement("option");
      opt.value = r;
      opt.textContent = r;
      els.regionSelect.appendChild(opt);
    });
  }

  // ---------- Wiring ----------
  function update() {
    const filtered = sortStations(stations.filter(matchesFilters));
    renderStats(filtered);
    renderMap(filtered);
    renderTable(filtered);

    // Region chart always shows every region (highlighted, never collapsed,
    // when a region is picked) but still honors the free-text search so its
    // numbers agree with the rest of the dashboard.
    const q = state.search.trim().toLowerCase();
    const searchOnly = q
      ? stations.filter(
          (s) =>
            s.station_name.toLowerCase().includes(q) ||
            s.region.toLowerCase().includes(q) ||
            s.station_id.toLowerCase().includes(q)
        )
      : stations;
    regionStats = computeRegionStats(searchOnly);
    renderBarChart();
    if (chartAsTable) renderBarTable();
  }

  els.search.addEventListener("input", () => {
    state.search = els.search.value;
    update();
  });
  els.regionSelect.addEventListener("change", () => {
    state.region = els.regionSelect.value;
    update();
  });
  els.sortSelect.addEventListener("change", () => {
    state.sort = els.sortSelect.value;
    update();
  });
  els.resetBtn.addEventListener("click", () => {
    state.search = ""; state.region = "all"; state.sort = "pm25-desc";
    els.search.value = ""; els.regionSelect.value = "all"; els.sortSelect.value = "pm25-desc";
    update();
  });

  // ---------- Theme toggle ----------
  function initTheme() {
    const saved = localStorage.getItem("dashboard-theme");
    if (saved === "dark" || saved === "light") {
      document.documentElement.setAttribute("data-theme", saved);
      els.themeIcon.textContent = saved === "dark" ? "☀️" : "🌙";
    }
    els.themeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const isDark = current ? current === "dark" : prefersDark;
      const next = isDark ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("dashboard-theme", next);
      els.themeIcon.textContent = next === "dark" ? "☀️" : "🌙";
    });
  }

  // ---------- Boot ----------
  async function boot() {
    initTheme();
    stations = await loadStations();
    pmMin = Math.min(...stations.map((s) => s.avg_pm25));
    pmMax = Math.max(...stations.map((s) => s.avg_pm25));

    populateRegionSelect();
    renderLegend();
    initMap();
    update();
  }

  boot();
})();
