const state = {
    design: window.__STARTER_DESIGN__,
    selectedId: null,
    drag: null,
};

const canvas = document.querySelector('#canvas');
const statusBox = document.querySelector('#status');
const layers = document.querySelector('#layers');
const propertyForm = document.querySelector('#propertyForm');
const emptyState = document.querySelector('#emptyState');
const textControls = document.querySelector('#textControls');
const shapeControls = document.querySelector('#shapeControls');
const imageInput = document.querySelector('#imageInput');

const fields = {
    name: document.querySelector('#designName'),
    canvasWidth: document.querySelector('#canvasWidth'),
    canvasHeight: document.querySelector('#canvasHeight'),
    canvasBg: document.querySelector('#canvasBg'),
    x: document.querySelector('#propX'),
    y: document.querySelector('#propY'),
    width: document.querySelector('#propWidth'),
    height: document.querySelector('#propHeight'),
    rotation: document.querySelector('#propRotation'),
    text: document.querySelector('#propText'),
    fontSize: document.querySelector('#propFontSize'),
    color: document.querySelector('#propColor'),
    fill: document.querySelector('#propFill'),
    borderColor: document.querySelector('#propBorderColor'),
    borderWidth: document.querySelector('#propBorderWidth'),
    opacity: document.querySelector('#propOpacity'),
};

const templates = {
    social: {
        name: 'Posting Sosial',
        canvas: { width: 1080, height: 1080, background: '#eff6ff' },
        elements: [
            textElement('headline', 'Ide besar dimulai dari satu desain', 120, 150, 840, 180, 68, '#0f172a', 'center'),
            shapeElement('badge', 'rounded', 330, 440, 420, 150, '#2563eb', '#1d4ed8', 0),
            textElement('cta', 'Mulai Sekarang', 390, 492, 300, 58, 38, '#ffffff', 'center'),
            shapeElement('orb-a', 'circle', 90, 760, 180, 180, '#22d3ee', '#06b6d4', 0),
            shapeElement('orb-b', 'circle', 820, 710, 230, 230, '#a78bfa', '#7c3aed', 0),
        ],
    },
    promo: {
        name: 'Promo Produk',
        canvas: { width: 1200, height: 800, background: '#111827' },
        elements: [
            shapeElement('hero-card', 'rounded', 640, 130, 430, 540, '#ffffff', '#e5e7eb', 0),
            textElement('promo-title', 'SALE 50%', 90, 150, 470, 120, 86, '#facc15', 'left'),
            textElement('promo-copy', 'Buat materi promosi, poster, dan konten media sosial langsung dari browser.', 95, 300, 460, 170, 38, '#ffffff', 'left'),
            shapeElement('promo-button', 'rounded', 95, 540, 280, 90, '#f43f5e', '#be123c', 0),
            textElement('promo-cta', 'Belanja', 145, 565, 180, 45, 36, '#ffffff', 'center'),
        ],
    },
};

document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    render();
    setStatus('Pilih elemen, geser di kanvas, atau gunakan toolbar untuk menambah desain.');
});

