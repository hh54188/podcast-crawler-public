-- Create a new table called `keyword` in the database `podcast_crawler` with the following columns:
-- - `id` (int, auto-increment, primary key) not null
-- - `keyword` (varchar(255)) not null
-- - `created_at` (timestamp) not null default current_timestamp
-- - `type` (int) not null

USE podcast_crawler;

CREATE TABLE IF NOT EXISTS keyword (
    id int NOT NULL AUTO_INCREMENT,
    keyword varchar(255) NOT NULL,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    type int NOT NULL,
    PRIMARY KEY (id)
);

