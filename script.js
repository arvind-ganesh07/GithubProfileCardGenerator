const usernameInput = document.getElementById('usernameInput');
const searchBtn = document.getElementById('searchBtn');

const loadingText = document.getElementById('loadingText');
const errorText = document.getElementById('errorText');

const profileCard = document.getElementById('profileCard');
const avatar = document.getElementById('avatar');
const displayName = document.getElementById('name');
const username = document.getElementById('username');
const bio = document.getElementById('bio');
const followers = document.getElementById('followers');
const following = document.getElementById('following');
const repoCount = document.getElementById('repoCount');
const reposSection = document.getElementById('reposSection');
const reposList = document.getElementById('reposList');


// ============================================
// 2. FETCH PROFILE DATA FROM GITHUB API
// ============================================
async function fetchProfile(user) {
    const response = await fetch(`https://api.github.com/users/${user}`);

    if (!response.ok) {
        throw new Error('User not found');
    }

    const data = await response.json();
    return data;
}


// ============================================
// 3. DISPLAY PROFILE DATA ON THE CARD
// ============================================
function displayProfile(data) {
    avatar.src = data.avatar_url;
    displayName.textContent = data.name || data.login;
    username.textContent = '@' + data.login;
    bio.textContent = data.bio || 'No bio available';
    followers.textContent = data.followers;
    following.textContent = data.following;
    repoCount.textContent = data.public_repos;

    profileCard.classList.remove('hidden');
}

// ============================================
// 4. FETCH REPOS DATA FROM GITHUB API
// ============================================
async function fetchRepos(user) {
    const response = await fetch(`https://api.github.com/users/${user}/repos`);

    if (!response.ok) {
        throw new Error('Could not fetch repositories');
    }

    const data = await response.json();
    return data;
}


// ============================================
// 5. DISPLAY REPO CARDS
// ============================================
function displayRepos(repos) {
    // Clear any old repo cards from a previous search
    reposList.innerHTML = '';

    // Sort by most recently updated first
    repos.sort(function(a, b) {
        return new Date(b.updated_at) - new Date(a.updated_at);
    });

    // Take only the first 5
    const top5 = repos.slice(0, 5);

    // Loop through each repo and create a card
    top5.forEach(function(repo) {
        const card = document.createElement('div');
        card.className = 'bg-gray-700 rounded-lg p-4';

        card.innerHTML = `
            <div class="flex justify-between items-start">
                <a href="${repo.html_url}" target="_blank" class="text-blue-400 font-semibold hover:underline">
                    ${repo.name}
                </a>
                <span class="text-yellow-400 text-sm">⭐ ${repo.stargazers_count}</span>
            </div>
            <p class="text-gray-400 text-sm mt-2">${repo.description || 'No description'}</p>
            <span class="text-xs text-gray-500 mt-2 inline-block">${repo.language || 'Unknown'}</span>
        `;

        reposList.appendChild(card);
    });

    reposSection.classList.remove('hidden');
}


// ============================================
// 4. MAIN SEARCH FUNCTION (ORCHESTRATOR)
// ============================================
async function searchUser() {
    const user = usernameInput.value.trim();

    if (user === '') return;
    searchBtn.disabled = true;

    // Reset UI: show loading, hide everything else
    loadingText.classList.remove('hidden');
    errorText.classList.add('hidden');
    profileCard.classList.add('hidden');
    reposSection.classList.add('hidden');

    try {
        const profileData = await fetchProfile(user);
        displayProfile(profileData);

        const reposData = await fetchRepos(user);
        displayRepos(reposData);
    } catch (error) {
        errorText.textContent = error.message;
        errorText.classList.remove('hidden');
    } finally {
        loadingText.classList.add('hidden');
        searchBtn.disabled = false;
    }
}


// ============================================
// 5. EVENT LISTENER
// ============================================
searchBtn.addEventListener('click', searchUser);
usernameInput.addEventListener('keyup', function(event) {
    if (event.key === 'Enter') {
        searchUser();
    }
});