function bindEvents() {
    document.querySelector('[data-action="add-text"]').addEventListener('click', () => addElement(textElement(uniqueId('text'), 'Teks Baru', 120, 120, 360, 90, 52, '#111827', 'left')));
    document.querySelector('[data-action="add-rect"]').addEventListener('click', () => addElement(shapeElement(uniqueId('rect'), 'rounded', 160, 160, 260, 180, '#38bdf8', '#0284c7', 0)));
    document.querySelector('[data-action="add-circle"]').addEventListener('click', () => addElement(shapeElement(uniqueId('circle'), 'circle', 180, 180, 220, 220, '#f97316', '#ea580c', 0)));
    document.querySelector('[data-action="add-image"]').addEventListener('click', () => imageInput.click());
    document.querySelector('[data-action="save"]').addEventListener('click', saveDesign);
    document.querySelector('[data-action="load"]').addEventListener('click', loadDesign);
    document.querySelector('[data-action="export"]').addEventListener('click', exportPng);
    document.querySelector('[data-action="delete"]').addEventListener('click', deleteDesign);
    document.querySelector('[data-action="bring-forward"]').addEventListener('click', () => reorderSelected(1));
    document.querySelector('[data-action="send-backward"]').addEventListener('click', () => reorderSelected(-1));

    document.querySelectorAll('[data-template]').forEach((button) => {
        button.addEventListener('click', () => {
            state.design = structuredClone(templates[button.dataset.template]);
            state.selectedId = null;
            render();
            setStatus(`Template "${state.design.name}" diterapkan.`);
        });
    });

    imageInput.addEventListener('change', handleImageUpload);
    canvas.addEventListener('pointerdown', (event) => {
        if (event.target === canvas) {
            state.selectedId = null;
            renderProperties();
            renderLayers();
        }
    });

    fields.name.addEventListener('input', () => {
        state.design.name = fields.name.value.trim() || 'Desain Baru';
    });

    fields.canvasWidth.addEventListener('input', () => updateCanvas('width', Number(fields.canvasWidth.value)));
    fields.canvasHeight.addEventListener('input', () => updateCanvas('height', Number(fields.canvasHeight.value)));
    fields.canvasBg.addEventListener('input', () => updateCanvas('background', fields.canvasBg.value));

    [
        ['x', 'x'], ['y', 'y'], ['width', 'width'], ['height', 'height'], ['rotation', 'rotation'],
        ['text', 'text'], ['fontSize', 'fontSize'], ['color', 'color'], ['fill', 'fill'],
        ['borderColor', 'borderColor'], ['borderWidth', 'borderWidth'], ['opacity', 'opacity'],
    ].forEach(([field, property]) => {
        fields[field].addEventListener('input', () => updateSelected(property, readFieldValue(field)));
    });
}

function render() {
    fields.name.value = state.design.name;
    fields.canvasWidth.value = state.design.canvas.width;
    fields.canvasHeight.value = state.design.canvas.height;
    fields.canvasBg.value = state.design.canvas.background;

    canvas.style.width = `${state.design.canvas.width}px`;
    canvas.style.height = `${state.design.canvas.height}px`;
    canvas.style.background = state.design.canvas.background;
    canvas.innerHTML = '';

    state.design.elements.forEach((element) => {
        canvas.appendChild(createElementNode(element));
    });

    renderLayers();
    renderProperties();
}

function createElementNode(element) {
    const node = document.createElement('div');
    node.className = 'design-element';
    node.dataset.id = element.id;
    node.dataset.type = element.type;
    node.dataset.shape = element.shape || '';
    node.style.left = `${element.x}px`;
    node.style.top = `${element.y}px`;
    node.style.width = `${element.width}px`;
    node.style.height = `${element.height}px`;
    node.style.opacity = element.opacity ?? 1;
    node.style.transform = `rotate(${element.rotation || 0}deg)`;
    node.style.zIndex = String(state.design.elements.indexOf(element) + 1);

    if (element.id === state.selectedId) {
        node.classList.add('selected');
    }

    if (element.type === 'text') {
        node.textContent = element.text;
        node.style.color = element.color;
        node.style.fontSize = `${element.fontSize}px`;
        node.style.fontFamily = element.fontFamily;
        node.style.fontWeight = element.fontWeight || '700';
        node.style.justifyContent = alignToJustify(element.textAlign);
        node.style.textAlign = element.textAlign || 'left';
    }

    if (element.type === 'shape') {
        node.style.background = element.fill;
        node.style.border = `${element.borderWidth || 0}px solid ${element.borderColor || 'transparent'}`;
    }

    if (element.type === 'image') {
        const image = document.createElement('img');
        image.src = element.src;
        image.alt = element.alt || 'Gambar desain';
        node.appendChild(image);
    }

    const handle = document.createElement('span');
    handle.className = 'resize-handle';
    handle.addEventListener('pointerdown', (event) => startResize(event, element));
    node.appendChild(handle);

    node.addEventListener('pointerdown', (event) => startDrag(event, element));
    return node;
}

