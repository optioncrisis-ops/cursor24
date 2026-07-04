<?php
$sampleDesign = [
    'name' => 'Desain Baru',
    'canvas' => [
        'width' => 1080,
        'height' => 1080,
        'background' => '#f8fafc',
    ],
    'elements' => [
        [
            'id' => 'title',
            'type' => 'text',
            'x' => 160,
            'y' => 180,
            'width' => 760,
            'height' => 120,
            'rotation' => 0,
            'text' => 'Buat desain keren',
            'fontSize' => 72,
            'fontFamily' => 'Inter, Arial, sans-serif',
            'color' => '#111827',
            'fontWeight' => '800',
            'textAlign' => 'center',
        ],
        [
            'id' => 'subtitle',
            'type' => 'text',
            'x' => 260,
            'y' => 330,
            'width' => 560,
            'height' => 70,
            'rotation' => 0,
            'text' => 'Editor PHP sederhana seperti Canva',
            'fontSize' => 34,
            'fontFamily' => 'Inter, Arial, sans-serif',
            'color' => '#475569',
            'fontWeight' => '500',
            'textAlign' => 'center',
        ],
        [
            'id' => 'circle',
            'type' => 'shape',
            'shape' => 'circle',
            'x' => 170,
            'y' => 550,
            'width' => 190,
            'height' => 190,
            'rotation' => 0,
            'fill' => '#8b5cf6',
            'borderColor' => '#6d28d9',
            'borderWidth' => 0,
            'opacity' => 0.92,
        ],
        [
            'id' => 'card',
            'type' => 'shape',
            'shape' => 'rounded',
            'x' => 420,
            'y' => 520,
            'width' => 490,
            'height' => 240,
            'rotation' => 0,
            'fill' => '#ffffff',
            'borderColor' => '#e2e8f0',
            'borderWidth' => 4,
            'opacity' => 1,
        ],
    ],
];
?>
<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Studio Desain PHP</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/assets/app.css">
</head>
<body>
    <script>
        window.__STARTER_DESIGN__ = <?= json_encode($sampleDesign, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE); ?>;
    </script>

    <div class="app-shell">
        <aside class="sidebar">
            <div class="brand">
                <div class="brand__mark">S</div>
                <div>
                    <strong>Studio PHP</strong>
                    <span>Editor desain ringan</span>
                </div>
            </div>

            <section class="panel">
                <h2>Tambah Elemen</h2>
                <div class="tool-grid">
                    <button type="button" data-action="add-text">Teks</button>
                    <button type="button" data-action="add-rect">Persegi</button>
                    <button type="button" data-action="add-circle">Lingkaran</button>
                    <button type="button" data-action="add-image">Gambar</button>
                </div>
                <input class="hidden" id="imageInput" type="file" accept="image/*">
            </section>

            <section class="panel">
                <h2>Template Cepat</h2>
                <button class="full-button" type="button" data-template="social">Posting Sosial</button>
                <button class="full-button" type="button" data-template="promo">Promo Produk</button>
            </section>

            <section class="panel">
                <h2>Layer</h2>
                <div id="layers" class="layers"></div>
            </section>
        </aside>

        <main class="workspace">
            <header class="topbar">
                <div class="document-title">
                    <label for="designName">Nama desain</label>
                    <input id="designName" type="text" value="Desain Baru">
                </div>
                <div class="actions">
                    <button type="button" data-action="save">Simpan</button>
                    <button type="button" data-action="load">Muat</button>
                    <button type="button" data-action="export">Ekspor PNG</button>
                    <button class="danger" type="button" data-action="delete">Hapus</button>
                </div>
            </header>

            <div class="status" id="status" role="status" aria-live="polite">Siap membuat desain.</div>

            <section class="stage-wrap">
                <div class="stage-tools">
                    <label>
                        Lebar
                        <input id="canvasWidth" type="number" min="320" max="2400" step="10">
                    </label>
                    <label>
                        Tinggi
                        <input id="canvasHeight" type="number" min="320" max="2400" step="10">
                    </label>
                    <label>
                        Latar
                        <input id="canvasBg" type="color">
                    </label>
                </div>
                <div class="stage-scroll">
                    <div id="canvas" class="canvas" aria-label="Kanvas desain"></div>
                </div>
            </section>
        </main>

        <aside class="properties">
            <section class="panel">
                <h2>Properti</h2>
                <p id="emptyState" class="empty-state">Pilih elemen pada kanvas untuk mengubah properti.</p>
                <div id="propertyForm" class="property-form hidden">
                    <label>
                        Posisi X
                        <input id="propX" type="number" step="1">
                    </label>
                    <label>
                        Posisi Y
                        <input id="propY" type="number" step="1">
                    </label>
                    <label>
                        Lebar
                        <input id="propWidth" type="number" min="10" step="1">
                    </label>
                    <label>
                        Tinggi
                        <input id="propHeight" type="number" min="10" step="1">
                    </label>
                    <label>
                        Rotasi
                        <input id="propRotation" type="range" min="-180" max="180" step="1">
                    </label>
                    <div id="textControls" class="field-group hidden">
                        <label>
                            Teks
                            <textarea id="propText" rows="4"></textarea>
                        </label>
                        <label>
                            Ukuran Font
                            <input id="propFontSize" type="number" min="8" max="220" step="1">
                        </label>
                        <label>
                            Warna Teks
                            <input id="propColor" type="color">
                        </label>
                    </div>
                    <div id="shapeControls" class="field-group hidden">
                        <label>
                            Warna Isi
                            <input id="propFill" type="color">
                        </label>
                        <label>
                            Warna Garis
                            <input id="propBorderColor" type="color">
                        </label>
                        <label>
                            Ketebalan Garis
                            <input id="propBorderWidth" type="number" min="0" max="40" step="1">
                        </label>
                    </div>
                    <label>
                        Opasitas
                        <input id="propOpacity" type="range" min="0.1" max="1" step="0.05">
                    </label>
                    <div class="property-actions">
                        <button type="button" data-action="bring-forward">Ke Depan</button>
                        <button type="button" data-action="send-backward">Ke Belakang</button>
                    </div>
                </div>
            </section>
        </aside>
    </div>

    <script src="/assets/app.js"></script>
</body>
</html>
