(function () {
  var FIRST = 54.45;
  var STEP = 24.85;
  var STAGES = [
    [/client info|connecting|joining|server info/i, "Joining the server"],
    [/lua|world|map|resource/i, "Loading the map"],
    [/workshop|addon|mount|extract/i, "Loading addons"]
  ];

  var suspect = 0;
  var total = 0;
  var done = 0;
  var percent = 0;
  var counted = false;

  function el(id) { return document.getElementById(id); }

  function put(id, text) {
    var node = el(id);

    while (node.firstChild) { node.removeChild(node.firstChild); }
    node.appendChild(document.createTextNode(text));
  }

  function clean(value) {
    return value === undefined || value === null ? "" : String(value).replace(/\s+/g, " ").replace(/^ | $/g, "").substring(0, 160);
  }

  function number(value) {
    var n = parseInt(value, 10);

    return n > 0 ? n : 0;
  }

  function paint() {
    var w = window.innerWidth || 1920;
    var h = window.innerHeight || 1080;
    var unit = Math.max(Math.min(w / 192, h / 108), w / 258, h / 144);
    var red = el("line");
    var from = 0;
    var to;

    document.documentElement.style.fontSize = unit + "px";

    if (total) {
      to = (258 - w / unit) / 2 + percent / 100 * w / unit;
    } else {
      from = FIRST + suspect * STEP - STEP / 2;
      to = from + STEP;
    }

    red.style.left = from + "rem";
    red.style.width = Math.max(0, to - from) + "rem";
    red.style.backgroundPosition = -from + "rem 0";
  }

  function progress(files, ready) {
    total = Math.max(total, files);
    if (!total) { return; }

    done = Math.min(total, Math.max(done, ready));
    percent = Math.max(percent, Math.floor(done / total * 100));
    put("percent", percent + "%");
    put("count", done + " of " + total + " files");
    paint();
  }

  function downloading(name) {
    var file = clean(name);

    if (/^\S*[\\\/]\S*$|[\\\/].*\.\w{2,4}$/.test(file)) { file = file.split(/[\\\/]/).pop(); }
    file = file.replace(/(\.(bsp|gma|vmt|vtf|mdl|vvd|vtx|phy|wav|mp3|ogg|png|jpg|ttf|lua|txt|dat))?(\.bz2)?$/i, "");
    put("stage", "Downloading");
    if (file) { put("file", file); }
  }

  window.GameDetails = function (servername, serverurl, mapname) {
    var map = clean(mapname);

    if (map) { put("map", "Map: " + map); }
  };

  window.SetFilesTotal = function (n) {
    if (number(n)) { counted = true; }
    progress(number(n), 0);
  };

  window.SetFilesNeeded = function (n) {
    var left = number(n);

    if (left) { counted = true; }
    progress(left, Math.max(total, left) - left);
  };

  window.DownloadingFile = downloading;

  window.SetStatusChanged = function (status) {
    var text = clean(status);
    var addon = /downloading '(.+)' via workshop/i.exec(text);
    var place = /^(\d+)\/(\d+)\b/.exec(text);
    var i;

    if (!text) { return; }

    if (place && !counted) { progress(number(place[2]), number(place[1]) - 1); }
    if (addon) { downloading(addon[1]); return; }
    if (/^downloading/i.test(text)) { put("stage", "Downloading"); return; }

    put("file", "");
    if (/client info|starting lua/i.test(text)) { progress(0, total); }

    for (i = 0; i < STAGES.length; i++) {
      if (STAGES[i][0].test(text)) { text = STAGES[i][1]; break; }
    }
    put("stage", text);
  };

  paint();
  window.onresize = paint;
  setInterval(function () {
    suspect = (suspect + 1) % 7;
    if (!total) { paint(); }
  }, 900);
}());