function renderLayers() {
    layers.innerHTML = '';
    [...state.design.elements].reverse().forEach((element) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `layer-item ${element.id === state.selectedId ? 'is-active' : ''}`;
        button.innerHTML = `<strong>${escapeHtml(layerName(element))}</strong><span>${escapeHtml(element.type)}</span>`;
        button.addEventListener('click', () => {
            state.selectedId = element.id;
            render();
        });
        layers.appendChild(button);
    });
}

function renderProperties() {
    const element = selectedElement();
    propertyForm.classList.toggle('hidden', !element);
    emptyState.classList.toggle('hidden', Boolean(element));

    if (!element) {
        return;
    }

    fields.x.value = Math.round(element.x);
    fields.y.value = Math.round(element.y);
    fields.width.value = Math.round(element.width);
    fields.height.value = Math.round(element.height);
    fields.rotation.value = Math.round(element.rotation || 0);
    fields.opacity.value = element.opacity ?? 1;

    textControls.classList.toggle('hidden', element.type !== 'text');
    shapeControls.classList.toggle('hidden', element.type !== 'shape');

    if (element.type === 'text') {
        fields.text.value = element.text;
        fields.fontSize.value = element.fontSize;
        fields.color.value = element.color;
    }

    if (element.type === 'shape') {
        fields.fill.value = element.fill;
        fields.borderColor.value = element.borderColor;
        fields.borderWidth.value = element.borderWidth || 0;
    }
}

function startDrag(event, element) {
    if (event.target.classList.contains('resize-handle')) {
        return;
    }

    event.preventDefault();
    state.selectedId = element.id;
    const rect = canvas.getBoundingClientRect();
    state.drag = {
        mode: 'move',
        id: element.id,
        startX: event.clientX,
        startY: event.clientY,
        originX: element.x,
        originY: element.y,
        scaleX: rect.width / state.design.canvas.width,
        scaleY: rect.height / state.design.canvas.height,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopPointerAction, { once: true });
    render();
}

function startResize(event, element) {
    event.stopPropagation();
    event.preventDefault();
    state.selectedId = element.id;
    const rect = canvas.getBoundingClientRect();
    state.drag = {
        mode: 'resize',
        id: element.id,
        startX: event.clientX,
        startY: event.clientY,
        originWidth: element.width,
        originHeight: element.height,
        scaleX: rect.width / state.design.canvas.width,
        scaleY: rect.height / state.design.canvas.height,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopPointerAction, { once: true });
}

function onPointerMove(event) {
    if (!state.drag) {
        return;
    }

    const element = state.design.elements.find((item) => item.id === state.drag.id);
    if (!element) {
        return;
    }

    const deltaX = (event.clientX - state.drag.startX) / state.drag.scaleX;
    const deltaY = (event.clientY - state.drag.startY) / state.drag.scaleY;

    if (state.drag.mode === 'move') {
        element.x = Math.round(state.drag.originX + deltaX);
        element.y = Math.round(state.drag.originY + deltaY);
    } else {
        element.width = Math.max(20, Math.round(state.drag.originWidth + deltaX));
        element.height = Math.max(20, Math.round(state.drag.originHeight + deltaY));
    }

    render();
}

function stopPointerAction() {
    state.drag = null;
    window.removeEventListener('pointermove', onPointerMove);
}

function addElement(element) {
    state.design.elements.push(element);
    state.selectedId = element.id;
    render();
    setStatus(`${layerName(element)} ditambahkan.`);
}

function updateCanvas(property, value) {
    if (property === 'width' || property === 'height') {
        value = Math.min(2400, Math.max(320, Number(value) || 1080));
    }
    state.design.canvas[property] = value;
    render();
}

function updateSelected(property, value) {
    const element = selectedElement();
    if (!element) {
        return;
    }

    element[property] = value;
    render();
}

