const categoryKeywords = {
  programming: {
    include: [
      "programming",
      "computer",
      "software",
      "coding",
      "development",
      "algorithm",
      "data",
      "web",
      "javascript",
      "python",
      "java",
      "c++",
      "c#"
    ],
    exclude: [
      "children",
      "kids",
      "juvenile",
      "toy",
      "animals",
      "fairy",
      "stories",
      "fiction"
    ]
  }
};

function scoreBook(book, category) {
  const config = categoryKeywords[category];
  if (!config) return 0;

  let score = 0;

  const title = (book.title || "").toLowerCase();
  const subjects = (book.subjects || []).map(s => s.toLowerCase());

  // ✅ INCLUDE
  config.include.forEach(keyword => {
    if (title.includes(keyword)) score += 5;

    subjects.forEach(subject => {
      if (subject.includes(keyword)) score += 3;
    });
  });

  // ❌ EXCLUDE
  config.exclude.forEach(keyword => {
    if (title.includes(keyword)) score -= 5;

    subjects.forEach(subject => {
      if (subject.includes(keyword)) score -= 3;
    });
  });

  return score;
}

function filterBooksByCategory(books, category) {
  const map = {
    programming: [
      "programming",
      "computer",
      "software",
      "coding",
      "development"
    ],
    history: ["history", "war", "biography"],
    fiction: ["fiction", "novel"],
  };

  const keywords = map[category] || [category];

  return books.filter(book => {
    const subjects = (book.subjects || []).join(" ").toLowerCase();

    return keywords.some(keyword => subjects.includes(keyword));
  });
}