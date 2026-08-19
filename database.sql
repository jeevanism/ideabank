-- ==========================================================
-- IdeaBank MySQL Schema for Hostinger phpMyAdmin
-- Note: In Hostinger phpMyAdmin, select your database from the left 
-- sidebar first, then paste this into the "SQL" tab and click "Go".
-- ==========================================================

-- 1. Create Contributors Table
CREATE TABLE IF NOT EXISTS contributors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    skills TEXT NULL,
    experience TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Create Ideas Table
CREATE TABLE IF NOT EXISTS ideas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    contributor_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    likes INT DEFAULT 0,
    dislikes INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (contributor_id) REFERENCES contributors(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Create Comments Table
CREATE TABLE IF NOT EXISTS comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    idea_id INT NOT NULL,
    author_name VARCHAR(255) NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (idea_id) REFERENCES ideas(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Insert Initial Sample Data
INSERT INTO contributors (name, email, skills, experience) VALUES 
('Bodhi Rivers', 'bodhi.rivers@example.com', '<p><strong>Frontend:</strong> React, TypeScript, Tailwind CSS</p><p><strong>Backend:</strong> Node.js, PHP, MySQL</p>', '<p>Senior Full-Stack Developer with 7+ years of experience building modern web applications.</p>'),
('Sarah Chen', 'sarah.chen@example.com', '<p><strong>AI/ML:</strong> Python, PyTorch, LangChain</p><p><strong>Design:</strong> Figma, UI/UX Systems</p>', '<p>AI Researcher and Product Designer with passion for intelligent user interfaces.</p>')
ON DUPLICATE KEY UPDATE name=VALUES(name);

INSERT INTO ideas (contributor_id, title, description, likes, dislikes) VALUES 
(1, 'Mindful Code Architecture', '<h3>Overview</h3><p>An automated reviewer using local LLMs that highlights potential bugs, security issues, and style inconsistencies right inside your IDE.</p>', 15, 2),
(2, 'Smart Recipe & Grocery Sync', '<h3>Overview</h3><p>A meal planning app that analyzes dietary requirements, generates weekly menus, and automatically syncs ingredients with local stores.</p>', 28, 1);

INSERT INTO comments (idea_id, author_name, comment_text) VALUES 
(1, 'Marcus Vance', 'This is an awesome concept! Integrating local LLMs protects privacy.'),
(1, 'Elena Rostova', 'Would love to see custom linting rules support!'),
(2, 'David Miller', 'Automated shopping cart sync is a game changer.');
