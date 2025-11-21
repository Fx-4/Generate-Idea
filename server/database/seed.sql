-- IdeasSpark Seed Data
-- 50+ Curated Project Ideas

INSERT INTO projects (title, description, category, difficulty, time_estimate, tech_stacks, apis, portfolio_score, monetization_tip, learning_paths) VALUES

-- WEB DEVELOPMENT PROJECTS
('Real-time Chat Application', 'Build a WhatsApp-like chat app with real-time messaging, group chats, and file sharing', 'Web Development', 'intermediate', '1-2 weeks',
 '[{"frontend": "React", "backend": "Node.js + Socket.io", "database": "MongoDB"}, {"frontend": "Vue", "backend": "Go + WebSocket", "database": "PostgreSQL"}]',
 '["Socket.io", "Cloudinary API", "Firebase Cloud Messaging"]', 9, 'Add premium features like custom themes, unlimited file storage',
 '["https://socket.io/docs/", "https://www.youtube.com/watch?v=ZKEqqIO7n-k"]'),

('Recipe Finder with AI', 'Search recipes by ingredients you have at home, with AI-generated cooking tips', 'Web Development', 'beginner', '3-5 days',
 '[{"frontend": "React", "backend": "Node.js", "database": "PostgreSQL"}, {"frontend": "Svelte", "backend": "Python Flask", "database": "MySQL"}]',
 '["Spoonacular API", "OpenAI API", "Edamam Recipe API"]', 7, 'Affiliate links to grocery stores, premium recipe collections',
 '["https://spoonacular.com/food-api", "https://platform.openai.com/docs"]'),

('Task Management Board (Trello Clone)', 'Kanban-style task board with drag-and-drop, labels, and due dates', 'Web Development', 'intermediate', '1 week',
 '[{"frontend": "React + React DnD", "backend": "Node.js + Express", "database": "PostgreSQL"}, {"frontend": "Next.js", "backend": "tRPC", "database": "Prisma + SQLite"}]',
 '["None required"]', 8, 'Freemium model with team collaboration features',
 '["https://react-dnd.github.io/react-dnd/", "https://trpc.io/docs"]'),

('Weather Dashboard', 'Beautiful weather app with forecasts, maps, and historical data', 'Web Development', 'beginner', '2-3 days',
 '[{"frontend": "React", "backend": "None (frontend only)", "database": "LocalStorage"}, {"frontend": "Vue", "backend": "Node.js", "database": "None"}]',
 '["OpenWeatherMap API", "WeatherAPI.com", "Google Maps API"]', 6, 'Ads or premium features like severe weather alerts',
 '["https://openweathermap.org/api", "https://developers.google.com/maps"]'),

('E-commerce Product Page', 'Fully functional product page with cart, wishlist, and checkout flow', 'Web Development', 'intermediate', '1 week',
 '[{"frontend": "React", "backend": "Node.js", "database": "MongoDB"}, {"frontend": "Next.js", "backend": "Stripe", "database": "PostgreSQL"}]',
 '["Stripe API", "PayPal API", "SendGrid Email API"]', 9, 'Sell as template on ThemeForest or Gumroad',
 '["https://stripe.com/docs", "https://docs.sendgrid.com"]'),

('URL Shortener Service', 'Create short URLs with analytics, QR codes, and custom aliases', 'Web Development', 'beginner', '2-4 days',
 '[{"frontend": "React", "backend": "Go", "database": "Redis + PostgreSQL"}, {"frontend": "Vanilla JS", "backend": "Python FastAPI", "database": "SQLite"}]',
 '["QR Code API", "Analytics APIs"]', 7, 'Premium custom domains and advanced analytics',
 '["https://fastapi.tiangolo.com/", "https://redis.io/docs"]'),

('Markdown Blog Platform', 'Blog platform that renders markdown files with syntax highlighting', 'Web Development', 'beginner', '3-5 days',
 '[{"frontend": "Next.js", "backend": "Next.js API", "database": "MDX files"}, {"frontend": "Astro", "backend": "None", "database": "Markdown"}]',
 '["GitHub API (for content)", "Algolia Search"]', 7, 'Offer as a starter template, or premium themes',
 '["https://mdxjs.com/", "https://astro.build/"]'),

