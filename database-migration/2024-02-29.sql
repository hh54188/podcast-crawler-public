-- Create a table called 'episode_ranking' with these columns:
-- - 'episodeId' (string)
-- - 'playCount' (int)
-- - 'crawledAt' (timestamp)
-- - 'platform' (string) 
-- - 'createdAt' (timestamp) 
-- - 'type' int
-- - 'keyword' (string) nullable:

Use podcast_crawler;

CREATE TABLE IF NOT EXISTS episode_ranking (
    episodeId varchar(255) NOT NULL,
    count int NOT NULL,
    crawledAt TIMESTAMP NOT NULL,
    platform varchar(255) NOT NULL,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    type int NOT NULL,
    keyword varchar(255) NULL,
    FOREIGN KEY (episodeId) REFERENCES episode(id)
);


ALTER TABLE episode_ranking ADD INDEX `episodeId` (`episodeId`);