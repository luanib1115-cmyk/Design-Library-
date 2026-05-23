const STORAGE_KEY = "design-library-assets";
const THEME_KEY = "design-library-theme";
const moonIcon = "M21 12.8A8.3 8.3 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8Z";
const sunIcon = "M12 4V2m0 20v-2m8-8h2M2 12h2m13.7-5.7 1.4-1.4M4.9 19.1l1.4-1.4m0-11.4L4.9 4.9m14.2 14.2-1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z";
const legacyCollections = {
  ui: "web",
  brand: "2dgraphic",
  research: "illust",
};
const collections = [
  ["2dgraphic", "2Dgraphic"],
  ["illust", "Illust"],
  ["web", "Web"],
  ["3dcg", "3DCG"],
  ["movie", "Movie"],
];
const statuses = ["レビュー待ち", "採用候補", "整理済み"];

function createId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return `asset-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const starterAssets = [
  {
    id: createId(),
    title: "バナー構成ラフ",
    collection: "2dgraphic",
    status: "レビュー待ち",
    kind: "2Dgraphic",
    source: "Layout sketch",
    tags: ["banner", "layout", "type"],
    note: "文字量と視線誘導を比較するためのグラフィック資料。",
    color: "#1f7a7a",
    image: "",
    url: "",
    createdAt: "2026-05-18",
  },
  {
    id: createId(),
    title: "キャラクターイラスト案",
    collection: "illust",
    status: "採用候補",
    kind: "Illust",
    source: "Illustration board",
    tags: ["character", "style", "color"],
    note: "線の太さ、表情、配色の方向性を見比べるための資料。",
    color: "#c9614a",
    image: "",
    url: "",
    createdAt: "2026-05-20",
  },
  {
    id: createId(),
    title: "Webトップページ参考",
    collection: "web",
    status: "整理済み",
    kind: "Web",
    source: "Site capture",
    tags: ["landing", "navigation", "responsive"],
    note: "ファーストビューとカード一覧の情報密度を確認するための参考。",
    color: "#b58b2b",
    image: "",
    url: "",
    createdAt: "2026-05-22",
  },
  {
    id: createId(),
    title: "プロダクトレンダー",
    collection: "3dcg",
    status: "レビュー待ち",
    kind: "3DCG",
    source: "Render preview",
    tags: ["render", "lighting", "material"],
    note: "質感、光源、影の落ち方を比較するための3DCG資料。",
    color: "#5aa6d6",
    image: "",
    url: "",
    createdAt: "2026-05-23",
  },
  {
    id: createId(),
    title: "モーション演出メモ",
    collection: "movie",
    status: "採用候補",
    kind: "Movie",
    source: "Storyboard",
    tags: ["motion", "cut", "transition"],
    note: "切り替わりのテンポと尺感を確認するための動画資料。",
    color: "#6f8fc7",
    image: "",
    url: "",
    createdAt: "2026-05-23",
  },
];

const state = {
  assets: loadAssets(),
  filter: "all",
  tagFilter: "",
  query: "",
  selectedId: null,
  view: "grid",
};

const grid = document.querySelector("#assetGrid");
const template = document.querySelector("#assetTemplate");
const detailPanel = document.querySelector("#detailPanel");
const detailContent = document.querySelector("#detailContent");
const searchInput = document.querySelector("#searchInput");
const dropZone = document.querySelector("#dropZone");
const fileInput = document.querySelector("#fileInput");
const tagFilterList = document.querySelector("#tagFilterList");
const clearTagFilter = document.querySelector("#clearTagFilter");
const themeToggle = document.querySelector("#themeToggle");
const themeLabel = document.querySelector("#themeLabel");
const themeIcon = document.querySelector("#themeIcon");

function getInitialTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme) return savedTheme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.dataset.theme = theme;
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.title = isDark ? "ライトモードに切り替え" : "ダークモードに切り替え";
  themeLabel.textContent = isDark ? "Light" : "Dark";
  themeIcon.setAttribute("d", isDark ? sunIcon : moonIcon);
}

function toggleTheme() {
  const nextTheme = document.body.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_KEY, nextTheme);
  applyTheme(nextTheme);
}

function loadAssets() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return starterAssets;

  try {
    return JSON.parse(stored).map(normalizeAsset);
  } catch {
    return starterAssets;
  }
}

function normalizeAsset(asset) {
  const nextCollection = legacyCollections[asset.collection] || asset.collection;
  return {
    ...asset,
    collection: nextCollection,
    kind: getCollectionLabel(nextCollection) || asset.kind,
    url: asset.url || "",
  };
}

function getCollectionLabel(collection) {
  return collections.find(([value]) => value === collection)?.[1] || "";
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.assets));
}

function getFilteredAssets() {
  const query = state.query.trim().toLowerCase();
  return state.assets.filter((asset) => {
    const matchesFilter = state.filter === "all" || asset.collection === state.filter;
    const matchesTag = !state.tagFilter || asset.tags.includes(state.tagFilter);
    const haystack = [asset.title, asset.note, asset.kind, asset.source, asset.url, ...asset.tags]
      .join(" ")
      .toLowerCase();
    return matchesFilter && matchesTag && (!query || haystack.includes(query));
  });
}

function render() {
  if (state.tagFilter && !state.assets.some((asset) => asset.tags.includes(state.tagFilter))) {
    state.tagFilter = "";
  }
  const assets = getFilteredAssets();
  grid.classList.toggle("list-view", state.view === "list");
  grid.innerHTML = "";

  assets.forEach((asset) => {
    const node = template.content.firstElementChild.cloneNode(true);
    node.dataset.id = asset.id;
    node.querySelector("h2").textContent = asset.title;
    node.querySelector(".asset-note").textContent = asset.note;

    const preview = node.querySelector(".asset-preview");
    preview.appendChild(createPreview(asset));

    const status = node.querySelector(".status");
    status.textContent = asset.status;
    status.classList.toggle("review", asset.status === "レビュー待ち");

    const tagRow = node.querySelector(".tag-row");
    asset.tags.forEach((tag) => {
      const tagElement = document.createElement("span");
      tagElement.className = "tag";
      tagElement.textContent = tag;
      tagRow.appendChild(tagElement);
    });

    node.addEventListener("click", () => selectAsset(asset.id));
    node.addEventListener("keydown", (event) => {
      if (event.key === "Enter") selectAsset(asset.id);
    });
    grid.appendChild(node);
  });

  updateStats(assets);
  renderTagFilters();
  if (!state.selectedId && assets[0]) {
    state.selectedId = assets[0].id;
  }
  renderDetail();
}

function getTagCounts() {
  return state.assets.reduce((counts, asset) => {
    asset.tags.forEach((tag) => {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    });
    return counts;
  }, new Map());
}

function renderTagFilters() {
  const tagCounts = [...getTagCounts()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  if (state.tagFilter && !tagCounts.some(([tag]) => tag === state.tagFilter)) {
    state.tagFilter = "";
  }
  tagFilterList.innerHTML = "";
  clearTagFilter.hidden = !state.tagFilter;

  if (!tagCounts.length) {
    const empty = document.createElement("p");
    empty.className = "tag-empty";
    empty.textContent = "タグはまだありません。";
    tagFilterList.appendChild(empty);
    return;
  }

  tagCounts.forEach(([tag, count]) => {
    const button = document.createElement("button");
    button.className = "tag-filter-button";
    button.classList.toggle("active", state.tagFilter === tag);
    button.type = "button";
    button.dataset.tag = tag;
    const label = document.createElement("span");
    const total = document.createElement("strong");
    label.textContent = tag;
    total.textContent = count;
    button.append(label, total);
    button.addEventListener("click", () => {
      state.tagFilter = state.tagFilter === tag ? "" : tag;
      state.selectedId = null;
      render();
    });
    tagFilterList.appendChild(button);
  });
}

function createPreview(asset) {
  if (asset.image) {
    const image = document.createElement("img");
    image.src = asset.image;
    image.alt = asset.title;
    return image;
  }

  const fallback = document.createElement("div");
  fallback.className = "preview-fallback";
  fallback.style.background = `linear-gradient(135deg, ${asset.color}, #17201b)`;
  fallback.textContent = asset.kind.slice(0, 1).toUpperCase();
  return fallback;
}

