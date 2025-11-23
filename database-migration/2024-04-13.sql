use podcast_crawler;

ALTER TABLE episode ADD INDEX `pubDate` (`pubDate`);

ALTER TABLE episode MODIFY COLUMN `duration` int NULL;