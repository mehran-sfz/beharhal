document.addEventListener('DOMContentLoaded', () => {
    // 1. Tooltips initialization (if you use any library, otherwise basic browser tooltip works)
    
    // 2. Row Click behavior (Optional: make whole row clickable except buttons)
    /*
    const rows = document.querySelectorAll('.episode-table tbody tr');
    rows.forEach(row => {
        row.addEventListener('click', (e) => {
            if (!e.target.closest('a')) {
                // If user didn't click on a link/button, trigger edit
                const editLink = row.querySelector('.btn-edit');
                if (editLink) window.location.href = editLink.href;
            }
        });
    });
    */

    // 3. Highlight Search Text
    // This is a nice-to-have: highlight the searched term in the table
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('q');

    if (searchQuery) {
        const titles = document.querySelectorAll('.episode-title');
        titles.forEach(title => {
            const innerHTML = title.innerHTML;
            const regex = new RegExp(`(${searchQuery})`, 'gi');
            title.innerHTML = innerHTML.replace(regex, '<mark style="background:#fef08a; padding:0 2px; border-radius:2px;">$1</mark>');
        });
    }
});