('Portfolio Generator', 'Tool to create developer portfolios from GitHub profile and resume data', 'Web Development', 'intermediate', '1 week',
 '[{"frontend": "React", "backend": "Node.js", "database": "PostgreSQL"}, {"frontend": "Vue", "backend": "Python Django", "database": "SQLite"}]',
 '["GitHub API", "LinkedIn API", "PDF Generator API"]', 8, 'Sell premium templates and custom domains',
 '["https://docs.github.com/en/rest", "https://pdfkit.org/"]'),

('Job Board Aggregator', 'Aggregate tech jobs from multiple sources with filters and alerts', 'Web Development', 'advanced', '2-3 weeks',
 '[{"frontend": "React", "backend": "Node.js + Puppeteer", "database": "PostgreSQL + Elasticsearch"}, {"frontend": "Next.js", "backend": "Go", "database": "MongoDB"}]',
 '["Indeed API", "GitHub Jobs API", "Remote OK API"]', 9, 'Featured job postings, email alerts subscription',
 '["https://www.elastic.co/guide/", "https://pptr.dev/"]'),

('Code Snippet Manager', 'Save and organize code snippets with syntax highlighting and tags', 'Web Development', 'beginner', '3-5 days',
 '[{"frontend": "React", "backend": "Node.js", "database": "MongoDB"}, {"frontend": "Svelte", "backend": "Rust Actix", "database": "PostgreSQL"}]',
 '["GitHub Gist API", "Prism.js (syntax highlighting)"]', 7, 'Team collaboration features, private snippets',
 '["https://prismjs.com/", "https://docs.github.com/en/rest/gists"]'),

-- MOBILE DEVELOPMENT PROJECTS
('Habit Tracker App', 'Track daily habits with streaks, reminders, and progress charts', 'Mobile Development', 'beginner', '1 week',
 '[{"frontend": "React Native", "backend": "Firebase", "database": "Firestore"}, {"frontend": "Flutter", "backend": "Supabase", "database": "PostgreSQL"}]',
 '["Firebase Cloud Messaging", "Chart.js"]', 8, 'Premium themes and advanced analytics',
 '["https://reactnative.dev/docs/", "https://firebase.google.com/docs"]'),

('Expense Tracker', 'Track expenses with categories, budgets, and spending insights', 'Mobile Development', 'beginner', '4-7 days',
 '[{"frontend": "React Native", "backend": "Node.js", "database": "SQLite"}, {"frontend": "Flutter", "backend": "Firebase", "database": "Firestore"}]',
 '["Plaid API (banking)", "Chart APIs"]', 7, 'Premium features: budget alerts, receipt scanning',
 '["https://plaid.com/docs/", "https://flutter.dev/docs"]'),

('Fitness Workout App', 'Workout routines with timer, progress tracking, and exercise library', 'Mobile Development', 'intermediate', '2 weeks',
 '[{"frontend": "React Native", "backend": "Node.js", "database": "MongoDB"}, {"frontend": "Flutter", "backend": "Django REST", "database": "PostgreSQL"}]',
 '["Exercise DB API", "YouTube API (workout videos)"]', 8, 'Premium workout plans, personal trainer features',
 '["https://rapidapi.com/justin-WFnsXH_t6/api/exercisedb", "https://developers.google.com/youtube"]'),

('Language Learning Flashcards', 'Spaced repetition flashcard app for learning vocabulary', 'Mobile Development', 'beginner', '5-7 days',
 '[{"frontend": "React Native", "backend": "Firebase", "database": "Firestore"}, {"frontend": "Flutter", "backend": "Supabase", "database": "PostgreSQL"}]',
 '["Google Translate API", "Text-to-Speech API"]', 7, 'Premium decks, offline mode, pronunciation guide',
 '["https://cloud.google.com/translate/docs", "https://supabase.com/docs"]'),

('Meditation & Sleep Sounds', 'Calming sounds, guided meditations, and sleep timer', 'Mobile Development', 'intermediate', '1-2 weeks',
 '[{"frontend": "React Native", "backend": "None", "database": "AsyncStorage"}, {"frontend": "Flutter", "backend": "Firebase", "database": "Firestore"}]',
 '["Audio streaming APIs", "Freesound API"]', 7, 'Premium sound packs, personalized meditation plans',
 '["https://freesound.org/docs/api/", "https://reactnative.dev/docs/asyncstorage"]'),

