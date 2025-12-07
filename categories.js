// Event categories configuration
const eventCategories = {
    work: {
        name: 'work',
        color: '#3b82f6',
        icon: '💼'
    },
    personal: {
        name: 'personal',
        color: '#10b981',
        icon: '👤'
    },
    birthday: {
        name: 'birthday',
        color: '#ec4899',
        icon: '🎂'
    },
    holiday: {
        name: 'holiday',
        color: '#f59e0b',
        icon: '🎉'
    },
    other: {
        name: 'other',
        color: '#8b5cf6',
        icon: '📌'
    }
};

// Get category color
const getCategoryColor = (category) => {
    return eventCategories[category]?.color || eventCategories.other.color;
};

// Get category icon
const getCategoryIcon = (category) => {
    return eventCategories[category]?.icon || eventCategories.other.icon;
};
