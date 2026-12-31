export const occupations = ["Student", "Working professional", "Both", "Other"];

export const interestGroups = {
  Outdoors: ["Trekking", "Hiking", "Camping", "Backpacking", "Travel", "Road trips", "Cycling", "Running", "Walking", "Nature walks", "Beach outings", "Stargazing", "Birdwatching", "Gardening", "Adventure sports"],
  Sports: ["Cricket", "Football", "Badminton", "Pickleball", "Swimming", "Basketball", "Table tennis", "Tennis", "Volleyball", "Skating", "Climbing", "Martial arts", "Water sports", "F1", "Marathons"],
  Wellness: ["Yoga", "Meditation", "Pilates", "Gym", "Fitness", "Nutrition", "Mental wellness", "Zumba", "Self-development"],
  Social: ["Making friends", "Meetups", "Parties", "Nightlife", "Networking", "Speed friending", "Volunteering", "Community service", "Animals & pets", "Sustainability"],
  Games: ["Board games", "Card games", "Chess", "Carrom", "Gaming", "Esports", "Quizzes", "Escape rooms", "Bowling", "Snooker", "Puzzles", "Mafia"],
  Culture: ["Live music", "Concerts", "Festivals", "Karaoke", "Singing", "Playing instruments", "Dance", "DJing", "Bollywood", "K-pop", "Movies", "Anime", "Theatre", "Improv", "Stand-up comedy", "Open mics", "Heritage walks", "Museums", "History"],
  Creative: ["Photography", "Filmmaking", "Painting", "Sketching", "Pottery", "Crafts", "Fashion", "Design", "Reading", "Book clubs", "Writing", "Poetry", "Storytelling", "Content creation", "Calligraphy"],
  Food: ["Street food", "Food walks", "Café hopping", "Coffee", "Chai", "Cooking", "Baking", "Brunch", "Fine dining"],
  Learning: ["Workshops", "Languages", "Technology", "Coding", "AI", "Science", "Astronomy", "Startups", "Business", "Personal finance", "Investing", "Marketing", "Career development", "Public speaking", "Debates", "Podcasts"],
};

export const interests = Object.values(interestGroups).flat().sort();
export const instagramProfile = /^https:\/\/(?:www\.)?instagram\.com\/[a-z\d._]{1,30}\/?$/i;