function readFieldValue(field) {
    if (['text', 'color', 'fill', 'borderColor'].includes(field)) {
        return fields[field].value;
    }
    return Number(fields[field].value);
}

function reorderSelected(direction) {
    const index = state.design.elements.findIndex((item) => item.id === state.selectedId);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= state.design.elements.length) {
        return;
    }

    const [element] = state.design.elements.splice(index, 1);
    state.design.elements.splice(nextIndex, 0, element);
    render();
}

async function handleImageUpload(event) {
    const [file] = event.target.files;
    if (!file) {
        return;
    }

    const src = await readFileAsDataUrl(file);
    addElement({
        id: uniqueId('image'),
        type: 'image',
        x: 180,
        y: 180,
        width: 360,
        height: 260,
        rotation: 0,
        opacity: 1,
        src,
        alt: file.name,
    });
    imageInput.value = '';
}

async function saveDesign() {
    try {
        const response = await fetch('/api/designs.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(state.design),
        });
        const payload = await response.json();
        if (!response.ok) {
            throw new Error(payload.error || 'Desain gagal disimpan.');
        }

        state.design = payload.design;
        render();
        setStatus(`Desain "${state.design.name}" tersimpan.`);
    } catch (error) {
        setStatus(error.message, true);
    }
}

async function loadDesign() {
    try {
        const response = await fetch('/api/designs.php');
        const payload = await response.json();
        const designs = payload.designs || [];
        if (designs.length === 0) {
            setStatus('Belum ada desain tersimpan.', true);
            return;
        }

        const list = designs.map((item, index) => `${index + 1}. ${item.name} (${item.id})`).join('\n');
        const choice = Number(prompt(`Pilih nomor desain untuk dimuat:\n${list}`, '1'));
        const selected = designs[choice - 1];
        if (!selected) {
            return;
        }

        const designResponse = await fetch(`/api/designs.php?id=${encodeURIComponent(selected.id)}`);
        const designPayload = await designResponse.json();
        if (!designResponse.ok) {
            throw new Error(designPayload.error || 'Desain gagal dimuat.');
        }

        state.design = designPayload.design;
        state.selectedId = null;
        render();
        setStatus(`Desain "${state.design.name}" dimuat.`);
    } catch (error) {
        setStatus(error.message, true);
    }
}

async function deleteDesign() {
    if (!state.design.id) {
        setStatus('Desain ini belum tersimpan.', true);
        return;
    }

    if (!confirm(`Hapus desain "${state.design.name}"?`)) {
        return;
    }

    try {
        const response = await fetch(`/api/designs.php?id=${encodeURIComponent(state.design.id)}`, { method: 'DELETE' });
        const payload = await response.json();
        if (!response.ok) {
            throw new Error(payload.error || 'Desain gagal dihapus.');
        }

        state.design = structuredClone(window.__STARTER_DESIGN__);
        state.selectedId = null;
        render();
        setStatus('Desain dihapus dan kanvas dikembalikan ke contoh awal.');
    } catch (error) {
        setStatus(error.message, true);
    }
}

function exportPng() {
    const exportCanvas = document.createElement('canvas');
    const context = exportCanvas.getContext('2d');
    exportCanvas.width = state.design.canvas.width;
    exportCanvas.height = state.design.canvas.height;

    context.fillStyle = state.design.canvas.background;
    context.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

    const imagePromises = state.design.elements.map((element) => drawElement(context, element));
    Promise.all(imagePromises).then(() => {
        const link = document.createElement('a');
        link.download = `${slugify(state.design.name)}.png`;
        link.href = exportCanvas.toDataURL('image/png');
        link.click();
        setStatus('Desain diekspor sebagai PNG.');
    }).catch((error) => setStatus(error.message, true));
}

