-- This is a MySQL script to create a database and a table for podcast crawler.

-- Q: MySQL database name should connect with "-" or "_"?
-- A: MySQL database name should connect with "_", because "-" is a special character in MySQL.

-- Q: MySQL table name should connect with "-" or "_"?
-- A: MySQL table name should connect with "_", because "-" is a special character in MySQL.

-- Q: In Nodejs project, the folder name should connect with "-" or "_"?
-- A: In Nodejs project, the folder name should connect with "-", because "_" is a special character in Nodejs.

-- Q: In Nodejs project, the file name should connect with "-" or "_"?
-- A: In Nodejs project, the file name should connect with "-", because "_" is a special character in Nodejs.

-- Create a database called "podcast_crawler" if the database is not exist:
CREATE DATABASE IF NOT EXISTS podcast_crawler;

-- Use the database "podcast_crawler" as the default database:
Use podcast_crawler;


-- Create a table called "program" with following fields if the table is not exist:
-- id: guid, primiary key
-- title: varchar(255)
-- shortDescription: varchar(255)
-- description: text
-- thumbnailUrl: varchar(255)
-- totalEpisodesCount: int
-- lastEpisodePublishedAt: timestamp
-- xyzId: varchar(255)
-- ximalayaId: varchar(255) nullable
-- lastCrawledAt: timestamp


CREATE TABLE IF NOT EXISTS program (
    id varchar(255) NOT NULL,
    title varchar(255) NOT NULL,
    shortDescription text NOT NULL,
    description text NOT NULL,
    thumbnailUrl text NOT NULL,
    totalEpisodesCount int NOT NULL,
    lastEpisodePublishedAt TIMESTAMP NULL,
    xyzId varchar(255) NOT NULL,
    ximalayaId varchar(255) NULL,
    lastCrawledAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
);

-- Create a table called "program_subscription_count" with following fields if the table is not exist:
-- id: guid, primiary key
-- programId: varchar(255) foreign key to program.id
-- xyzCount: int
-- ximalayaCount: int nullable
-- crawledAt: timestamp

CREATE TABLE IF NOT EXISTS program_subscription_count (
    id varchar(255) NOT NULL,
    programId varchar(255) NOT NULL,
    xyzCount int NOT NULL,
    ximalayaCount int NULL,
    crawledAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (programId) REFERENCES program(id)
);

-- Create a table called "user" with following fields if the table is not exist:
-- id: guid, primiary key
-- name: varchar(255)
-- userId: varchar(255)
-- gender: varchar(255)
-- platform: varchar(255)
-- lastCrawledAt: timestamp

CREATE TABLE IF NOT EXISTS user (
    id varchar(255) NOT NULL,
    name varchar(255) NOT NULL,
    userId varchar(255) NOT NULL,
    location varchar(255) NULL,
    gender varchar(255) NULL,
    platform varchar(255) NOT NULL,
    lastCrawledAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
);

-- Create a table called "user_subscription" with following fields if the table is not exist:
-- id: guid, primiary key
-- userId: varchar(255) foreign key to user.id
-- programId: varchar(255) foreign key to program.id
-- platform: varchar(255)
-- crawledAt: timestamp

CREATE TABLE IF NOT EXISTS user_subscription (
    id varchar(255) NOT NULL,
    userId varchar(255) NOT NULL,
    programId varchar(255) NOT NULL,
    platform varchar(255) NOT NULL,
    crawledAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (userId) REFERENCES user(id),
    FOREIGN KEY (programId) REFERENCES program(id)
);