function renderDetail() {
  const asset = state.assets.find((item) => item.id === state.selectedId) || getFilteredAssets()[0];
  if (!asset) {
    detailContent.innerHTML = "<p>表示できる資料がありません。</p>";
    return;
  }

  state.selectedId = asset.id;
  detailContent.innerHTML = "";

  const visual = document.createElement("div");
  visual.className = "detail-visual";
  visual.appendChild(createPreview(asset));

  const form = document.createElement("form");
  form.className = "detail-form";
  form.addEventListener("submit", (event) => event.preventDefault());

  const thumbnailField = createThumbnailField(asset);

  const titleField = createTextField("タイトル", asset.title);
  titleField.input.addEventListener("change", () => updateAsset(asset.id, { title: titleField.input.value }));

  const noteField = createTextAreaField("メモ", asset.note);
  noteField.input.addEventListener("change", () => updateAsset(asset.id, { note: noteField.input.value }));

  const collectionField = createSelectField("分類", asset.collection, collections);
  collectionField.input.addEventListener("change", () => {
    const collection = collectionField.input.value;
    updateAsset(
      asset.id,
      {
        collection,
        kind: getCollectionLabel(collection),
      },
      true,
    );
  });

  const statusField = createSelectField(
    "状態",
    asset.status,
    statuses.map((status) => [status, status]),
  );
  statusField.input.addEventListener("change", () => updateAsset(asset.id, { status: statusField.input.value }, true));

  const sourceField = createTextField("入手元", asset.source);
  sourceField.input.addEventListener("change", () => updateAsset(asset.id, { source: sourceField.input.value }));

  const urlField = createUrlField(asset);

  const dateField = createTextField("追加日", asset.createdAt, "date");
  dateField.input.addEventListener("change", () => updateAsset(asset.id, { createdAt: dateField.input.value }));

  const tagsField = createTextField("タグ", asset.tags.join(", "));
  tagsField.input.addEventListener("change", () => {
    updateAsset(
      asset.id,
      {
        tags: tagsField.input.value
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      },
      true,
    );
  });

  form.append(
    thumbnailField,
    titleField.field,
    noteField.field,
    collectionField.field,
    statusField.field,
    sourceField.field,
    urlField,
    dateField.field,
    tagsField.field,
  );

  detailContent.append(visual, form);
}

