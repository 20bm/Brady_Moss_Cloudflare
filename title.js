// Run directly after the heading, independently of the React download.
(function () {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches) return;
    function typeName() {
        const heading = document.querySelector('h1');
        const original = Array.from(heading.childNodes);
        const fullName = heading.textContent;
        const letters = [];
        const cursor = document.createElement('span');
        cursor.className = 'typing-cursor';
        cursor.textContent = '_';
        const line = document.createElement('span');
        line.setAttribute('aria-hidden', 'true');
        // Keep whole words together and reserve their final width while typing.
        original.forEach(function (node) {
            node.textContent.split(/( +)/).filter(Boolean).forEach(function (word) {
                if (word.trim() === '') {
                    line.append(' ');
                    return;
                }
                const group = document.createElement(node.nodeName === 'EM' ? 'em' : 'span');
                group.className = 'typed-word';
                for (const character of word) {
                    const letter = document.createElement('span');
                    letter.className = 'type-slot';
                    const glyph = document.createElement('span');
                    glyph.textContent = character;
                    glyph.className = 'waiting-letter';
                    letter.append(glyph);
                    group.append(letter);
                    letters.push(letter);
                }
                line.append(group);
            });
        });
        heading.setAttribute('aria-label', fullName);
        heading.replaceChildren(line);
        let index = 0;
        let timer;
        letters[0].append(cursor);
        function typeNext() {
            letters[index].firstChild.classList.remove('waiting-letter');
            index++;
            if (index === letters.length) {
                finish();
                return;
            }
            letters[index].append(cursor);
            const startsWord = !letters[index].previousElementSibling;
            timer = setTimeout(typeNext, startsWord ? 250 : 85 / 0.8);
        }
        function finish() {
            clearTimeout(timer);
            heading.replaceChildren(...original);
            heading.removeAttribute('aria-label');
        }
        timer = setTimeout(typeNext, 500);
        return finish;
    }

    const finish = typeName();
    preference.addEventListener('change', function () { if (preference.matches) finish(); });
})();
