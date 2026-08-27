(function () {
  "use strict";

  // ---------- constants ----------

  var POLLUTANTS = {
    pm10: { label: "PM10", unit: "㎍/m³", decimals: 0, color: "--series-blue" },
    pm25: { label: "PM2.5", unit: "㎍/m³", decimals: 0, color: "--series-orange" },
    o3: { label: "O₃", unit: "ppm", decimals: 4, color: "--series-aqua" },
    no2: { label: "NO₂", unit: "ppm", decimals: 4, color: "--series-yellow" }
  };

  var THRESHOLDS = {
    pm10: [30, 80, 150],
    pm25: [15, 35, 75],
    o3: [0.03, 0.09, 0.15],
    no2: [0.03, 0.06, 0.2]
  };

  var GRADE_LABELS = ["좋음", "보통", "나쁨", "매우나쁨"];
  var GRADE_CLASSES = ["grade-good", "grade-warning", "grade-serious", "grade-critical"];
  var GRADE_VARS = ["--status-good", "--status-warning", "--status-serious", "--status-critical"];

  var QUARTERS = {
    all: [1, 12],
    q1: [1, 3],
    q2: [4, 6],
    q3: [7, 9],
    q4: [10, 12]
  };

  // ---------- data indexing ----------

  var records = AIR_DATA.map(function (r) {
    return { station: r[0], date: r[1], pm10: r[2], pm25: r[3], o3: r[4], no2: r[5] };
  });

  var stationIds = Array.from(new Set(records.map(function (r) { return r.station; }))).sort();
  var allDates = Array.from(new Set(records.map(function (r) { return r.date; }))).sort();

  var byStationDate = new Map();
  stationIds.forEach(function (id) { byStationDate.set(id, new Map()); });
  records.forEach(function (r) { byStationDate.get(r.station).set(r.date, r); });

  var byDateAll = new Map();
  allDates.forEach(function (d) { byDateAll.set(d, { pm10: [], pm25: [], o3: [], no2: [] }); });
  records.forEach(function (r) {
    var bucket = byDateAll.get(r.date);
    bucket.pm10.push(r.pm10);
    if (r.pm25 != null) bucket.pm25.push(r.pm25);
    bucket.o3.push(r.o3);
    bucket.no2.push(r.no2);
  });

  // ---------- helpers ----------

  function mean(arr) {
    if (!arr.length) return null;
    var sum = 0;
    for (var i = 0; i < arr.length; i++) sum += arr[i];
    return sum / arr.length;
  }

  function fmt(pollutant, value) {
    if (value == null || isNaN(value)) return "–";
    return value.toFixed(POLLUTANTS[pollutant].decimals);
  }

  function gradeIndex(pollutant, value) {
    var t = THRESHOLDS[pollutant];
    if (value <= t[0]) return 0;
    if (value <= t[1]) return 1;
    if (value <= t[2]) return 2;
    return 3;
  }

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function hexToRgba(hex, alpha) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join("");
    var r = parseInt(h.substring(0, 2), 16);
    var g = parseInt(h.substring(2, 4), 16);
    var b = parseInt(h.substring(4, 6), 16);
    return "rgba(" + r + "," + g + "," + b + "," + alpha + ")";
  }

  function datesInRange(rangeKey) {
    var q = QUARTERS[rangeKey];
    return allDates.filter(function (d) {
      var month = parseInt(d.slice(5, 7), 10);
      return month >= q[0] && month <= q[1];
    });
  }

  function valuesFor(pollutant, station, dates) {
    var vals = [];
    if (station === "ALL") {
      dates.forEach(function (d) {
        vals.push.apply(vals, byDateAll.get(d)[pollutant]);
      });
    } else {
      var m = byStationDate.get(station);
      dates.forEach(function (d) {
        var v = m.get(d)[pollutant];
        if (v != null) vals.push(v);
      });
    }
    return vals;
  }

  function seriesFor(pollutant, station, dates) {
    if (station === "ALL") {
      return dates.map(function (d) {
        var arr = byDateAll.get(d)[pollutant];
        return arr.length ? mean(arr) : null;
      });
    }
    var m = byStationDate.get(station);
    return dates.map(function (d) {
      var v = m.get(d)[pollutant];
      return v == null ? null : v;
    });
  }

  function stationAverages(pollutant, dates) {
    return stationIds.map(function (id) {
      var m = byStationDate.get(id);
      var vals = [];
      dates.forEach(function (d) {
        var v = m.get(d)[pollutant];
        if (v != null) vals.push(v);
      });
      return { station: id, avg: vals.length ? mean(vals) : null };
    });
  }

  // ---------- state ----------

  var state = { station: "ALL", pollutant: "pm10", range: "all" };
  var charts = {};

  // ---------- DOM refs ----------

  var stationSelect = document.getElementById("stationSelect");
  var pollutantSelect = document.getElementById("pollutantSelect");
  var periodPresets = document.getElementById("periodPresets");
  var filterStatus = document.getElementById("filterStatus");
  var kpiRow = document.getElementById("kpiRow");
  var tableToggle = document.getElementById("tableToggle");
  var tableWrap = document.getElementById("tableWrap");
  var dataTableBody = document.getElementById("dataTableBody");
  var themeToggle = document.getElementById("themeToggle");

  // ---------- populate filters ----------

  (function populateStationSelect() {
    var optAll = document.createElement("option");
    optAll.value = "ALL";
    optAll.textContent = "전체 평균 (측정소 " + stationIds.length + "곳)";
    stationSelect.appendChild(optAll);
    stationIds.forEach(function (id) {
      var opt = document.createElement("option");
      opt.value = id;
      opt.textContent = id;
      stationSelect.appendChild(opt);
    });
  })();

  // ---------- chart option builders ----------

  function baseTextStyle() {
    return { color: cssVar("--text-secondary"), fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif" };
  }

  function tooltipBase() {
    return {
      backgroundColor: cssVar("--surface-1"),
      borderColor: cssVar("--border") || cssVar("--gridline"),
      borderWidth: 1,
      textStyle: { color: cssVar("--text-primary"), fontSize: 12 },
      extraCssText: "box-shadow:0 4px 16px rgba(0,0,0,0.12); border-radius:8px;"
    };
  }

  function trendOption(pollutant, dates, station) {
    var meta = POLLUTANTS[pollutant];
    var color = cssVar(meta.color);
    var data = seriesFor(pollutant, station, dates);
    var muted = cssVar("--text-muted");
    var grid = cssVar("--gridline");
    return {
      textStyle: baseTextStyle(),
      grid: { left: 48, right: 16, top: 16, bottom: 46 },
      tooltip: Object.assign({ trigger: "axis" }, tooltipBase(), {
        formatter: function (params) {
          var p = params[0];
          if (!p || p.data == null) return p ? p.axisValueLabel : "";
          return p.axisValueLabel + "<br/><strong>" + fmt(pollutant, p.data) + "</strong> " + meta.unit;
        }
      }),
      xAxis: {
        type: "category",
        data: dates,
        boundaryGap: false,
        axisLine: { lineStyle: { color: cssVar("--baseline") } },
        axisLabel: { color: muted, fontSize: 11 },
        axisTick: { show: false }
      },
      yAxis: {
        type: "value",
        axisLabel: { color: muted, fontSize: 11 },
        splitLine: { lineStyle: { color: grid } }
      },
      dataZoom: [
        { type: "inside", start: 0, end: 100 },
        { type: "slider", height: 16, bottom: 6, borderColor: "transparent", backgroundColor: cssVar("--surface-2"), fillerColor: hexToRgba(color, 0.25), handleStyle: { color: color }, textStyle: { color: muted, fontSize: 10 } }
      ],
      series: [{
        type: "line",
        data: data,
        symbol: "none",
        lineStyle: { width: 2, color: color },
        areaStyle: { color: hexToRgba(color, 0.1) },
        connectNulls: false
      }]
    };
  }

  function stationBarOption(pollutant, dates, selectedStation) {
    var meta = POLLUTANTS[pollutant];
    var base = cssVar(meta.color);
    var contextFill = hexToRgba(base, 0.32);
    var muted = cssVar("--text-muted");
    var grid = cssVar("--gridline");

    var rows = stationAverages(pollutant, dates)
      .filter(function (r) { return r.avg != null; })
      .sort(function (a, b) { return a.avg - b.avg; });

    return {
      textStyle: baseTextStyle(),
      grid: { left: 56, right: 40, top: 8, bottom: 8 },
      tooltip: Object.assign({ trigger: "axis", axisPointer: { type: "shadow" } }, tooltipBase(), {
        formatter: function (params) {
          var p = params[0];
          return p.name + "<br/><strong>" + fmt(pollutant, p.data) + "</strong> " + meta.unit;
        }
      }),
      xAxis: {
        type: "value",
        axisLabel: { color: muted, fontSize: 11 },
        splitLine: { lineStyle: { color: grid } }
      },
      yAxis: {
        type: "category",
        data: rows.map(function (r) { return r.station; }),
        axisLine: { lineStyle: { color: cssVar("--baseline") } },
        axisLabel: { color: muted, fontSize: 10 },
        axisTick: { show: false }
      },
      dataZoom: [
        { type: "inside", yAxisIndex: 0, start: 60, end: 100 },
        { type: "slider", yAxisIndex: 0, width: 10, right: 8, borderColor: "transparent", backgroundColor: cssVar("--surface-2"), fillerColor: hexToRgba(base, 0.25), handleStyle: { color: base }, showDetail: false }
      ],
      series: [{
        type: "bar",
        data: rows.map(function (r) {
          var highlighted = selectedStation === "ALL" || r.station === selectedStation;
          return { value: r.avg, itemStyle: { color: highlighted ? base : contextFill } };
        }),
        barMaxWidth: 16,
        itemStyle: { borderRadius: [0, 4, 4, 0] }
      }]
    };
  }

  function gradeDonutOption(pollutant, dates, station) {
    var vals = valuesFor(pollutant, station, dates);
    var counts = [0, 0, 0, 0];
    vals.forEach(function (v) { counts[gradeIndex(pollutant, v)]++; });
    var total = counts.reduce(function (a, b) { return a + b; }, 0);

    var data = GRADE_LABELS.map(function (label, i) {
      return { name: label, value: counts[i], itemStyle: { color: cssVar(GRADE_VARS[i]) } };
    });

    return {
      textStyle: baseTextStyle(),
      tooltip: Object.assign({ trigger: "item" }, tooltipBase(), {
        formatter: function (p) {
          var pct = total ? ((p.value / total) * 100).toFixed(1) : "0.0";
          return p.marker + " " + p.name + "<br/><strong>" + p.value + "</strong>일 (" + pct + "%)";
        }
      }),
      legend: {
        bottom: 0,
        icon: "circle",
        textStyle: { color: cssVar("--text-secondary"), fontSize: 12 }
      },
      series: [{
        type: "pie",
        radius: ["45%", "70%"],
        center: ["50%", "45%"],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: cssVar("--surface-1"), borderWidth: 2 },
        label: {
          color: cssVar("--text-secondary"),
          formatter: function (p) {
            if (!p.value) return "";
            return p.name + "\n" + p.percent.toFixed(1) + "%";
          },
          fontSize: 11
        },
        labelLine: { lineStyle: { color: cssVar("--baseline") } },
        data: data
      }]
    };
  }

  function calendarOption(pollutant, dates, station) {
    var meta = POLLUTANTS[pollutant];
    var t = THRESHOLDS[pollutant];
    var series = seriesFor(pollutant, station, dates);
    var calData = dates.map(function (d, i) {
      return series[i] == null ? [d, "-"] : [d, series[i]];
    }).filter(function (row) { return row[1] !== "-"; });

    var range = dates.length ? [dates[0], dates[dates.length - 1]] : ["2024-01-01", "2024-12-31"];

    return {
      textStyle: baseTextStyle(),
      tooltip: Object.assign({ trigger: "item" }, tooltipBase(), {
        formatter: function (p) {
          if (p.data[1] === "-" || p.data[1] == null) return p.data[0] + "<br/>데이터 없음";
          return p.data[0] + "<br/><strong>" + fmt(pollutant, p.data[1]) + "</strong> " + meta.unit;
        }
      }),
      visualMap: {
        show: true,
        type: "piecewise",
        orient: "horizontal",
        left: "center",
        bottom: 0,
        textStyle: { color: cssVar("--text-secondary"), fontSize: 11 },
        pieces: [
          { max: t[0], label: "좋음 (≤" + t[0] + ")", color: cssVar(GRADE_VARS[0]) },
          { min: t[0], max: t[1], label: "보통 (~" + t[1] + ")", color: cssVar(GRADE_VARS[1]) },
          { min: t[1], max: t[2], label: "나쁨 (~" + t[2] + ")", color: cssVar(GRADE_VARS[2]) },
          { min: t[2], label: "매우나쁨 (>" + t[2] + ")", color: cssVar(GRADE_VARS[3]) }
        ]
      },
      calendar: {
        range: range,
        cellSize: [16, 16],
        left: 56,
        right: 16,
        top: 20,
        bottom: 46,
        itemStyle: { borderColor: cssVar("--page-plane"), borderWidth: 3, color: cssVar("--surface-2") },
        dayLabel: { color: cssVar("--text-muted"), fontSize: 10, nameMap: "ko" },
        monthLabel: { color: cssVar("--text-muted"), fontSize: 11, nameMap: "ko" },
        yearLabel: { show: false },
        splitLine: { lineStyle: { color: cssVar("--gridline") } }
      },
      series: [{
        type: "heatmap",
        coordinateSystem: "calendar",
        data: calData
      }]
    };
  }

  // ---------- render ----------

  function ensureChart(id) {
    if (!charts[id]) {
      charts[id] = echarts.init(document.getElementById(id));
    }
    return charts[id];
  }

  function renderKPIs(dates) {
    kpiRow.innerHTML = "";
    Object.keys(POLLUTANTS).forEach(function (key) {
      var meta = POLLUTANTS[key];
      var vals = valuesFor(key, state.station, dates);
      var avg = mean(vals);
      var tile = document.createElement("div");
      tile.className = "stat-tile";

      var label = document.createElement("div");
      label.className = "stat-label";
      var labelText = document.createElement("span");
      labelText.textContent = "평균 " + meta.label;
      label.appendChild(labelText);

      if (avg != null) {
        var gi = gradeIndex(key, avg);
        var badge = document.createElement("span");
        badge.className = "grade-badge " + GRADE_CLASSES[gi];
        badge.style.color = cssVar(GRADE_VARS[gi]);
        badge.textContent = GRADE_LABELS[gi];
        label.appendChild(badge);
      }
      tile.appendChild(label);

      var value = document.createElement("div");
      value.className = "stat-value";
      var valueText = document.createTextNode(fmt(key, avg));
      value.appendChild(valueText);
      var unit = document.createElement("span");
      unit.className = "stat-unit";
      unit.textContent = meta.unit;
      value.appendChild(unit);
      tile.appendChild(value);

      kpiRow.appendChild(tile);
    });
  }

  function renderTrend(dates) {
    ["pm10", "pm25", "o3", "no2"].forEach(function (key) {
      var id = "chart" + key.charAt(0).toUpperCase() + key.slice(1);
      ensureChart(id).setOption(trendOption(key, dates, state.station), true);
    });
  }

  function renderStationBar(dates) {
    document.getElementById("stationBarUnit").textContent = POLLUTANTS[state.pollutant].unit;
    ensureChart("chartStationBar").setOption(stationBarOption(state.pollutant, dates, state.station), true);
  }

  function renderDonut(dates) {
    ensureChart("chartGradeDonut").setOption(gradeDonutOption(state.pollutant, dates, state.station), true);
  }

  function renderCalendar(dates) {
    document.getElementById("calendarUnit").textContent =
      (state.station === "ALL" ? "전체 평균 · " : state.station + " · ") + POLLUTANTS[state.pollutant].label;
    ensureChart("chartCalendar").setOption(calendarOption(state.pollutant, dates, state.station), true);
  }

  function renderTable(dates) {
    dataTableBody.innerHTML = "";
    var frag = document.createDocumentFragment();
    stationIds.forEach(function (id) {
      var m = byStationDate.get(id);
      var row = {};
      Object.keys(POLLUTANTS).forEach(function (key) {
        var vals = [];
        dates.forEach(function (d) {
          var v = m.get(d)[key];
          if (v != null) vals.push(v);
        });
        row[key] = mean(vals);
      });

      var tr = document.createElement("tr");

      var tdStation = document.createElement("th");
      tdStation.scope = "row";
      tdStation.textContent = id;
      tr.appendChild(tdStation);

      Object.keys(POLLUTANTS).forEach(function (key) {
        var td = document.createElement("td");
        td.textContent = fmt(key, row[key]);
        tr.appendChild(td);
      });

      var tdGrade = document.createElement("td");
      var gi = gradeIndex(state.pollutant, row[state.pollutant]);
      var badge = document.createElement("span");
      badge.className = "grade-badge " + GRADE_CLASSES[gi];
      badge.style.color = cssVar(GRADE_VARS[gi]);
      badge.textContent = GRADE_LABELS[gi];
      tdGrade.appendChild(badge);
      tr.appendChild(tdGrade);

      frag.appendChild(tr);
    });
    dataTableBody.appendChild(frag);
  }

  function updateFilterStatus(dates) {
    var stationLabel = state.station === "ALL" ? "전체 " + stationIds.length + "개소 평균" : state.station;
    filterStatus.textContent =
      stationLabel + " · " + dates.length + "일 (" + dates[0] + " ~ " + dates[dates.length - 1] + ") 표시 중";
  }

  function renderAll() {
    var dates = datesInRange(state.range);
    renderKPIs(dates);
    renderTrend(dates);
    renderStationBar(dates);
    renderDonut(dates);
    renderCalendar(dates);
    renderTable(dates);
    updateFilterStatus(dates);
  }

  // ---------- events ----------

  stationSelect.addEventListener("change", function () {
    state.station = stationSelect.value;
    renderAll();
  });

  pollutantSelect.addEventListener("change", function () {
    state.pollutant = pollutantSelect.value;
    renderAll();
  });

  periodPresets.addEventListener("click", function (e) {
    var btn = e.target.closest(".preset-btn");
    if (!btn) return;
    Array.prototype.forEach.call(periodPresets.querySelectorAll(".preset-btn"), function (b) {
      b.classList.toggle("is-active", b === btn);
    });
    state.range = btn.dataset.range;
    renderAll();
  });

  tableToggle.addEventListener("click", function () {
    var expanded = tableToggle.getAttribute("aria-expanded") === "true";
    tableToggle.setAttribute("aria-expanded", String(!expanded));
    tableWrap.hidden = expanded;
    tableToggle.textContent = "측정소별 평균 데이터 표 " + (expanded ? "보기 ▾" : "숨기기 ▴");
  });

  function applyTheme(theme) {
    if (theme) {
      document.documentElement.setAttribute("data-theme", theme);
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    try { localStorage.setItem("aq-dashboard-theme", theme || ""); } catch (e) {}
    renderAll();
  }

  themeToggle.addEventListener("click", function () {
    var current = document.documentElement.getAttribute("data-theme");
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var currentlyDark = current === "dark" || (!current && prefersDark);
    applyTheme(currentlyDark ? "light" : "dark");
  });

  window.addEventListener("resize", function () {
    Object.keys(charts).forEach(function (id) { charts[id].resize(); });
  });

  // ---------- init ----------

  (function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem("aq-dashboard-theme"); } catch (e) {}
    if (saved) document.documentElement.setAttribute("data-theme", saved);
  })();

  renderAll();
})();
