use podcast_crawler;

ALTER TABLE episode ADD INDEX `title` (`title`);

ALTER TABLE episode_ranking ADD INDEX `type` (`type`);
ALTER TABLE episode_ranking ADD INDEX `keyword` (`keyword`);