-- API & BACKEND PROJECTS
('RESTful API for Notes', 'CRUD API for a notes app with authentication and search', 'API Development', 'beginner', '2-3 days',
 '[{"backend": "Node.js + Express", "database": "MongoDB"}, {"backend": "Python FastAPI", "database": "PostgreSQL"}]',
 '["None required"]', 6, 'Sell as API template or boilerplate',
 '["https://expressjs.com/", "https://fastapi.tiangolo.com/"]'),

('GraphQL E-commerce API', 'GraphQL API for products, cart, orders, and user management', 'API Development', 'advanced', '1-2 weeks',
 '[{"backend": "Node.js + Apollo Server", "database": "PostgreSQL"}, {"backend": "Go + gqlgen", "database": "MongoDB"}]',
 '["Stripe API", "SendGrid"]', 9, 'License to e-commerce businesses',
 '["https://www.apollographql.com/docs/", "https://gqlgen.com/"]'),

('WebSocket Chat Server', 'Real-time WebSocket server for chat applications', 'API Development', 'intermediate', '3-5 days',
 '[{"backend": "Node.js + Socket.io", "database": "Redis + MongoDB"}, {"backend": "Go + Gorilla WebSocket", "database": "PostgreSQL"}]',
 '["None required"]', 8, 'Offer as SaaS with message limits',
 '["https://socket.io/docs/", "https://pkg.go.dev/github.com/gorilla/websocket"]'),

('File Upload Service', 'Upload files with image compression, format conversion, and CDN', 'API Development', 'intermediate', '5-7 days',
 '[{"backend": "Node.js + Multer", "database": "PostgreSQL", "other": "AWS S3"}, {"backend": "Go", "database": "MongoDB", "other": "Cloudinary"}]',
 '["AWS S3 API", "Cloudinary API", "Sharp (image processing)"]', 8, 'Storage limits, premium features',
 '["https://docs.aws.amazon.com/s3/", "https://cloudinary.com/documentation"]'),

('Email Newsletter Service', 'API to manage subscribers and send bulk emails with templates', 'API Development', 'intermediate', '1 week',
 '[{"backend": "Node.js", "database": "PostgreSQL"}, {"backend": "Python Django", "database": "MySQL"}]',
 '["SendGrid API", "Mailgun API", "Postmark"]', 7, 'Subscription tiers based on email volume',
 '["https://sendgrid.com/docs/", "https://documentation.mailgun.com/"]'),

-- CLI TOOLS & AUTOMATION
('Git Commit Message Generator', 'CLI tool to generate conventional commit messages using AI', 'CLI Tool', 'beginner', '1-2 days',
 '[{"backend": "Node.js", "other": "Commander.js"}, {"backend": "Python", "other": "Click"}]',
 '["OpenAI API", "Git CLI"]', 7, 'Premium: team custom templates',
 '["https://github.com/tj/commander.js", "https://click.palletsprojects.com/"]'),

('Code Quality Analyzer', 'Analyze code for complexity, duplications, and code smells', 'CLI Tool', 'advanced', '1-2 weeks',
 '[{"backend": "Node.js", "other": "ESLint, SonarQube"}, {"backend": "Python", "other": "Pylint"}]',
 '["GitHub API", "SonarQube API"]', 9, 'Sell to teams, CI/CD integration',
 '["https://eslint.org/docs/", "https://docs.sonarqube.org/"]'),

('Database Backup Automation', 'Automated backup tool for PostgreSQL/MySQL with cloud upload', 'CLI Tool', 'intermediate', '3-5 days',
 '[{"backend": "Bash + Cron", "other": "AWS CLI"}, {"backend": "Go", "other": "Cloud SDKs"}]',
 '["AWS S3 API", "Google Cloud Storage API"]', 8, 'Sell to businesses as managed service',
 '["https://docs.aws.amazon.com/cli/", "https://cloud.google.com/storage/docs"]'),

('Website Performance Monitor', 'CLI to check website speed, SEO score, and accessibility', 'CLI Tool', 'intermediate', '5-7 days',
 '[{"backend": "Node.js", "other": "Puppeteer, Lighthouse"}, {"backend": "Python", "other": "Selenium"}]',
 '["Google PageSpeed API", "Lighthouse API"]', 8, 'SaaS with monitoring alerts',
 '["https://pptr.dev/", "https://github.com/GoogleChrome/lighthouse"]'),

