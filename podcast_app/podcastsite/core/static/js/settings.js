document.addEventListener('DOMContentLoaded', () => {
    // Main Cover Preview
    const coverInput = document.querySelector('.cover-upload-box input[type="file"]');
    const previewContainer = document.getElementById('mainCoverPreview');
    
    if(coverInput && previewContainer) {
        coverInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if(file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    // Clear previous content
                    previewContainer.innerHTML = '';
                    
                    const img = document.createElement('img');
                    img.src = e.target.result;
                    previewContainer.appendChild(img);
                    
                    // Remove dashed border
                    previewContainer.style.border = 'none';
                }
                reader.readAsDataURL(file);
            }
        });
    }
});