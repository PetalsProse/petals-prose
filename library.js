
const SUPABASE_URL = 'https://ahgdxvcnzpvbvhtqjssa.supabase.co';
const SUPABASE_KEY = 'PASTE_YOUR_EXISTING_PUBLISHABLE_KEY';

const libraryClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const params = new URLSearchParams(window.location.search);
const selectedCategory = params.get('category');

const grid = document.getElementById('libraryGrid');
const message = document.getElementById('libraryMessage');

const categoryNames = {
  love: 'Love & Romance',
  heartbreak: 'Heartbreak',
  friendship: 'Friendship',
  nature: 'Nature',
  dark: 'Dark Poetry',
  hope: 'Hope & Healing',
  nostalgia: 'Nostalgia',
  identity: 'Self-Discovery',
  reflection: 'Life & Reflections',
  'free-verse': 'Free Verse',
  haiku: 'Haiku',
  sonnet: 'Sonnet'
};

document.getElementById('libraryTitle').textContent =
  categoryNames[selectedCategory] || 'The Poetry Library';

document.getElementById('libraryDescription').textContent =
  selectedCategory
    ? `Explore every published poem in ${categoryNames[selectedCategory] || 'this collection'}.`
    : 'Explore every published poem in our collection.';

function createPoemCard(poem) {
  const card = document.createElement('article');
  card.className = 'writing-card';

  const title = document.createElement('h3');
  title.textContent = poem.title;

  const author = document.createElement('p');
  author.textContent = `By ${poem.pen_name}`;

  const category = document.createElement('p');
  category.textContent = poem.category;

  const content = document.createElement('p');
  content.textContent = poem.content;
  content.className = 'poem-preview';

  card.append(title, author, category, content);
  return card;
}

async function loadLibrary() {
  message.textContent = 'Loading poems...';

  let query = libraryClient
    .from('submissions')
    .select('id, pen_name, title, category, content, created_at')
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  if (selectedCategory) {
    const categoryName = categoryNames[selectedCategory];

    if (!categoryName) {
      message.textContent = 'Category not found.';
      return;
    }

    query = query.eq('category', categoryName);
  }

  const { data, error } = await query;

  if (error) {
    console.error(error);
    message.textContent = 'Could not load poems. Please refresh.';
    return;
  }

  grid.replaceChildren();

  if (!data || data.length === 0) {
    message.textContent = 'No poems have been published here yet.';
    return;
  }

  data.forEach(poem => {
    grid.appendChild(createPoemCard(poem));
  });

  message.textContent = `Showing ${data.length} published poems.`;
}

loadLibrary();
