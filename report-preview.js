(function () {
    const viewer = document.querySelector('.report-preview');
    const image = viewer.querySelector('img');
    const previous = viewer.querySelector('[data-previous]');
    const next = viewer.querySelector('[data-next]');
    const status = viewer.querySelector('output');
    const count = Number(viewer.dataset.pages);
    let page = 1;

    function show(number) {
        page = Math.max(1, Math.min(count, number));
        image.src = 'report-pages/page-' + String(page).padStart(2, '0') + '.jpg';
        image.alt = 'Industrials sector report, page ' + page;
        status.textContent = 'Page ' + page + ' of ' + count;
        previous.disabled = page === 1;
        next.disabled = page === count;
    }

    previous.addEventListener('click', function () { show(page - 1); });
    next.addEventListener('click', function () { show(page + 1); });
    viewer.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        show(page + (event.key === 'ArrowRight' ? 1 : -1));
    });
    previous.hidden = false;
    next.hidden = false;
})();
