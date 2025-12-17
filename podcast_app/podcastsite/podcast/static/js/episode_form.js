document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Live Cover Image Preview
    const coverInput = document.getElementById('id_cover_image_url'); // Django default ID
    const coverPreview = document.getElementById('coverPreview');
    const placeholderIcon = document.querySelector('.placeholder-icon');
    const previewBox = document.getElementById('imagePreviewBox');

    function updatePreview() {
        const url = coverInput.value.trim();
        if (url) {
            coverPreview.src = url;
            coverPreview.style.display = 'block';
            placeholderIcon.style.display = 'none';
            previewBox.style.border = 'none';
            
            // Handle error if image doesn't exist
            coverPreview.onerror = function() {
                this.style.display = 'none';
                placeholderIcon.style.display = 'block';
                placeholderIcon.classList.remove('ph-image');
                placeholderIcon.classList.add('ph-warning-circle');
                previewBox.style.border = '2px dashed #cbd5e1';
            };
        } else {
            coverPreview.style.display = 'none';
            placeholderIcon.style.display = 'block';
            placeholderIcon.classList.remove('ph-warning-circle');
            placeholderIcon.classList.add('ph-image');
            previewBox.style.border = '2px dashed #cbd5e1';
        }
    }

    if (coverInput) {
        // Update on load (for edit page)
        updatePreview();
        // Update on type
        coverInput.addEventListener('input', updatePreview);
    }

    // 2. Duration Auto-Formatting (MM:SS) - Optional Helper
    const durationInput = document.getElementById('id_duration');
    if (durationInput) {
        durationInput.addEventListener('blur', function() {
            let val = this.value.replace(/[^0-9:]/g, '');
            // simple logic: if user types "1230", convert to "12:30"
            if (val.length === 4 && !val.includes(':')) {
                this.value = val.substring(0, 2) + ':' + val.substring(2);
            }
        });
    }
});