function createUrlField(asset) {
  const field = document.createElement("div");
  field.className = "detail-field url-field";

  const label = document.createElement("span");
  label.textContent = "URL";

  const input = document.createElement("input");
  input.type = "url";
  input.placeholder = "https://example.com";
  input.value = asset.url || "";

  const link = document.createElement("a");
  link.className = "url-open-link";
  link.target = "_blank";
  link.rel = "noreferrer";
  link.textContent = "リンクを開く";

  function syncLink() {
    const safeUrl = getSafeUrl(input.value);
    link.hidden = !safeUrl;
    if (safeUrl) link.href = safeUrl;
  }

  input.addEventListener("change", () => {
    updateAsset(asset.id, { url: input.value.trim() });
    syncLink();
  });

  syncLink();
  field.append(label, input, link);
  return field;
}

function getSafeUrl(value) {
  const url = value.trim();
  if (!url) return "";

  try {
    const parsedUrl = new URL(url);
    return ["http:", "https:"].includes(parsedUrl.protocol) ? parsedUrl.href : "";
  } catch {
    return "";
  }
}

function createThumbnailField(asset) {
  const field = document.createElement("div");
  field.className = "detail-field thumbnail-field";

  const label = document.createElement("span");
  label.textContent = "サムネイル画像";

  const actions = document.createElement("div");
  actions.className = "thumbnail-actions";

  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.id = `thumbnail-${asset.id}`;

  const chooseLabel = document.createElement("label");
  chooseLabel.className = "thumbnail-button";
  chooseLabel.htmlFor = input.id;
  chooseLabel.textContent = "画像を選択";

  const removeButton = document.createElement("button");
  removeButton.className = "thumbnail-button secondary";
  removeButton.type = "button";
  removeButton.textContent = "削除";
  removeButton.disabled = !asset.image;

  input.addEventListener("change", (event) => {
    const [file] = event.target.files;
    if (!file) return;

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      updateAsset(asset.id, { image: reader.result }, true);
    });
    reader.readAsDataURL(file);
  });

  removeButton.addEventListener("click", () => {
    updateAsset(asset.id, { image: "" }, true);
  });

  actions.append(input, chooseLabel, removeButton);
  field.append(label, actions);
  return field;
}

function createTextField(label, value, type = "text") {
  const field = document.createElement("label");
  field.className = "detail-field";
  const span = document.createElement("span");
  const input = document.createElement("input");
  span.textContent = label;
  input.type = type;
  input.value = value || "";
  field.append(span, input);
  return { field, input };
}

