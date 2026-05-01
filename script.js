/* ============================================
   LinkedIn Image Post Generator — Script
   Multi-color headline support
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // --- Theme default text colors ---
    const themeDefaults = {
        cream:    '#2C1810',
        slate:    '#F1F5F9',
        ocean:    '#E8F0FE',
        forest:   '#E8F5E8',
        rose:     '#FDE8EF',
        white:    '#1A1A1A',
        midnight: '#FAFAFA',
    };

    let customFontColor = false; // tracks if user picked a custom default color

    // --- Headline Lines Data ---
    // Each line: { text: string, color: string|null }
    // color = null means "use default font color"
    let headlineLines = [
        { text: "You finished the job.", color: null },
        { text: "Now you're spending 20 minutes writing an invoice.", color: null },
        { text: "That part shouldn't take this long.", color: '#C0392B' },
    ];

    // --- DOM References ---
    const inputs = {
        brandName:    document.getElementById('brandName'),
        brandInitials: document.getElementById('brandInitials'),
        sourceUrl:    document.getElementById('sourceUrl'),
        sourceType:   document.getElementById('sourceType'),
        footerUrl:    document.getElementById('footerUrl'),
    };

    const card = {
        el:        document.getElementById('postCard'),
        inner:     document.querySelector('.card-inner'),
        initials:  document.getElementById('cardInitials'),
        brand:     document.getElementById('cardBrand'),
        source:    document.getElementById('cardSource'),
        type:      document.getElementById('cardType'),
        headline:  document.getElementById('cardHeadline'),
        url:       document.getElementById('cardUrl'),
        sourceTag: document.getElementById('cardSourceTag'),
        logo:      document.getElementById('cardLogo'),
    };

    const downloadBtn       = document.getElementById('downloadBtn');
    const swatches          = document.querySelectorAll('.swatch');
    const scaler            = document.querySelector('.preview-scaler');
    const posButtons        = document.querySelectorAll('.pos-btn');
    const fontColorInput    = document.getElementById('fontColor');
    const fontColorHex      = document.getElementById('fontColorHex');
    const resetFontColor    = document.getElementById('resetFontColor');
    const headlineLinesEl   = document.getElementById('headlineLines');
    const addLineBtn        = document.getElementById('addLineBtn');
    const enableSourceCB    = document.getElementById('enableSource');
    const sourceFieldsEl    = document.getElementById('sourceFields');

    // --- Helpers ---
    function getDefaultColor() {
        if (customFontColor) {
            return fontColorInput.value;
        }
        const theme = getCurrentTheme();
        return themeDefaults[theme];
    }

    // --- 1. Headline Lines Editor ---
    function renderLineEditors() {
        headlineLinesEl.innerHTML = '';

        headlineLines.forEach((line, index) => {
            const row = document.createElement('div');
            row.className = 'headline-line-row';
            row.setAttribute('data-index', index);

            // Drag handle
            const dragHandle = document.createElement('span');
            dragHandle.className = 'line-drag-handle';
            dragHandle.title = 'Drag to reorder';
            dragHandle.innerHTML = '⠿';
            dragHandle.draggable = true;
            row.appendChild(dragHandle);

            // Text input
            const textInput = document.createElement('input');
            textInput.type = 'text';
            textInput.className = 'line-text-input';
            textInput.value = line.text;
            textInput.placeholder = `Line ${index + 1}...`;
            textInput.addEventListener('input', (e) => {
                headlineLines[index].text = e.target.value;
                updateCardHeadline();
            });
            row.appendChild(textInput);

            // Color picker (small)
            const colorPicker = document.createElement('input');
            colorPicker.type = 'color';
            colorPicker.className = 'line-color-picker';
            colorPicker.value = line.color || getDefaultColor();
            colorPicker.title = line.color ? `Custom: ${line.color}` : 'Using default color';
            colorPicker.addEventListener('input', (e) => {
                headlineLines[index].color = e.target.value;
                colorPicker.title = `Custom: ${e.target.value}`;
                toggleBtn.classList.add('has-custom-color');
                updateCardHeadline();
            });
            row.appendChild(colorPicker);

            // Toggle custom color button (indicator dot)
            const toggleBtn = document.createElement('button');
            toggleBtn.type = 'button';
            toggleBtn.className = 'line-color-toggle' + (line.color ? ' has-custom-color' : '');
            toggleBtn.title = line.color ? 'Click to reset to default' : 'Using default color';
            toggleBtn.innerHTML = line.color ? '✦' : '○';
            toggleBtn.addEventListener('click', () => {
                if (headlineLines[index].color) {
                    // Reset to default
                    headlineLines[index].color = null;
                    colorPicker.value = getDefaultColor();
                    colorPicker.title = 'Using default color';
                    toggleBtn.classList.remove('has-custom-color');
                    toggleBtn.innerHTML = '○';
                    toggleBtn.title = 'Using default color';
                } else {
                    // Set to current picker value as custom
                    headlineLines[index].color = colorPicker.value;
                    toggleBtn.classList.add('has-custom-color');
                    toggleBtn.innerHTML = '✦';
                    toggleBtn.title = `Custom: ${colorPicker.value}`;
                }
                updateCardHeadline();
            });
            row.appendChild(toggleBtn);

            // Remove button
            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.className = 'line-remove-btn';
            removeBtn.title = 'Remove line';
            removeBtn.innerHTML = '×';
            removeBtn.addEventListener('click', () => {
                if (headlineLines.length > 1) {
                    headlineLines.splice(index, 1);
                    renderLineEditors();
                    updateCardHeadline();
                }
            });
            row.appendChild(removeBtn);

            // --- Drag & Drop ---
            dragHandle.addEventListener('dragstart', (e) => {
                row.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', index.toString());
            });

            row.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                row.classList.add('drag-over');
            });

            row.addEventListener('dragleave', () => {
                row.classList.remove('drag-over');
            });

            row.addEventListener('drop', (e) => {
                e.preventDefault();
                row.classList.remove('drag-over');
                const fromIndex = parseInt(e.dataTransfer.getData('text/plain'));
                const toIndex = index;
                if (fromIndex !== toIndex) {
                    const [moved] = headlineLines.splice(fromIndex, 1);
                    headlineLines.splice(toIndex, 0, moved);
                    renderLineEditors();
                    updateCardHeadline();
                }
            });

            row.addEventListener('dragend', () => {
                row.classList.remove('dragging');
                document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
            });

            headlineLinesEl.appendChild(row);
        });
    }

    // Add new line
    addLineBtn.addEventListener('click', () => {
        headlineLines.push({ text: '', color: null });
        renderLineEditors();
        // Focus the new input
        const newInputs = headlineLinesEl.querySelectorAll('.line-text-input');
        if (newInputs.length > 0) {
            newInputs[newInputs.length - 1].focus();
        }
    });

    // --- 2. Update Card Headline ---
    function updateCardHeadline() {
        card.headline.innerHTML = '';

        headlineLines.forEach((line, i) => {
            if (!line.text && headlineLines.length > 1) {
                // Skip empty lines (but render a <br> for spacing)
                const br = document.createElement('br');
                card.headline.appendChild(br);
                return;
            }

            const span = document.createElement('span');
            span.className = 'card-headline-line';
            span.textContent = line.text || '';
            span.style.color = line.color || getDefaultColor();
            span.style.display = 'block';
            card.headline.appendChild(span);
        });

        autoSizeHeadline();
    }

    // --- 3. Live Preview (non-headline fields) ---
    function updatePreview() {
        card.initials.textContent = inputs.brandInitials.value || 'AB';
        card.brand.textContent    = inputs.brandName.value || 'Brand';
        card.source.textContent   = inputs.sourceUrl.value || 'source';
        card.type.textContent     = inputs.sourceType.value || 'Video';
        card.url.textContent      = inputs.footerUrl.value || 'https://example.com';

        // Show/hide source tag based on checkbox
        if (!enableSourceCB.checked) {
            card.sourceTag.style.display = 'none';
        } else {
            card.sourceTag.style.display = 'inline-flex';
        }

        updateCardHeadline();
    }

    // Bind all inputs
    Object.values(inputs).forEach(input => {
        input.addEventListener('input', updatePreview);
        input.addEventListener('change', updatePreview);
    });

    // --- 4. Auto-size Headline ---
    function autoSizeHeadline() {
        const totalText = headlineLines.map(l => l.text).join(' ');
        const len = totalText.length;

        let fontSize;
        if (len <= 40)       fontSize = 82;
        else if (len <= 60)  fontSize = 74;
        else if (len <= 80)  fontSize = 66;
        else if (len <= 110) fontSize = 58;
        else if (len <= 150) fontSize = 50;
        else if (len <= 200) fontSize = 44;
        else                 fontSize = 38;

        card.headline.style.fontSize = fontSize + 'px';
    }

    // --- 5. Theme Switching ---
    function getCurrentTheme() {
        return card.el.getAttribute('data-theme') || 'cream';
    }

    function updateFontColorUI(color) {
        fontColorInput.value = color;
        fontColorHex.value   = color.toUpperCase();
    }

    swatches.forEach(swatch => {
        swatch.addEventListener('click', () => {
            swatches.forEach(s => s.classList.remove('active'));
            swatch.classList.add('active');
            card.el.setAttribute('data-theme', swatch.dataset.theme);

            // Reset default font color to theme default unless user has a custom color
            if (!customFontColor) {
                const defaultColor = themeDefaults[swatch.dataset.theme];
                updateFontColorUI(defaultColor);
                card.brand.style.color = '';
            }

            // Re-render headline to update lines using default color
            updateCardHeadline();
            // Update color pickers for lines using default
            updateLineColorPickers();
        });
    });

    function updateLineColorPickers() {
        const pickers = headlineLinesEl.querySelectorAll('.line-color-picker');
        pickers.forEach((picker, i) => {
            if (!headlineLines[i].color) {
                picker.value = getDefaultColor();
            }
        });
    }

    // --- 6. Text Position ---
    posButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            posButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const h = btn.dataset.h; // left, center, right
            const v = btn.dataset.v; // top, middle, bottom

            card.inner.setAttribute('data-align', h);
            card.inner.setAttribute('data-valign', v);
        });
    });

    // Set initial position
    card.inner.setAttribute('data-align', 'left');
    card.inner.setAttribute('data-valign', 'middle');

    // --- 7. Default Font Color ---
    function applyFontColor(color) {
        card.brand.style.color = color;
        customFontColor = true;
        updateCardHeadline(); // re-render lines using new default
        updateLineColorPickers();
    }

    fontColorInput.addEventListener('input', (e) => {
        const color = e.target.value;
        fontColorHex.value = color.toUpperCase();
        applyFontColor(color);
    });

    fontColorHex.addEventListener('input', (e) => {
        let val = e.target.value;
        // Auto-prepend # if missing
        if (val && !val.startsWith('#')) val = '#' + val;
        // Apply only if valid hex
        if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
            fontColorInput.value = val;
            applyFontColor(val);
        }
    });

    resetFontColor.addEventListener('click', () => {
        customFontColor = false;
        const theme = getCurrentTheme();
        const defaultColor = themeDefaults[theme];
        updateFontColorUI(defaultColor);
        card.brand.style.color = '';
        updateCardHeadline();
        updateLineColorPickers();
    });

    // --- 8. Scale Card to Fit Container ---
    function scaleCard() {
        const containerWidth = scaler.clientWidth;
        const scale = containerWidth / 1080;
        card.el.style.transform = `scale(${scale})`;
        scaler.style.height = (1080 * scale) + 'px';
    }

    window.addEventListener('resize', scaleCard);
    scaleCard();

    // --- 9. Download as PNG ---
    downloadBtn.addEventListener('click', async () => {
        downloadBtn.classList.add('downloading');
        downloadBtn.textContent = 'Generating...';

        try {
            // Temporarily remove scale for full-res capture
            card.el.style.transform = 'scale(1)';
            scaler.style.height = '1080px';
            scaler.style.overflow = 'hidden';

            const canvas = await html2canvas(card.el, {
                width: 1080,
                height: 1080,
                scale: 1,
                useCORS: true,
                backgroundColor: null,
                logging: false,
            });

            // Restore scale
            scaleCard();
            scaler.style.overflow = '';

            // Convert canvas to PNG blob
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));

            // Use File System Access API for reliable "Save As" with proper filename
            if (window.showSaveFilePicker) {
                try {
                    const handle = await window.showSaveFilePicker({
                        suggestedName: 'linkedin-post.png',
                        types: [{
                            description: 'PNG Image',
                            accept: { 'image/png': ['.png'] },
                        }],
                    });
                    const writable = await handle.createWritable();
                    await writable.write(blob);
                    await writable.close();
                } catch (pickerErr) {
                    // User cancelled the save dialog — not an error
                    if (pickerErr.name !== 'AbortError') throw pickerErr;
                }
            } else {
                // Fallback for browsers without File System Access API
                const blobUrl = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.download = 'linkedin-post.png';
                link.href = blobUrl;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(blobUrl);
            }

        } catch (err) {
            console.error('Download failed:', err);
            alert('Failed to generate image. Please try again.');
        }

        downloadBtn.classList.remove('downloading');
        downloadBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 3V13M10 13L6 9M10 13L14 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M3 15V16C3 16.5523 3.44772 17 4 17H16C16.5523 17 17 16.5523 17 16V15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            Download Image (1080×1080)
        `;
    });

    // --- 10. Source & Type Toggle ---
    enableSourceCB.addEventListener('change', () => {
        if (enableSourceCB.checked) {
            sourceFieldsEl.style.display = 'grid';
            // Trigger reflow then add visible class for animation
            requestAnimationFrame(() => {
                sourceFieldsEl.classList.add('visible');
            });
        } else {
            sourceFieldsEl.classList.remove('visible');
            // Wait for animation to finish before hiding
            setTimeout(() => {
                if (!enableSourceCB.checked) {
                    sourceFieldsEl.style.display = 'none';
                }
            }, 300);
        }
        updatePreview();
    });

    // --- Initial render ---
    renderLineEditors();
    updatePreview();
    updateFontColorUI(themeDefaults[getCurrentTheme()]);
});
