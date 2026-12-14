-- 1. List all members of Acme Corp with their roles

SELECT
    u.id,
    u.full_name,
    u.email,
    om.role
FROM organizations AS o
INNER JOIN organization_members AS om
    ON o.id = om.organization_id
INNER JOIN users AS u
    ON u.id = om.user_id
WHERE o.name = 'Acme Corp'
ORDER BY u.full_name;
-- 2. Count tasks per status for Website Redesign

SELECT
    t.status,
    COUNT(t.id) AS task_count
FROM projects AS p
INNER JOIN tasks AS t
    ON p.id = t.project_id
WHERE p.name = 'Website Redesign'
GROUP BY t.status
ORDER BY t.status;
-- 3. Tasks assigned to Mike that are not DONE

SELECT
    t.id,
    t.title,
    t.status,
    t.priority,
    t.due_date,
    u.full_name AS assignee
FROM tasks AS t
INNER JOIN users AS u
    ON t.assignee_id = u.id
WHERE u.email = 'mike@acme.test'
    AND t.status != 'DONE'
ORDER BY t.due_date ASC NULLS LAST;

-- 4. Find overdue tasks that are not DONE

SELECT
    t.title,
    t.status,
    t.due_date,
    p.name AS project_name,
    u.full_name AS assignee_name
FROM tasks AS t
INNER JOIN projects AS p
    ON t.project_id = p.id
LEFT JOIN users AS u
    ON t.assignee_id = u.id
WHERE t.due_date < CURRENT_DATE
    AND t.status != 'DONE'
ORDER BY t.due_date ASC;

-- 5. Count comments per task where comment count is greater than 1

SELECT
    t.id,
    t.title,
    COUNT(c.id) AS comment_count
FROM tasks AS t
INNER JOIN comments AS c
    ON t.id = c.task_id
GROUP BY t.id, t.title
HAVING COUNT(c.id) > 1
ORDER BY comment_count DESC;

-- 6. Find projects that have no tasks

SELECT
    p.id,
    p.name AS project_name
FROM projects AS p
LEFT JOIN tasks AS t
    ON p.id = t.project_id
WHERE t.id IS NULL
ORDER BY p.name;

-- 7. Count tasks created and assigned by each user

SELECT
    u.id,
    u.full_name,
    u.email,
    (
        SELECT COUNT(*)
        FROM tasks AS created_tasks
        WHERE created_tasks.created_by_id = u.id
    ) AS created_task_count,
    (
        SELECT COUNT(*)
        FROM tasks AS assigned_tasks
        WHERE assigned_tasks.assignee_id = u.id
    ) AS assigned_task_count
FROM users AS u
ORDER BY u.full_name;

-- 8. Compare query performance using the project_id and status index.
-- Performance experiment was conducted in teamdesk_scratch.

EXPLAIN ANALYZE
SELECT
    t.id,
    t.title,
    t.status
FROM tasks AS t
WHERE t.project_id = (
    SELECT p.id
    FROM projects AS p
    WHERE p.name = 'Website Redesign'
)
AND t.status = 'TODO';