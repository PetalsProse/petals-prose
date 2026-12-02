
/* =================================
   PETALS & PROSE
   MAIN JAVASCRIPT
================================= */


/* 1. SUPABASE CONNECTION */

const SUPABASE_URL = 'https://ahgdxvcnzpvbvhtqjssa.supabase.co';
const SUPABASE_KEY = 'sb_publishable_i55KKSNXByBQZsclQEz4Qg_w_BjZmAR';

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);


/* 2. SMOOTH SCROLLING */

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const target = document.querySelector(link.getAttribute('href'));

    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});


/* 3. FOOTER YEAR */

document.getElementById('year').textContent =
  new Date().getFullYear();


/* 4. WRITING STUDIO */

const writingStudio = document.getElementById('writingStudio');

document.querySelectorAll('#openWritingStudio').forEach(button => {
  button.addEventListener('click', () => {
    writingStudio.classList.add('open');
    writingStudio.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  });
});

document.getElementById('closeWritingStudio').addEventListener('click', closeStudio);

function closeStudio() {
  writingStudio.classList.remove('open');
  writingStudio.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}


/* 5. READING MODAL */

const readingModal = document.getElementById('readingModal');

document.getElementById('closeReading').addEventListener('click', closeReading);

function closeReading() {
  readingModal.classList.remove('open');
  readingModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

readingModal.addEventListener('click', event => {
  if (event.target === readingModal) closeReading();
});


/* 6. OPEN A PIECE OF WRITING */

function openPiece(piece) {
  document.getElementById('modalCategory').textContent =
    piece.category;

  document.getElementById('modalTitle').textContent =
    piece.title;

  document.getElementById('modalAuthor').textContent =
    'Written by ' + piece.pen_name;

  document.getElementById('modalText').textContent =
    piece.content;

  readingModal.classList.add('open');
  readingModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}


/* 7. CATEGORY FILTERS */

let activeCategory = 'all';

function filterWriting(category) {
  activeCategory = category;

  document.querySelectorAll('.filter-btn').forEach(button => {
    button.classList.toggle(
      'active',
      button.dataset.filter === activeCategory
    );
  });

  document.querySelectorAll('.writing-card').forEach(card => {
   card.hidden =
  category !== 'all' &&
  card.dataset.category !== category;
  });
}

document.querySelectorAll('.filter-btn').forEach(button => {
  button.addEventListener('click', () => {
    filterWriting(button.dataset.filter);
  });
});


/* 8. CREATE A WRITING CARD */

function addWritingCard(piece) {
  const grid = document.getElementById('writingGrid');

  if (!grid) return;

  const emptyMessage = document.getElementById('emptyLibrary');

  if (emptyMessage) emptyMessage.remove();

  if (grid.querySelector(`[data-submission-id="${piece.id}"]`)) {
    return;
  }

  const card = document.createElement('article');

  card.className = 'writing-card';

card.dataset.category = ({
  'Love & Romance': 'love',
  'Heartbreak': 'heartbreak',
  'Friendship': 'friendship',
  'Nature': 'nature',
  'Dark Poetry': 'dark',
  'Hope & Healing': 'hope',
  'Nostalgia': 'nostalgia',
  'Self-Discovery': 'identity',
  'Life & Reflections': 'reflection',
  'Free Verse': 'free-verse',
  'Haiku': 'haiku',
  'Sonnet': 'sonnet'
})[piece.category] || 'all';

card.dataset.submissionId = piece.id;

  const category = document.createElement('p');
  category.textContent = piece.category;

  const title = document.createElement('h3');
  title.textContent = piece.title;

  const author = document.createElement('p');
  author.textContent = 'By ' + piece.pen_name;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'read-more';
  button.textContent = 'Read piece ↗';

  button.addEventListener('click', () => openPiece(piece));

  card.append(category, title, author, button);

  grid.prepend(card);

  filterWriting(activeCategory);
}


/* 9. LOAD PUBLISHED WRITING */

async function loadPublicLibrary() {
  const grid = document.getElementById('writingGrid');

  const { data, error } = await supabaseClient
    .from('submissions')
    .select('id, pen_name, title, category, content, created_at')
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('LIBRARY ERROR:', error);
    return;
  }

  grid.querySelectorAll('.writing-card').forEach(card => card.remove());

  if (!data || data.length === 0) {
    if (!document.getElementById('emptyLibrary')) {
      const message = document.createElement('p');
      message.id = 'emptyLibrary';
      message.textContent = 'No writing published yet. Be the first!';
      grid.appendChild(message);
    }
    return;
  }

  data.slice(0, 6).forEach(piece => addWritingCard(piece));
}


/* 10. SUBMIT AND PUBLISH POETRY */

const submissionForm = document.getElementById('submissionForm');
const submissionMessage = document.getElementById('submissionMessage');

console.log("Submission form found:", !!submissionForm);

if (submissionForm) {
  submissionForm.addEventListener('submit', async function(event) {
    event.preventDefault();
    console.log("SUBMIT HANDLER IS RUNNING");

    const penName = document.getElementById('penName').value.trim();
    const title = document.getElementById('writingTitle').value.trim();
    const category = document.getElementById('writingCategory').value;
    const content = document.getElementById('writingContent').value.trim();

    const button = submissionForm.querySelector('button[type="submit"]');

    if (!penName || !title || !content) {
      submissionMessage.textContent = 'Please complete all fields.';
      return;
    }

    if (content.length < 10) {
      submissionMessage.textContent = 'Your poem needs at least 10 characters.';
      return;
    }

    button.disabled = true;
    button.textContent = 'Publishing...';
    submissionMessage.textContent = '';

    try {
      const { data, error } = await supabaseClient
        .from('submissions')
        .insert({
          pen_name: penName,
          title: title,
          category: category,
          content: content,
          status: 'published'
        })
        .select()
        .single();

      if (error) throw error;

      addWritingCard(data);
      submissionMessage.textContent = '✿ Published! Your poem is now in the library.';
      submissionForm.reset();

    } catch (error) {
      console.error('PUBLISHING ERROR:', error);
      submissionMessage.textContent = 'Publishing failed: ' + error.message;

    } finally {
      button.disabled = false;
      button.textContent = 'Publish your writing ↗';
    }
  });
} else {
  console.error("SUBMISSION FORM NOT FOUND");
}

/* 11. INITIALISE WEBSITE */
loadPublicLibrary();
