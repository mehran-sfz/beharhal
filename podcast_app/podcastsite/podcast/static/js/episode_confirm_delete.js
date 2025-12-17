document.addEventListener('DOMContentLoaded', () => {
    // Focus on the cancel button by default to prevent accidental deletion via Enter key
    const cancelBtn = document.querySelector('.btn-cancel');
    if (cancelBtn) {
        cancelBtn.focus();
    }
});