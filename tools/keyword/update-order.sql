use podcast_crawler;

SET @keyword = '';
SET @created_at = ''; -- 2024-03-14 15:00:00

update keyword
set createdAt = @created_at
where keyword = @keyword;