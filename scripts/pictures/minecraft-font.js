// Redraws all text of the page in Minecraft's own pixel font. scripts/pictures.sh writes FONT from an installed game.
const glyphs = { ' ': { width: 4, path: '' } };

const load = src => new Promise((done, fail) => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = fail;
    image.src = src;
});

async function readFont() {
    for (const { image: src, height, ascent, chars } of FONT) {
        const image = await load(src);
        const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
        const context = canvas.getContext('2d', { willReadFrequently: true });
        context.drawImage(image, 0, 0);
        const rowHeight = image.height / chars.length;
        chars.forEach((line, row) => {
            const letters = [...line], columnWidth = image.width / letters.length;
            letters.forEach((letter, column) => {
                if (letter === '\0' || letter === ' ' || glyphs[letter]) return;
                const { data } = context.getImageData(column * columnWidth, row * rowHeight, columnWidth, rowHeight);
                let path = '', width = 0;
                for (let y = 0; y < rowHeight; y++) for (let x = 0; x < columnWidth; x++) {
                    const i = (y * columnWidth + x) * 4;
                    if (data[i + 3] < 128) continue;
                    path += `M${x} ${y + 10 - ascent}h1v1h-1z`;
                    width = Math.max(width, x + 1);
                }
                glyphs[letter] = { width: width + 1, path };
            });
        });
    }
}

const rgb = color => color.match(/[\d.]+/g).slice(0, 3).map(Number);
const mix = (from, to, t) => `rgb(${from.map((v, i) => Math.round(v + (to[i] - v) * t))})`;

// One word as a picture: letters are 7 pixels high, bold is drawn twice, and the game's text has a shadow.
function draw(word, style, shadow, gradient) {
    const pixel = Math.max(1, Math.round(parseFloat(style.fontSize) / 10 * 2) / 2);
    const bold = parseInt(style.fontWeight) >= 700 ? 1 : 0;
    const letters = [...word];
    let x = 0, body = '';
    letters.forEach((letter, i) => {
        const glyph = glyphs[letter];
        if (!glyph) throw new Error(`Minecraft's font has no ${letter}`);
        const color = gradient ? mix(...gradient, letters.length > 1 ? i / (letters.length - 1) : 0) : style.color;
        const print = (dx, dy, fill) => `<path transform="translate(${x + dx} ${dy})" fill="${fill}" d="${glyph.path}"/>`;
        const twice = (d, fill) => print(d, d, fill) + (bold ? print(d + 1, d, fill) : '');
        if (shadow) body += twice(1, mix(rgb(color).map(v => v / 4), [0, 0, 0], 0));
        body += twice(0, color);
        x += glyph.width + bold;
    });
    const holder = document.createElement('template');
    holder.innerHTML = `<svg class="word" shape-rendering="crispEdges" width="${x * pixel}" height="${13 * pixel}" viewBox="0 0 ${x} 13" style="vertical-align:${-3 * pixel}px;overflow:visible">${body}</svg>`;
    return { svg: holder.content.firstChild, space: 4 * pixel };
}

readFont().then(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) if (walker.currentNode.data.trim() && !walker.currentNode.parentElement.closest('script,style')) texts.push(walker.currentNode);
    for (const text of texts) {
        const parent = text.parentElement, style = getComputedStyle(parent);
        const gradient = parent.dataset.gradient?.split(' ').map(rgb);
        const parts = document.createDocumentFragment();
        for (const part of text.data.split(/(\s+)/)) {
            if (!part) continue;
            if (!part.trim()) {
                // A real space, so that lines still break, as wide as the one in the game.
                const gap = document.createElement('mc-gap');
                gap.textContent = ' ';
                gap.style.wordSpacing = `calc(${draw('a', style).space}px - 1ch)`;
                parts.append(gap);
            } else parts.append(draw(part, style, parent.closest('.game'), gradient).svg);
        }
        text.replaceWith(parts);
    }
    document.body.dataset.height = Math.ceil(document.body.getBoundingClientRect().height);
}).catch(error => { document.body.textContent = error; });
