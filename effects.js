// React manages the two decorative effects. The résumé itself is plain HTML.
(function () {
    const container = document.getElementById('page-effects');
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');

    function trackSections() {
        if (!window.IntersectionObserver) return function () {};
        const items = document.querySelectorAll('main h2, main h3, main p, main li, footer p, footer > a');
        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
        items.forEach(function (item) {
            const bounds = item.getBoundingClientRect();
            if (bounds.top < window.innerHeight && bounds.bottom > 0) return;
            item.classList.add('scroll-reveal');
            observer.observe(item);
        });
        // The footer may not cross an inset threshold before the page ends.
        function revealLastItems() {
            if (window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 2) return;
            items.forEach(function (item) {
                if (item.getBoundingClientRect().bottom >= 0) item.classList.add('in-view');
            });
        }
        window.addEventListener('scroll', revealLastItems, { passive: true });
        window.addEventListener('resize', revealLastItems);
        revealLastItems();
        return function () {
            observer.disconnect();
            window.removeEventListener('scroll', revealLastItems);
            window.removeEventListener('resize', revealLastItems);
            items.forEach(function (item) { item.classList.remove('scroll-reveal', 'in-view'); });
        };
    }

    function warpContours(canvas) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return function () {};
        // The texture is monochrome. Resample its alpha channel from the original
        // once per pixel so overlapping wakes never redraw an already warped frame.
        const texture = new Image();
        const nodes = [
            { radius: 192, power: 20, lag: 175, offset: 0 },
            { radius: 160, power: 11, lag: 160, offset: 0.3 },
            { radius: 130, power: 7, lag: 160, offset: 0.6 }
        ];
        const lifetime = 2600;
        let frame = 0, lastMove = -Infinity, lastFrame = 0, phase = 0, amplitude = 0;
        let targetX = 0, targetY = 0, scale = 1, source, output, displacement;

        function resize() {
            if (!texture.naturalWidth) return;
            scale = Math.min(1, 1050 / Math.max(innerWidth, innerHeight));
            canvas.width = Math.max(1, Math.round(innerWidth * scale));
            canvas.height = Math.max(1, Math.round(innerHeight * scale));
            const cover = Math.max(canvas.width / texture.width, canvas.height / texture.height);
            const w = texture.width * cover, h = texture.height * cover;
            ctx.drawImage(texture, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
            source = ctx.getImageData(0, 0, canvas.width, canvas.height);
            output = ctx.createImageData(source.width, source.height);
            // Use the same ink in every pixel, including initially transparent pixels.
            for (let i = 0; i < output.data.length; i += 4) {
                output.data[i] = 125;
                output.data[i + 1] = 142;
                output.data[i + 2] = 126;
            }
            displacement = new Float32Array(source.width * source.height);
            document.body.classList.add('warped-background');
        }

        function distort(node, strength) {
            const cx = node.x * scale, cy = node.y * scale, r = node.radius * scale;
            const width = source.width;
            const left = Math.max(0, Math.floor(cx - r)), right = Math.min(width, Math.ceil(cx + r));
            const top = Math.max(0, Math.floor(cy - r)), bottom = Math.min(source.height, Math.ceil(cy + r));
            for (let y = top; y < bottom; y++) {
                const dy = (y - cy) / r;
                for (let x = left; x < right; x++) {
                    const dx = (x - cx) / r;
                    const squared = dx * dx + dy * dy;
                    if (squared >= 1) continue;
                    const envelope = (1 - squared) * (1 - squared);
                    displacement[y * width + x] += node.power * scale * strength * envelope *
                        Math.cos(5 * Math.sqrt(squared) - phase + node.offset);
                }
            }
        }

        function draw(now) {
            frame = 0;
            const age = Math.max(0, now - lastMove);
            if (age >= lifetime) {
                ctx.putImageData(source, 0, 0);
                return;
            }
            const dt = Math.max(0, now - lastFrame);
            lastFrame = now;
            phase += Math.min(dt, 64) / 300;
            amplitude += (1 - amplitude) * (1 - Math.exp(-dt / 110));
            const strength = amplitude * Math.pow(1 - age / lifetime, 1.4);
            let x = targetX, y = targetY;
            displacement.fill(0);
            let left = source.width, right = 0, top = source.height, bottom = 0;
            for (const node of nodes) {
                const follow = 1 - Math.exp(-Math.min(dt, 40) / node.lag);
                node.x += (x - node.x) * follow;
                node.y += (y - node.y) * follow;
                x = node.x;
                y = node.y;
                distort(node, strength);
                left = Math.min(left, Math.floor((x - node.radius) * scale));
                right = Math.max(right, Math.ceil((x + node.radius) * scale));
                top = Math.min(top, Math.floor((y - node.radius) * scale));
                bottom = Math.max(bottom, Math.ceil((y + node.radius) * scale));
            }
            left = Math.max(0, left); right = Math.min(source.width, right);
            top = Math.max(0, top); bottom = Math.min(source.height, bottom);
            ctx.putImageData(source, 0, 0);
            for (let row = top; row < bottom; row++) {
                const start = row * source.width;
                for (let col = left; col < right; col++) {
                    const sx = Math.min(source.width - 1, Math.max(0, col - displacement[start + col]));
                    const lo = Math.floor(sx), hi = Math.min(lo + 1, source.width - 1);
                    const a = source.data[(start + lo) * 4 + 3], b = source.data[(start + hi) * 4 + 3];
                    output.data[(start + col) * 4 + 3] = a + (sx - lo) * (b - a);
                }
            }
            if (right > left && bottom > top) ctx.putImageData(output, 0, 0, left, top, right - left, bottom - top);
            frame = requestAnimationFrame(draw);
        }

        function move(event) {
            if (!source || event.pointerType !== 'mouse') return;
            const now = performance.now();
            targetX = event.clientX;
            targetY = event.clientY;
            if (now - lastMove >= lifetime) {
                nodes.forEach(function (node) { node.x = targetX; node.y = targetY; });
                lastFrame = now;
                amplitude = 0;
            }
            lastMove = now;
            if (!frame) frame = requestAnimationFrame(draw);
        }

        texture.onload = resize;
        // An embedded copy allows canvas pixel access when index.html is opened offline.
        texture.src = contourTexture;
        window.addEventListener('pointermove', move, { passive: true });
        window.addEventListener('resize', resize);
        return function () {
            texture.onload = null;
            cancelAnimationFrame(frame);
            window.removeEventListener('pointermove', move);
            window.removeEventListener('resize', resize);
            document.body.classList.remove('warped-background');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        };
    }

    function start(canvas) {
        let stop = function () {};
        function refresh() {
            stop();
            if (preference.matches) return;
            const stopFade = trackSections();
            const stopWarp = warpContours(canvas);
            stop = function () { stopFade(); stopWarp(); };
        }
        refresh();
        preference.addEventListener('change', refresh);
        return function () { stop(); preference.removeEventListener('change', refresh); };
    }

    if (window.React && window.ReactDOM) {
        function Effects() {
            const canvas = React.useRef(null);
            React.useEffect(function () { return start(canvas.current); }, []);
            return React.createElement('canvas', { ref: canvas });
        }
        ReactDOM.createRoot(container).render(React.createElement(Effects));
    } else {
        // Keep local previews interactive when the React CDN is unavailable.
        const canvas = document.createElement('canvas');
        container.appendChild(canvas);
        start(canvas);
    }
})();
