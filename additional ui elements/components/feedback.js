
const form = document.getElementById('heroForm');
const input = form.querySelector('input');

form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (input.value.trim() !== "") {
        console.log("Submitted:", input.value);
        // Subtle interaction feedback
        const card = document.querySelector('.card');
        card.style.transform = "translateY(2px)";
        setTimeout(() => card.style.transform = "translateY(0)", 100);

        input.value = "";
        input.blur();
    }
});

// Close button functionality
const closeBtn = document.querySelector('.close-btn');
if (closeBtn) {
    closeBtn.addEventListener('click', () => {
        const card = document.querySelector('.card');
        if (card) {
            // Animate out
            card.style.transition = 'all 0.3s ease';
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';

            // Remove from DOM after animation
            setTimeout(() => {
                card.style.display = 'none';
            }, 300);
        }
    });
}
