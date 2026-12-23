
const usersContainer = document.getElementById("usersContainer");
const usersMessage = document.getElementById("usersMessage");
const searchInput = document.getElementById("searchUser");

let allUsers = [];


async function loadUsers() {
    try {
        usersMessage.textContent = "Loading users...";

        allUsers = await apiRequest("/users", "GET", null, true);

        if (!Array.isArray(allUsers)) {
            throw new Error("Invalid response from server.");
        }

        displayUsers(allUsers);

    } catch (error) {
        usersContainer.innerHTML = "";
        usersMessage.textContent = error.message;

        if (error.message === "Please login first.") {
            window.location.href = "login.html";
        }
    }
}


function displayUsers(users) {
    usersContainer.innerHTML = "";
    usersMessage.textContent = "";

    if (users.length === 0) {
        usersMessage.textContent = "No users found.";
        return;
    }

    users.forEach(function (user) {
        const userCard = document.createElement("div");
        userCard.className = "user-card";

        const username = document.createElement("h3");
        username.textContent = user.username;

        const userId = document.createElement("p");
        userId.textContent = `User ID: ${user.user_id}`;

        const viewButton = document.createElement("button");
        viewButton.textContent = "View Profile";

        viewButton.addEventListener("click", function () {
            window.location.href = `user-profile.html?id=${user.user_id}`;
        });

        userCard.append(username, userId, viewButton);
        usersContainer.appendChild(userCard);
    });
}


// Search users by username
if (searchInput) {
    searchInput.addEventListener("input", function () {
        const searchValue = searchInput.value.trim().toLowerCase();

        const filteredUsers = allUsers.filter(function (user) {
            return user.username.toLowerCase().includes(searchValue);
        });

        displayUsers(filteredUsers);
    });
}


loadUsers();
