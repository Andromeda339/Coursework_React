const openLibraryService = require('./openLibraryService');
const ApiError = require('../utils/ApiError');
const { getOpenLibrarySubject } = require('../utils/categoryMapper');
const { prisma } = require('../config/database');
const config = require('../config');
const { redisClient: cache } = require('../config/redis');

class BookService {

  async combineRatings(openLibraryId, openLibraryRating, openLibraryRatingCount) {

  const cacheKey = `ratings:combined:${openLibraryId}`;

  const cached = await cache.get(cacheKey);

  if (cached) {
    return JSON.parse(cached);
  }

  const ourRatings = await prisma.review.aggregate({
    where: { openLibraryId },
    _avg: { rating: true },
    _count: { rating: true },
  });

  const ourRating = ourRatings._avg.rating
    ? Number(ourRatings._avg.rating)
    : null;

  const ourRatingCount = ourRatings._count.rating || 0;

  if (
    (openLibraryRating !== null &&
      openLibraryRating !== undefined &&
      openLibraryRatingCount > 0) &&
    ourRating
  ) {

    const totalCount = openLibraryRatingCount + ourRatingCount;

    const combinedRating =
      (
        (openLibraryRating * openLibraryRatingCount) +
        (ourRating * ourRatingCount)
      ) / totalCount;

    const result = {
      averageRating: Number(combinedRating.toFixed(2)),
      ratingCount: totalCount,
      sources: {
        openLibrary: {
          rating: openLibraryRating,
          count: openLibraryRatingCount,
        },
        our: {
          rating: ourRating,
          count: ourRatingCount,
        },
      },
    };

    await cache.set(
      cacheKey,
      JSON.stringify(result),
      'EX',
      config.redis.ttl.combinedRatings
    );

    return result;
  }

  if (
    openLibraryRating !== null &&
    openLibraryRating !== undefined &&
    openLibraryRatingCount > 0
  ) {

    const result = {
      averageRating: Number(openLibraryRating.toFixed(2)),
      ratingCount: openLibraryRatingCount,
      sources: {
        openLibrary: {
          rating: openLibraryRating,
          count: openLibraryRatingCount,
        },
        our: null,
      },
    };

    await cache.set(
      cacheKey,
      JSON.stringify(result),
      'EX',
      config.redis.ttl.combinedRatings
    );

    return result;
  }

  if (ourRating) {

    const result = {
      averageRating: Number(ourRating.toFixed(2)),
      ratingCount: ourRatingCount,
      sources: {
        openLibrary: null,
        our: {
          rating: ourRating,
          count: ourRatingCount,
        },
      },
    };

    await cache.set(
      cacheKey,
      JSON.stringify(result),
      'EX',
      config.redis.ttl.combinedRatings
    );

    return result;
  }

  const result = {
    averageRating: null,
    ratingCount: 0,
    sources: {
      openLibrary: null,
      our: null,
    },
  };

  await cache.set(
    cacheKey,
    JSON.stringify(result),
    'EX',
    config.redis.ttl.combinedRatings
  );

  return result;
}

