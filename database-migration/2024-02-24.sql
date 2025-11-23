ALTER TABLE program_subscription_count ADD INDEX `programId` (`programId`);
ALTER TABLE episode_platform_stats ADD INDEX `episodeId` (`episodeId`);

ALTER TABLE program_subscription_count ADD INDEX `crawledAt` (`crawledAt`);
ALTER TABLE episode_platform_stats ADD INDEX `crawledAt` (`crawledAt`);