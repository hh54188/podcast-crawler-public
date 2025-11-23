-- Create a table called 'counter' in the database podcast_crawler with these columns:
-- - 'createdAt' (timestamp) not null
-- - 'latestEpisodePubDate' (timestamp) nullable
-- - 'latestProgramCrawledAt' (timestamp) nullable
-- - 'latestEpisodeCrawledAt' (timestamp) nullable

Use podcast_crawler;

CREATE TABLE IF NOT EXISTS counter (
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    latestEpisodePubDate TIMESTAMP NULL,
    latestProgramCrawledAt TIMESTAMP NULL,
    latestEpisodeCrawledAt TIMESTAMP NULL
);