Use podcast_crawler;

CREATE TABLE IF NOT EXISTS episode (
    id varchar(255) NOT NULL,
    programId varchar(255) NOT NULL,
    xyzId varchar(255) NOT NULL,
    ximalayaId varchar(255) NULL,
    title varchar(255) NOT NULL,
    description text NULL,
    showNotes text NULL,
    duration int NOT NULL,
    pubDate timestamp NOT NULL,
    payType varchar(255) NOT NULL,
    crawledAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (programId) REFERENCES program(id)
);

CREATE TABLE IF NOT EXISTS episode_platform_stats (
    id varchar(255) NOT NULL,
    episodeId varchar(255) NOT NULL,
    platform varchar(255) NOT NULL,
    playCount int NOT NULL,
    clapCount int NOT NULL,
    commentCount int NOT NULL,
    favoriteCount int NOT NULL,
    crawledAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (episodeId) REFERENCES episode(id)
);



