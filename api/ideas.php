<?php
require_once __DIR__ . '/config.php';

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// Parse JSON request body
$inputData = json_decode(file_get_contents("php://input"), true) ?? [];

// Helper function to send JSON response
function sendResponse(int $code, array $data): void {
    http_response_code($code);
    echo json_encode($data);
    exit();
}

try {
    switch ($method) {
        case 'GET':
            if (isset($_GET['id'])) {
                // Fetch single idea with contributor info and comments
                $ideaId = (int)$_GET['id'];
                $stmt = $db->prepare("
                    SELECT 
                        i.id, i.title, i.description, i.likes, i.dislikes, i.created_at, i.updated_at,
                        c.id AS contributor_id, c.name AS contributor_name, c.email AS contributor_email,
                        c.skills AS contributor_skills, c.experience AS contributor_experience
                    FROM ideas i
                    JOIN contributors c ON i.contributor_id = c.id
                    WHERE i.id = :id
                ");
                $stmt->execute([':id' => $ideaId]);
                $idea = $stmt->fetch();

                if (!$idea) {
                    sendResponse(404, ['error' => 'Idea not found']);
                }

                // Fetch comments
                $commentStmt = $db->prepare("
                    SELECT id, author_name, comment_text, created_at
                    FROM comments
                    WHERE idea_id = :idea_id
                    ORDER BY created_at DESC
                ");
                $commentStmt->execute([':idea_id' => $ideaId]);
                $comments = $commentStmt->fetchAll();

                $idea['comments'] = $comments;
                sendResponse(200, $idea);
            } else {
                // Fetch list of all ideas with contributor info and comment count
                $stmt = $db->query("
                    SELECT 
                        i.id, i.title, i.description, i.likes, i.dislikes, i.created_at, i.updated_at,
                        c.id AS contributor_id, c.name AS contributor_name, c.email AS contributor_email,
                        c.skills AS contributor_skills, c.experience AS contributor_experience,
                        (SELECT COUNT(*) FROM comments cm WHERE cm.idea_id = i.id) AS comment_count
                    FROM ideas i
                    JOIN contributors c ON i.contributor_id = c.id
                    ORDER BY i.created_at DESC
                ");
                $ideas = $stmt->fetchAll();
                
                // Also load comments for each idea for easy accordion/list viewing
                foreach ($ideas as &$idea) {
                    $commentStmt = $db->prepare("
                        SELECT id, author_name, comment_text, created_at
                        FROM comments
                        WHERE idea_id = :idea_id
                        ORDER BY created_at DESC
                    ");
                    $commentStmt->execute([':idea_id' => $idea['id']]);
                    $idea['comments'] = $commentStmt->fetchAll();
                }

                sendResponse(200, $ideas);
            }
            break;

        case 'POST':
            $action = $_GET['action'] ?? 'create';

            if ($action === 'create') {
                // Validate fields
                $title = trim($inputData['title'] ?? '');
                $description = trim($inputData['description'] ?? '');
                $contributorName = trim($inputData['contributor_name'] ?? '');
                $contributorEmail = trim($inputData['contributor_email'] ?? '');
                $contributorSkills = trim($inputData['contributor_skills'] ?? '');
                $contributorExperience = trim($inputData['contributor_experience'] ?? '');

                if (empty($title) || empty($description) || empty($contributorName) || empty($contributorEmail)) {
                    sendResponse(400, ['error' => 'Title, description, contributor name, and email are required']);
                }

                $db->beginTransaction();

                // Check or insert contributor by unique email
                $stmt = $db->prepare("SELECT id FROM contributors WHERE email = :email");
                $stmt->execute([':email' => $contributorEmail]);
                $contributor = $stmt->fetch();

                if ($contributor) {
                    $contributorId = $contributor['id'];
                    // Update existing contributor skills & experience
                    $updateContrib = $db->prepare("
                        UPDATE contributors 
                        SET name = :name, skills = :skills, experience = :experience 
                        WHERE id = :id
                    ");
                    $updateContrib->execute([
                        ':name' => $contributorName,
                        ':skills' => $contributorSkills,
                        ':experience' => $contributorExperience,
                        ':id' => $contributorId
                    ]);
                } else {
                    $insertContrib = $db->prepare("
                        INSERT INTO contributors (name, email, skills, experience) 
                        VALUES (:name, :email, :skills, :experience)
                    ");
                    $insertContrib->execute([
                        ':name' => $contributorName,
                        ':email' => $contributorEmail,
                        ':skills' => $contributorSkills,
                        ':experience' => $contributorExperience
                    ]);
                    $contributorId = $db->lastInsertId();
                }

                // Insert Idea
                $insertIdea = $db->prepare("
                    INSERT INTO ideas (contributor_id, title, description) 
                    VALUES (:contributor_id, :title, :description)
                ");
                $insertIdea->execute([
                    ':contributor_id' => $contributorId,
                    ':title' => $title,
                    ':description' => $description
                ]);
                $ideaId = $db->lastInsertId();

                $db->commit();
                sendResponse(201, ['message' => 'Idea created successfully', 'id' => $ideaId]);

            } elseif ($action === 'reaction') {
                // Like / Dislike endpoint
                $ideaId = (int)($inputData['idea_id'] ?? 0);
                $type = $inputData['type'] ?? '';

                if (!$ideaId || !in_array($type, ['like', 'dislike'])) {
                    sendResponse(400, ['error' => 'Invalid reaction payload']);
                }

                $column = ($type === 'like') ? 'likes' : 'dislikes';
                $stmt = $db->prepare("UPDATE ideas SET {$column} = {$column} + 1 WHERE id = :id");
                $stmt->execute([':id' => $ideaId]);

                sendResponse(200, ['message' => 'Reaction recorded']);

            } elseif ($action === 'comment') {
                // Add Comment endpoint
                $ideaId = (int)($inputData['idea_id'] ?? 0);
                $authorName = trim($inputData['author_name'] ?? '');
                $commentText = trim($inputData['comment_text'] ?? '');

                if (!$ideaId || empty($authorName) || empty($commentText)) {
                    sendResponse(400, ['error' => 'Idea ID, author name, and comment text are required']);
                }

                $stmt = $db->prepare("
                    INSERT INTO comments (idea_id, author_name, comment_text) 
                    VALUES (:idea_id, :author_name, :comment_text)
                ");
                $stmt->execute([
                    ':idea_id' => $ideaId,
                    ':author_name' => $authorName,
                    ':comment_text' => $commentText
                ]);

                sendResponse(201, ['message' => 'Comment added successfully']);
            } else {
                sendResponse(400, ['error' => 'Invalid POST action']);
            }
            break;

        case 'PUT':
            // Update Idea and Contributor
            $ideaId = (int)($inputData['id'] ?? 0);
            $title = trim($inputData['title'] ?? '');
            $description = trim($inputData['description'] ?? '');
            $contributorName = trim($inputData['contributor_name'] ?? '');
            $contributorEmail = trim($inputData['contributor_email'] ?? '');
            $contributorSkills = trim($inputData['contributor_skills'] ?? '');
            $contributorExperience = trim($inputData['contributor_experience'] ?? '');

            if (!$ideaId || empty($title) || empty($description) || empty($contributorName) || empty($contributorEmail)) {
                sendResponse(400, ['error' => 'ID, title, description, contributor name, and email are required']);
            }

            // Find current contributor_id for this idea
            $stmt = $db->prepare("SELECT contributor_id FROM ideas WHERE id = :id");
            $stmt->execute([':id' => $ideaId]);
            $idea = $stmt->fetch();

            if (!$idea) {
                sendResponse(404, ['error' => 'Idea not found']);
            }

            $contributorId = $idea['contributor_id'];

            $db->beginTransaction();

            // Update contributor info
            $updateContrib = $db->prepare("
                UPDATE contributors 
                SET name = :name, email = :email, skills = :skills, experience = :experience 
                WHERE id = :id
            ");
            $updateContrib->execute([
                ':name' => $contributorName,
                ':email' => $contributorEmail,
                ':skills' => $contributorSkills,
                ':experience' => $contributorExperience,
                ':id' => $contributorId
            ]);

            // Update idea info
            $updateIdea = $db->prepare("
                UPDATE ideas 
                SET title = :title, description = :description 
                WHERE id = :id
            ");
            $updateIdea->execute([
                ':title' => $title,
                ':description' => $description,
                ':id' => $ideaId
            ]);

            $db->commit();
            sendResponse(200, ['message' => 'Idea updated successfully']);
            break;

        case 'DELETE':
            $ideaId = (int)($_GET['id'] ?? $inputData['id'] ?? 0);

            if (!$ideaId) {
                sendResponse(400, ['error' => 'Idea ID is required for deletion']);
            }

            $stmt = $db->prepare("DELETE FROM ideas WHERE id = :id");
            $stmt->execute([':id' => $ideaId]);

            sendResponse(200, ['message' => 'Idea deleted successfully']);
            break;

        default:
            sendResponse(450, ['error' => 'Method not allowed']);
            break;
    }
} catch (Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    sendResponse(500, ['error' => $e->getMessage()]);
}
