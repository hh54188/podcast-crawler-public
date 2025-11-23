
Use podcast_crawler;

CREATE TABLE IF NOT EXISTS program_ranking (
    programId varchar(255) NOT NULL,
    count int NOT NULL,
    crawledAt TIMESTAMP NOT NULL,
    platform varchar(255) NOT NULL,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    type int NOT NULL,
    FOREIGN KEY (programId) REFERENCES program(id)
);

ALTER TABLE program_ranking ADD INDEX `programId` (`programId`);