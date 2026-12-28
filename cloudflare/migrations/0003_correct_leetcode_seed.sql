-- Correct only the untouched original seed; preserve user-edited profiles.
UPDATE content
SET body=json_set(body,'$.value','Sarthak27_','$.leetcodeUsername','Sarthak27_','$.href','https://leetcode.com/u/Sarthak27_/')
WHERE section='activity' AND id='activity-2'
  AND json_extract(body,'$.title')='LeetCode'
  AND json_extract(body,'$.value')='priyaayadav'
  AND json_extract(body,'$.href')='https://leetcode.com/u/priyaayadav/'
  AND coalesce(json_extract(body,'$.leetcodeUsername'),'')=''
  AND coalesce(json_extract(body,'$.githubUsername'),'')='';
