document.addEventListener('DOMContentLoaded', () => {
    
    let epCount = JSON.parse(document.getElementById('episodes-count').textContent);
    let postCount = JSON.parse(document.getElementById('posts-count').textContent);

    // اگر هر دو صفر بودند، برای تست عدد بگذار تا مطمئن شی نمودار سالمه
    if (epCount === 0 && postCount === 0) {
        // این خط رو بعدا پاک کن
        // epCount = 5; postCount = 3; 
    }

    const ctx = document.getElementById('contentChart');
    
    if (ctx) {
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['اپیزودها', 'مقالات'],
                datasets: [{
                    data: [epCount, postCount],
                    backgroundColor: ['#6366f1', '#3b82f6'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false, // این باعث میشه از height دیو پدر پیروی کنه
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    }
});