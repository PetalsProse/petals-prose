
/* PETALS & PROSE - ADMIN JAVASCRIPT */

const SUPABASE_URL = 'https://ahgdxvcnzpvbvhtqjssa.supabase.co';
const SUPABASE_KEY = 'sb_publishable_i55KKSNXByBQZsclQEz4Qg_w_BjZmAR';
const ADMIN_UID = '9498e8ea-222e-40fa-9f58-91ae70b60be0';

const adminClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const loginForm = document.getElementById('loginForm');
const loginButton = document.getElementById('loginButton');
const loginMessage = document.getElementById('loginMessage');
const logoutButton = document.getElementById('logoutButton');
const refreshButton = document.getElementById('refreshButton');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const poemList = document.getElementById('poemList');
const dashboardMessage = document.getElementById('dashboardMessage');
const totalCount = document.getElementById('totalCount');
const publishedCount = document.getElementById('publishedCount');

let allPoems = [];

/* LOGIN */

loginForm.addEventListener('submit', async event => {
  event.preventDefault();

  loginButton.disabled = true;
  loginButton.textContent = 'Signing in...';
  loginMessage.textContent = '';

  try {
    const { data, error } = await adminClient.auth.signInWithPassword({
      email: document.getElementById('adminEmail').value.trim(),
      password: document.getElementById('adminPassword').value
    });

    if (error) throw error;

    if (!data.user || data.user.id !== ADMIN_UID) {
      await adminClient.auth.signOut();
      throw new Error('This account is not authorised as an admin.');
    }

    await showDashboard(data.user);

  } catch (error) {
    loginMessage.textContent = error.message;
    console.error('LOGIN ERROR:', error);
  } finally {
    loginButton.disabled = false;
    loginButton.textContent = 'Sign in ↗';
  }
});

/* SHOW DASHBOARD */

async function showDashboard(user) {
  if (!user || user.id !== ADMIN_UID) return;

  loginSection.hidden = true;
  dashboardSection.hidden = false;

  await loadPoems();
}

/* LOAD POEMS */

async function loadPoems() {
  dashboardMessage.textContent = 'Loading poems...';
  poemList.innerHTML = '';

  const { data, error } = await adminClient
    .from('submissions')
    .select('id, pen_name, title, category, content, status, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('LOAD ERROR:', error);
    dashboardMessage.textContent = 'Could not load poems: ' + error.message;
    return;
  }

  allPoems = data || [];

  totalCount.textContent = allPoems.length;
  publishedCount.textContent =
    allPoems.filter(poem => poem.status === 'published').length;

  dashboardMessage.textContent = allPoems.length + ' submission(s) found.';
  renderPoems();
}

/* DISPLAY POEMS */

function renderPoems() {
  poemList.innerHTML = '';

  const search = searchInput.value.trim().toLowerCase();
  const selectedCategory = categoryFilter.value;

  const filteredPoems = allPoems.filter(poem => {
    const matchesSearch =
      (poem.title || '').toLowerCase().includes(search) ||
      (poem.pen_name || '').toLowerCase().includes(search);

    const matchesCategory =
      selectedCategory === 'all' ||
      poem.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  if (!filteredPoems.length) {
    poemList.innerHTML = '<div class="empty-state">No matching poems found.</div>';
    return;
  }

  filteredPoems.forEach(poem => {
    const card = document.createElement('article');
    card.className = 'poem-card';

    const meta = document.createElement('p');
    meta.className = 'poem-meta';
    meta.textContent = `${poem.category || 'Uncategorised'} · ${poem.status || 'Unknown status'}`;

    const title = document.createElement('h3');
    title.textContent = poem.title || 'Untitled';

    const author = document.createElement('p');
    author.className = 'poem-author';
    author.textContent = 'By ' + (poem.pen_name || 'Anonymous');

    const date = document.createElement('p');
    date.className = 'poem-author';
    date.textContent = poem.created_at
      ? new Date(poem.created_at).toLocaleString()
      : 'Date unavailable';

    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Read complete poem';

    const content = document.createElement('p');
    content.className = 'poem-content';
    content.textContent = poem.content || '';

    details.append(summary, content);

    const actions = document.createElement('div');
    actions.className = 'poem-actions';

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';
    deleteButton.type = 'button';
    deleteButton.textContent = 'Delete poem';

    deleteButton.addEventListener('click', () => {
      deletePoem(poem.id, poem.title, deleteButton);
    });

    actions.appendChild(deleteButton);
    card.append(meta, title, author, date, details, actions);
    poemList.appendChild(card);
  });
}

/* DELETE POEM */

async function deletePoem(id, title, button) {
  if (!confirm(`Permanently delete "${title}"? This cannot be undone.`)) return;

  button.disabled = true;
  button.textContent = 'Deleting...';

  const { data, error } = await adminClient
    .from('submissions')
    .delete()
    .eq('id', id)
    .select('id');

  if (error || !data || data.length === 0) {
    console.error('DELETE ERROR:', error);
    dashboardMessage.textContent =
      error ? error.message : 'No poem was deleted. Check admin permissions.';
    button.disabled = false;
    button.textContent = 'Delete poem';
    return;
  }

  dashboardMessage.textContent = 'Poem deleted successfully. ✿';
  await loadPoems();
}

/* SEARCH + FILTER */

searchInput.addEventListener('input', renderPoems);
categoryFilter.addEventListener('change', renderPoems);
refreshButton.addEventListener('click', loadPoems);

/* LOGOUT */

logoutButton.addEventListener('click', async () => {
  const { error } = await adminClient.auth.signOut();

  if (error) {
    dashboardMessage.textContent = error.message;
    return;
  }

  allPoems = [];
  poemList.innerHTML = '';
  dashboardSection.hidden = true;
  loginSection.hidden = false;
  loginForm.reset();
  loginMessage.textContent = 'You have logged out.';
});

/* RESTORE SESSION */

async function initialiseAdmin() {
  const { data, error } = await adminClient.auth.getSession();

  if (error) {
    loginMessage.textContent = error.message;
    return;
  }

  const user = data.session?.user;

  if (!user) return;

  if (user.id !== ADMIN_UID) {
    await adminClient.auth.signOut();
    loginMessage.textContent = 'This account does not have admin access.';
    return;
  }

  await showDashboard(user);
}

initialiseAdmin();