('JSON/CSV Data Converter', 'Convert between JSON, CSV, XML, YAML with data transformation', 'CLI Tool', 'beginner', '2-3 days',
 '[{"backend": "Node.js", "other": "Papa Parse"}, {"backend": "Python", "other": "Pandas"}]',
 '["None required"]', 6, 'GUI version as premium product',
 '["https://www.papaparse.com/", "https://pandas.pydata.org/"]'),

-- GAMES & ENTERTAINMENT
('2D Platformer Game', 'Classic platformer with levels, enemies, collectibles, and boss fights', 'Game Development', 'advanced', '3-4 weeks',
 '[{"frontend": "HTML5 Canvas", "other": "Phaser.js"}, {"other": "Unity 2D", "backend": "None"}]',
 '["None required"]', 9, 'Sell on Steam, itch.io, or add in-app purchases',
 '["https://phaser.io/learn", "https://learn.unity.com/"]'),

('Multiplayer Card Game', 'Online card game (like Uno) with rooms and real-time gameplay', 'Game Development', 'advanced', '2-3 weeks',
 '[{"frontend": "React", "backend": "Node.js + Socket.io", "database": "Redis"}, {"other": "Godot", "backend": "WebSocket server"}]',
 '["Socket.io", "WebRTC for P2P"]', 9, 'In-game purchases: card skins, emotes',
 '["https://socket.io/docs/", "https://docs.godotengine.org/"]'),

('Puzzle Game (Match-3)', 'Candy Crush-style match-3 puzzle game with levels and power-ups', 'Game Development', 'intermediate', '1-2 weeks',
 '[{"frontend": "React + Canvas", "other": "Pixi.js"}, {"other": "Unity", "backend": "None"}]',
 '["None required"]', 7, 'Ads, in-app purchases for lives/boosters',
 '["https://pixijs.com/", "https://unity.com/learn"]'),

('Typing Speed Test Game', 'Test typing speed with accuracy tracking and leaderboards', 'Game Development', 'beginner', '2-3 days',
 '[{"frontend": "React", "backend": "Node.js", "database": "MongoDB"}, {"frontend": "Vue", "backend": "Firebase", "database": "Firestore"}]',
 '["Random Word API", "Quote API"]', 6, 'Premium: custom texts, certificates',
 '["https://random-word-api.herokuapp.com/", "https://api.quotable.io/"]'),

('Trivia Quiz Game', 'Multiplayer trivia game with categories, timers, and scores', 'Game Development', 'beginner', '5-7 days',
 '[{"frontend": "React", "backend": "Node.js", "database": "PostgreSQL"}, {"frontend": "Flutter", "backend": "Firebase", "database": "Firestore"}]',
 '["Open Trivia Database API", "Quiz API"]', 7, 'Custom quiz packs, ad revenue',
 '["https://opentdb.com/api_config.php", "https://quizapi.io/"]'),

-- DATA SCIENCE & ML
('Sentiment Analysis Dashboard', 'Analyze Twitter sentiment on topics using NLP', 'Data Science', 'intermediate', '1 week',
 '[{"frontend": "React + D3.js", "backend": "Python Flask", "database": "MongoDB", "other": "NLTK/TextBlob"}]',
 '["Twitter API", "Hugging Face API"]', 9, 'Sell to marketing agencies',
 '["https://developer.twitter.com/en/docs", "https://huggingface.co/docs"]'),

('Stock Price Predictor', 'ML model to predict stock prices with historical data visualization', 'Data Science', 'advanced', '2-3 weeks',
 '[{"frontend": "React + Plotly", "backend": "Python FastAPI", "database": "PostgreSQL", "other": "TensorFlow/PyTorch"}]',
 '["Alpha Vantage API", "Yahoo Finance API"]', 9, 'Subscription for predictions, alerts',
 '["https://www.alphavantage.co/documentation/", "https://www.tensorflow.org/tutorials"]'),