function createTextAreaField(label, value) {
  const field = document.createElement("label");
  field.className = "detail-field detail-field-wide";
  const span = document.createElement("span");
  const input = document.createElement("textarea");
  span.textContent = label;
  input.rows = 4;
  input.value = value || "";
  field.append(span, input);
  return { field, input };
}

function createSelectField(label, value, options) {
  const field = document.createElement("label");
  field.className = "detail-field";
  const span = document.createElement("span");
  const input = document.createElement("select");
  span.textContent = label;
  options.forEach(([optionValue, optionLabel]) => {
    const option = document.createElement("option");
    option.value = optionValue;
    option.textContent = optionLabel;
    input.appendChild(option);
  });
  input.value = value;
  field.append(span, input);
  return { field, input };
}

function updateAsset(id, changes, shouldRender = false) {
  const asset = state.assets.find((item) => item.id === id);
  if (!asset) return;
  Object.assign(asset, changes);
  persist();

  if (shouldRender) {
    render();
  } else {
    updateVisibleCard(asset);
  }
}

function updateVisibleCard(asset) {
  const card = grid.querySelector(`[data-id="${asset.id}"]`);
  if (!card) return;
  card.querySelector("h2").textContent = asset.title;
  card.querySelector(".asset-note").textContent = asset.note;
  const preview = card.querySelector(".asset-preview");
  preview.innerHTML = "";
  preview.appendChild(createPreview(asset));
}

function updateStats(visibleAssets) {
  const countByCollection = (collection) =>
    state.assets.filter((asset) => asset.collection === collection).length;
  const tags = new Set(state.assets.flatMap((asset) => asset.tags));

  document.querySelector("#allCount").textContent = state.assets.length;
  document.querySelector("#graphicCount").textContent = countByCollection("2dgraphic");
  document.querySelector("#illustCount").textContent = countByCollection("illust");
  document.querySelector("#webCount").textContent = countByCollection("web");
  document.querySelector("#cgCount").textContent = countByCollection("3dcg");
  document.querySelector("#movieCount").textContent = countByCollection("movie");
  document.querySelector("#visibleCount").textContent = visibleAssets.length;
  document.querySelector("#tagCount").textContent = tags.size;
  document.querySelector("#reviewCount").textContent = state.assets.filter(
    (asset) => asset.status === "レビュー待ち",
  ).length;
}

function selectAsset(id) {
  state.selectedId = id;
  detailPanel.classList.add("open");
  renderDetail();
}

function addFiles(files) {
  [...files].forEach((file) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      const isImage = file.type.startsWith("image/");
      const asset = {
        id: createId(),
        title: file.name.replace(/\.[^.]+$/, ""),
        collection: "2dgraphic",
        status: "レビュー待ち",
        kind: "2Dgraphic",
        source: file.name,
        tags: [isImage ? "image" : "pdf", "imported"],
        note: "追加した資料です。必要に応じてタグやメモを編集する想定です。",
        color: "#6d8b74",
        image: isImage ? reader.result : "",
        url: "",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      state.assets.unshift(asset);
      state.selectedId = asset.id;
      persist();
      render();
    });
    reader.readAsDataURL(file);
  });
}

document.querySelectorAll(".collection-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".collection-button.active").classList.remove("active");
    button.classList.add("active");
    state.filter = button.dataset.filter;
    state.selectedId = null;
    render();
  });
});

clearTagFilter.addEventListener("click", () => {
  state.tagFilter = "";
  state.selectedId = null;
  render();
});

document.querySelectorAll(".view-toggle button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".view-toggle button.active").classList.remove("active");
    button.classList.add("active");
    state.view = button.dataset.view;
    render();
  });
});

searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  state.selectedId = null;
  render();
});

fileInput.addEventListener("change", (event) => addFiles(event.target.files));

["dragenter", "dragover"].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.add("dragging");
  });
});

["dragleave", "drop"].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.remove("dragging");
  });
});

dropZone.addEventListener("drop", (event) => addFiles(event.dataTransfer.files));

document.querySelector("#closeDetail").addEventListener("click", () => {
  detailPanel.classList.remove("open");
});

document.querySelector("#exportButton").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state.assets, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "design-library.json";
  link.click();
  URL.revokeObjectURL(url);
});

themeToggle.addEventListener("click", toggleTheme);
applyTheme(getInitialTheme());
render();
