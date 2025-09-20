const path = require('path');
const fs = require('fs');

// Add type field to existing posts
const dataDir = path.join(__dirname, '..', 'data');
const jsonFile = path.join(dataDir, 'app.json');

console.log('Migrating posts to add type field...');

try {
  if (!fs.existsSync(jsonFile)) {
    console.log('No database file found, nothing to migrate.');
    process.exit(0);
  }

  const raw = fs.readFileSync(jsonFile, 'utf8');
  const data = JSON.parse(raw);

  if (!data.posts) {
    console.log('No posts found in database.');
    process.exit(0);
  }

  let migrated = 0;
  data.posts = data.posts.map(post => {
    if (!post.type) {
      post.type = 'tutorial'; // Default type
      migrated++;
    }
    return post;
  });

  if (migrated > 0) {
    fs.writeFileSync(jsonFile, JSON.stringify(data, null, 2));
    console.log(`Successfully migrated ${migrated} posts to include type field.`);
  } else {
    console.log('No posts needed migration.');
  }

} catch (error) {
  console.error('Migration failed:', error);
  process.exit(1);
}