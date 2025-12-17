// static/js/admin_script.js
document.addEventListener('DOMContentLoaded', () => {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebarToggle');
    const overlay = document.getElementById('overlay');

    function toggleSidebar() {
        sidebar.classList.toggle('open');
        overlay.classList.toggle('show');
    }

    if (toggleBtn) toggleBtn.addEventListener('click', toggleSidebar);
    if (overlay) overlay.addEventListener('click', toggleSidebar);
    
    // بستن آلرت‌ها
    const closeBtns = document.querySelectorAll('.close-alert');
    closeBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.parentElement.style.display = 'none';
        });
    });
});