('Movie Recommendation Engine', 'Recommend movies based on user preferences using collaborative filtering', 'Data Science', 'intermediate', '1-2 weeks',
 '[{"frontend": "React", "backend": "Python Flask", "database": "PostgreSQL", "other": "Scikit-learn"}]',
 '["TMDB API", "OMDb API"]', 8, 'Premium: personalized lists, early access',
 '["https://www.themoviedb.org/documentation/api", "https://scikit-learn.org/stable/"]'),

('Resume Parser & Analyzer', 'Extract info from resumes and match with job descriptions', 'Data Science', 'advanced', '1-2 weeks',
 '[{"backend": "Python", "other": "spaCy, PyPDF2"}, {"backend": "Node.js", "other": "NLP libraries"}]',
 '["OpenAI API", "Resume Parser APIs"]', 9, 'Sell to recruiters, HR software integration',
 '["https://spacy.io/usage", "https://platform.openai.com/docs"]'),

('Image Classification App', 'Upload images and classify them using pre-trained models', 'Data Science', 'intermediate', '5-7 days',
 '[{"frontend": "React", "backend": "Python FastAPI", "other": "TensorFlow.js or PyTorch"}]',
 '["Clarifai API", "Google Vision API"]', 8, 'Custom model training as premium service',
 '["https://www.tensorflow.org/js", "https://cloud.google.com/vision/docs"]'),

-- PRODUCTIVITY TOOLS
('Pomodoro Timer with Analytics', 'Pomodoro technique timer with productivity stats and reports', 'Productivity', 'beginner', '2-3 days',
 '[{"frontend": "React", "backend": "None", "database": "LocalStorage"}, {"frontend": "Electron", "backend": "None", "database": "SQLite"}]',
 '["None required"]', 6, 'Premium: Spotify integration, team stats',
 '["https://www.electronjs.org/docs/", "https://developer.spotify.com/documentation/web-api"]'),

('Note-taking App with Markdown', 'Notion-like notes with markdown, code blocks, and organization', 'Productivity', 'intermediate', '1-2 weeks',
 '[{"frontend": "React + Draft.js", "backend": "Node.js", "database": "PostgreSQL"}, {"frontend": "Electron + Monaco Editor", "backend": "SQLite"}]',
 '["None required"]', 8, 'Cloud sync, team collaboration features',
 '["https://draftjs.org/", "https://microsoft.github.io/monaco-editor/"]'),

('Meeting Scheduler', 'Calendar integration to find meeting times across timezones', 'Productivity', 'intermediate', '1 week',
 '[{"frontend": "React", "backend": "Node.js", "database": "PostgreSQL"}, {"frontend": "Next.js", "backend": "Prisma", "database": "MySQL"}]',
 '["Google Calendar API", "Outlook Calendar API", "Zoom API"]', 8, 'Premium scheduling features, integrations',
 '["https://developers.google.com/calendar", "https://marketplace.zoom.us/docs/api-reference/"]'),

('Password Manager', 'Secure password vault with encryption and auto-fill', 'Productivity', 'advanced', '2-3 weeks',
 '[{"frontend": "React", "backend": "Node.js", "database": "PostgreSQL + AES encryption"}, {"frontend": "Electron", "backend": "Rust", "database": "SQLite"}]',
 '["None required"]', 10, 'Premium: family plans, business features',
 '["https://nodejs.org/api/crypto.html", "https://www.rust-lang.org/learn"]'),

('Invoice Generator', 'Create professional invoices with templates and client management', 'Productivity', 'beginner', '3-5 days',
 '[{"frontend": "React", "backend": "Node.js", "database": "MongoDB"}, {"frontend": "Next.js", "backend": "Prisma", "database": "PostgreSQL"}]',
 '["PDF Generator API", "Stripe API"]', 7, 'Premium templates, payment integration',
 '["https://pdfkit.org/", "https://stripe.com/docs/invoicing"]'),

-- CHROME EXTENSIONS
('Tab Manager Extension', 'Organize browser tabs into groups, save sessions, and search tabs', 'Browser Extension', 'beginner', '3-5 days',
 '[{"frontend": "Vanilla JS", "other": "Chrome Extension API"}, {"frontend": "React", "other": "Chrome Extension Manifest V3"}]',
 '["Chrome Storage API", "Chrome Tabs API"]', 7, 'Premium: cloud sync, advanced features',
 '["https://developer.chrome.com/docs/extensions/", "https://developer.chrome.com/docs/extensions/mv3/"]'),

