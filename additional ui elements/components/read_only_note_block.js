const card = document.getElementById('notesCard');

// Expand on click
card.addEventListener('click', (e) => {
    if (!card.classList.contains('expanded')) {
        card.classList.add('expanded');
    }
});

// Collapse when clicking outside
document.addEventListener('click', (e) => {
    if (!card.contains(e.target) && card.classList.contains('expanded')) {
        card.classList.remove('expanded');
    }
});