  async searchBooks(params) {
    console.log("🚀 searchBooks START");

    const {
      query,
      page = 1,
      limit = 10,
      category,
      author,
      title,
      publisher,
      language,
      yearFrom,
      yearTo,
      sortBy = 'relevance',
    } = params;

    console.log("👉 category:", category);
    console.log("👉 query:", query);

    try {
      const olSubject = category ? getOpenLibrarySubject(category) : null;

      const hasSearchParams =
        query || title || author || publisher ||
        category || language || yearFrom || yearTo;

      // 🔥 FIX: safeQuery + cacheKey ПЕРЕД cache.get
      const safeQuery =
        query && query.trim() !== ''
          ? query
          : category || "books";

      const cacheKey = `books:${safeQuery}:${page}:${limit}:${category || 'all'}`;

      // 🔥 ЄДИНИЙ CACHE CHECK
      const cached = await cache.get(cacheKey);

if (cached) {
  return JSON.parse(cached);
}

      const shouldFetchMore = (sortBy === 'rating_desc' || sortBy === 'rating_asc');
      const fetchLimit = shouldFetchMore ? Math.min(200, limit * 10) : limit;
      const fetchPage = shouldFetchMore ? 1 : page;

      if (!hasSearchParams) {
        const olResults = await openLibraryService.searchBooks('a', {
          page: fetchPage,
          limit: fetchLimit,
        });

        let booksWithRatings = await Promise.all(
          (olResults.books || []).map(async (book) => {
            const combinedRatings = await this.combineRatings(
              book.openLibraryId,
              book.openLibraryRating,
              book.openLibraryRatingCount
            );

            return {
              ...book,
              averageRating: combinedRatings.averageRating,
              ratingCount: combinedRatings.ratingCount,
              ratingSources: combinedRatings.sources,
            };
          })
        );

        if (sortBy === 'rating_desc' || sortBy === 'rating_asc') {
          booksWithRatings.sort((a, b) => {
            const aR = a.averageRating ?? 0;
            const bR = b.averageRating ?? 0;
            return sortBy === 'rating_desc' ? bR - aR : aR - bR;
          });
        }

        const result = {
          data: booksWithRatings,
          total: olResults.total || 0,
        };

        await cache.set(cacheKey, result, config.redis.ttl.bookSearch);
        return result;
      }

      const olResults = await openLibraryService.searchBooks(safeQuery, {
        page: fetchPage,
        limit: fetchLimit,
        language,
        subject: olSubject,
        author,
        title,
        publisher,
        yearFrom,
        yearTo,
      });

      let booksWithRatings = await Promise.all(
        (olResults.books || []).map(async (book) => {
          const combinedRatings = await this.combineRatings(
            book.openLibraryId,
            book.openLibraryRating,
            book.openLibraryRatingCount
          );

          return {
            ...book,
            averageRating: combinedRatings.averageRating,
            ratingCount: combinedRatings.ratingCount,
            ratingSources: combinedRatings.sources,
          };
        })
      );

      if (sortBy === 'rating_desc' || sortBy === 'rating_asc') {
        booksWithRatings.sort((a, b) => {
          const aR = a.averageRating ?? 0;
          const bR = b.averageRating ?? 0;
          return sortBy === 'rating_desc' ? bR - aR : aR - bR;
        });
      }

      const result = {
        data: booksWithRatings,
        total: olResults.total || 0,
      };

      await cache.set(
  cacheKey,
  JSON.stringify(result),
  'EX',
  config.redis.ttl.bookSearch
);

    } catch (error) {
      console.error('Open Library search failed:', error.message);
      return { data: [], total: 0 };
    }
  }

  async getBookById(id) {
    const cacheKey = `book:${id}`;
    const cached = await cache.get(cacheKey);
   if (cached) return JSON.parse(cached);

    const book = await openLibraryService.getBookById(id);
    if (!book) throw ApiError.notFound('Book not found');

    const combinedRatings = await this.combineRatings(
      book.openLibraryId,
      book.openLibraryRating || null,
      book.openLibraryRatingCount || 0
    );

    const result = {
      ...book,
      averageRating: combinedRatings.averageRating,
      ratingCount: combinedRatings.ratingCount,
      ratingSources: combinedRatings.sources,
    };

    await cache.set(
  cacheKey,
  JSON.stringify(result),
  'EX',
  config.redis.ttl.bookSearch
);
  }

  async getTrendingBooks(period = 'weekly', limit = 10) {
  console.log("🔥 BOOK SERVICE TRENDING");

  const cacheKey = `trending:${period}:${limit}`;

  try {

    const cached = await cache.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const books = await openLibraryService.getTrendingBooks(period, limit);

    console.log("🔥 BOOKS:", books.length);

    const result = await Promise.all(
      books.map(async (book) => {
        const combinedRatings = await this.combineRatings(
          book.openLibraryId,
          book.openLibraryRating,
          book.openLibraryRatingCount
        );

        return {
          ...book,
          averageRating: combinedRatings.averageRating,
          ratingCount: combinedRatings.ratingCount,
          ratingSources: combinedRatings.sources,
        };
      })
    );

    await cache.set(
      cacheKey,
      JSON.stringify(result),
      'EX',
      config.redis.ttl.trendingBooks
    );

    return result;

  } catch (error) {
    console.error('Trending books error:', error.message);
    return [];
  }
}
}

module.exports = new BookService();