('Grammar & Writing Assistant', 'Real-time grammar checking and writing suggestions', 'Browser Extension', 'intermediate', '1 week',
 '[{"frontend": "Vanilla JS", "backend": "Node.js", "other": "NLP library"}]',
 '["LanguageTool API", "Grammarly API", "OpenAI API"]', 8, 'Premium: advanced checks, style suggestions',
 '["https://languagetool.org/http-api/", "https://platform.openai.com/docs"]'),

('Screenshot & Annotation Tool', 'Capture, annotate, and share screenshots instantly', 'Browser Extension', 'beginner', '2-4 days',
 '[{"frontend": "Vanilla JS + Canvas", "other": "Chrome Extension API"}]',
 '["Chrome Capture API", "Cloudinary API"]', 7, 'Cloud storage, team sharing features',
 '["https://developer.chrome.com/docs/extensions/reference/tabCapture/", "https://cloudinary.com/documentation"]'),

('Price Tracker for E-commerce', 'Track product prices and get alerts on price drops', 'Browser Extension', 'intermediate', '5-7 days',
 '[{"frontend": "React", "backend": "Node.js + Puppeteer", "database": "MongoDB"}]',
 '["Amazon Product API", "Web scraping"]', 8, 'Premium: unlimited products, instant alerts',
 '["https://webservices.amazon.com/paapi5/documentation/", "https://pptr.dev/"]'),

('Social Media Downloader', 'Download videos and images from Instagram, Twitter, TikTok', 'Browser Extension', 'intermediate', '3-5 days',
 '[{"frontend": "Vanilla JS", "backend": "Node.js"}]',
 '["yt-dlp API", "Social media APIs"]', 7, 'Ad-free version, batch downloads',
 '["https://github.com/yt-dlp/yt-dlp", "https://developer.twitter.com/en/docs"]'),

-- BLOCKCHAIN & WEB3
('NFT Marketplace', 'Mint, buy, and sell NFTs with wallet integration', 'Blockchain', 'advanced', '3-4 weeks',
 '[{"frontend": "Next.js", "backend": "IPFS + Smart Contracts", "other": "Solidity, Web3.js"}]',
 '["Ethereum API", "OpenSea API", "IPFS"]', 10, 'Transaction fees, featured listings',
 '["https://docs.openzeppelin.com/", "https://docs.ipfs.tech/"]'),

('Crypto Portfolio Tracker', 'Track cryptocurrency holdings with real-time prices and charts', 'Blockchain', 'intermediate', '1 week',
 '[{"frontend": "React + Chart.js", "backend": "Node.js", "database": "PostgreSQL"}]',
 '["CoinGecko API", "CoinMarketCap API", "Binance API"]', 8, 'Premium alerts, tax reporting',
 '["https://www.coingecko.com/en/api", "https://coinmarketcap.com/api/"]'),

('Decentralized Voting System', 'Transparent voting platform using blockchain smart contracts', 'Blockchain', 'advanced', '2-3 weeks',
 '[{"frontend": "React", "backend": "Ethereum Smart Contracts", "other": "Solidity, Truffle"}]',
 '["Ethereum API", "IPFS for vote storage"]', 10, 'Sell to organizations, government bodies',
 '["https://trufflesuite.com/docs/", "https://docs.soliditylang.org/"]'),

('Token Swap Platform', 'DEX for swapping ERC-20 tokens with liquidity pools', 'Blockchain', 'advanced', '4+ weeks',
 '[{"frontend": "Next.js", "backend": "Smart Contracts (Solidity)", "other": "Uniswap V3"}]',
 '["Uniswap API", "1inch API", "Web3.js"]', 10, 'Trading fees, premium features',
 '["https://docs.uniswap.org/", "https://web3js.readthedocs.io/"]'),

('Smart Contract Auditor Tool', 'Analyze Solidity contracts for vulnerabilities and best practices', 'Blockchain', 'advanced', '2-3 weeks',
 '[{"backend": "Python", "other": "Mythril, Slither"}]',
 '["Etherscan API", "OpenZeppelin libraries"]', 9, 'Sell to Web3 projects, audit reports',
 '["https://github.com/ConsenSys/mythril", "https://github.com/crytic/slither"]');

-- Note: This is just the first batch. You would continue with more ideas to reach 50+