async function drawElement(context, element) {
    context.save();
    context.globalAlpha = element.opacity ?? 1;
    context.translate(element.x + element.width / 2, element.y + element.height / 2);
    context.rotate(((element.rotation || 0) * Math.PI) / 180);
    context.translate(-element.width / 2, -element.height / 2);

    if (element.type === 'shape') {
        context.fillStyle = element.fill;
        context.strokeStyle = element.borderColor || 'transparent';
        context.lineWidth = element.borderWidth || 0;
        drawShapePath(context, element);
        context.fill();
        if (element.borderWidth > 0) {
            context.stroke();
        }
    }

    if (element.type === 'text') {
        context.fillStyle = element.color;
        context.font = `${element.fontWeight || '700'} ${element.fontSize}px Inter, Arial, sans-serif`;
        context.textAlign = element.textAlign || 'left';
        context.textBaseline = 'middle';
        drawWrappedText(context, element);
    }

    if (element.type === 'image' && element.src) {
        const image = await loadImage(element.src);
        context.drawImage(image, 0, 0, element.width, element.height);
    }

    context.restore();
}

function drawShapePath(context, element) {
    const radius = element.shape === 'rounded' ? Math.min(34, element.width / 4, element.height / 4) : 0;
    context.beginPath();
    if (element.shape === 'circle') {
        context.ellipse(element.width / 2, element.height / 2, element.width / 2, element.height / 2, 0, 0, Math.PI * 2);
        return;
    }

    context.moveTo(radius, 0);
    context.lineTo(element.width - radius, 0);
    context.quadraticCurveTo(element.width, 0, element.width, radius);
    context.lineTo(element.width, element.height - radius);
    context.quadraticCurveTo(element.width, element.height, element.width - radius, element.height);
    context.lineTo(radius, element.height);
    context.quadraticCurveTo(0, element.height, 0, element.height - radius);
    context.lineTo(0, radius);
    context.quadraticCurveTo(0, 0, radius, 0);
}

function drawWrappedText(context, element) {
    const words = element.text.split(/\s+/);
    const lines = [];
    let line = '';

    words.forEach((word) => {
        const testLine = line ? `${line} ${word}` : word;
        if (context.measureText(testLine).width > element.width && line) {
            lines.push(line);
            line = word;
        } else {
            line = testLine;
        }
    });
    lines.push(line);

    const lineHeight = element.fontSize * 1.16;
    const startY = element.height / 2 - ((lines.length - 1) * lineHeight) / 2;
    const x = element.textAlign === 'center' ? element.width / 2 : element.textAlign === 'right' ? element.width : 0;
    lines.forEach((text, index) => context.fillText(text, x, startY + index * lineHeight));
}

function selectedElement() {
    return state.design.elements.find((element) => element.id === state.selectedId);
}

function textElement(id, text, x, y, width, height, fontSize, color, textAlign) {
    return {
        id,
        type: 'text',
        x,
        y,
        width,
        height,
        rotation: 0,
        text,
        fontSize,
        fontFamily: 'Inter, Arial, sans-serif',
        color,
        fontWeight: '800',
        textAlign,
        opacity: 1,
    };
}

function shapeElement(id, shape, x, y, width, height, fill, borderColor, borderWidth) {
    return {
        id,
        type: 'shape',
        shape,
        x,
        y,
        width,
        height,
        rotation: 0,
        fill,
        borderColor,
        borderWidth,
        opacity: 1,
    };
}

function layerName(element) {
    if (element.type === 'text') {
        return element.text.slice(0, 24) || 'Teks';
    }
    if (element.type === 'image') {
        return element.alt || 'Gambar';
    }
    return element.shape === 'circle' ? 'Lingkaran' : 'Bentuk';
}

function alignToJustify(alignment) {
    return { left: 'flex-start', center: 'center', right: 'flex-end' }[alignment] || 'flex-start';
}

function uniqueId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function setStatus(message, isError = false) {
    statusBox.textContent = message;
    statusBox.style.color = isError ? '#b91c1c' : '#64748b';
}

function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Gambar gagal dibaca.'));
        reader.readAsDataURL(file);
    });
}

function loadImage(src) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('Gambar gagal diekspor.'));
        image.src = src;
    });
}

function slugify(value) {
    return (value || 'desain').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'desain';
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
