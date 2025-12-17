document.addEventListener('DOMContentLoaded', () => {
    
    // Toggle Password Visibility
    const toggleBtn = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('id_password');
    const icon = toggleBtn.querySelector('i');

    toggleBtn.addEventListener('click', () => {
        // Check current type
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);

        // Toggle Icon
        if (type === 'text') {
            icon.classList.remove('ph-eye');
            icon.classList.add('ph-eye-slash');
        } else {
            icon.classList.remove('ph-eye-slash');
            icon.classList.add('ph-eye');
        }
    });
});